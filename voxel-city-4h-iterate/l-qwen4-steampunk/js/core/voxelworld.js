import * as THREE from 'three';
import { hash3 } from './math.js';

// Voxel material types
export const T_OPAQUE = 0;
export const T_GLOW = 1;    // emissive-looking (windows, lamps) - unlit basic material
export const T_WATER = 2;   // transparent
export const T_GLASS = 3;   // transparent

// face definitions: dir, 4 corners (CCW seen from outside), base shade
const FACES = [
  { d: [1, 0, 0],  s: 0.86, c: [[1,1,1],[1,0,1],[1,1,0],[1,0,0]] },  // +x
  { d: [-1,0, 0],  s: 0.80, c: [[0,1,0],[0,0,0],[0,1,1],[0,0,1]] },  // -x
  { d: [0, 1, 0],  s: 1.00, c: [[0,1,1],[1,1,1],[0,1,0],[1,1,0]] },  // +y
  { d: [0,-1, 0],  s: 0.55, c: [[0,0,0],[1,0,0],[0,0,1],[1,0,1]] },  // -y
  { d: [0, 0, 1],  s: 0.90, c: [[0,0,1],[1,0,1],[0,1,1],[1,1,1]] },  // +z
  { d: [0, 0,-1],  s: 0.74, c: [[1,0,0],[0,0,0],[1,1,0],[0,1,0]] },  // -z
];
// AO multipliers per vertex occlusion level 0..3
const AO_TABLE = [1.0, 0.84, 0.70, 0.56];

export class VoxelWorld {
  constructor(scene) {
    this.scene = scene;
    this.map = new Map();       // "x,y,z" -> {t, r,g,b}
    this.meshes = [];
  }

  key(x, y, z) { return x + ',' + y + ',' + z; }

  get(x, y, z) { return this.map.get(this.key(x, y, z)); }

  set(x, y, z, color, type = T_OPAQUE) {
    const c = (color && color.isColor) ? color : new THREE.Color(color);
    this.map.set(this.key(x | 0, y | 0, z | 0), { t: type, r: c.r, g: c.g, b: c.b });
  }

  typeAt(x, y, z) {
    const v = this.map.get(this.key(x, y, z));
    return v ? v.t : -1;
  }

  /** inclusive box fill */
  box(x0, y0, z0, x1, y1, z1, color, type = T_OPAQUE) {
    const [ax, bx] = x0 <= x1 ? [x0, x1] : [x1, x0];
    const [ay, by] = y0 <= y1 ? [y0, y1] : [y1, y0];
    const [az, bz] = z0 <= z1 ? [z0, z1] : [z1, z0];
    for (let x = ax; x <= bx; x++)
      for (let y = ay; y <= by; y++)
        for (let z = az; z <= bz; z++)
          this.set(x, y, z, color, type);
    return this;
  }

  /** hollow-walled box (walls only, optional floor/ceiling) */
  boxShell(x0, y0, z0, x1, y1, z1, color, opts = {}) {
    const { floor = true, ceil = false } = opts;
    for (let x = x0; x <= x1; x++)
      for (let z = z0; z <= z1; z++) {
        const edge = (x === x0 || x === x1 || z === z0 || z === z1);
        if (!edge) continue;
        for (let y = y0; y <= y1; y++) this.set(x, y, z, color);
        if (floor) this.set(x, y0, z, color);
        if (ceil) this.set(x, y1, z, color);
      }
    if (ceil) for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) this.set(x, y1, z, color);
    return this;
  }

  /** filled cylinder along Y */
  cylinder(cx, y0, cz, r, h, color, type = T_OPAQUE, capTop = true, capBottom = true) {
    const ri = Math.ceil(r);
    for (let y = 0; y < h; y++) {
      const rr = (typeof r === 'function') ? r(y) : r;
      for (let x = -ri; x <= ri; x++)
        for (let z = -ri; z <= ri; z++) {
          const d = Math.sqrt(x * x + z * z);
          if (d <= rr + 0.35) {
            if (d > rr - 1.2 && !capTop && !capBottom) { /* ring only */ }
            this.set((cx + x) | 0, (y0 + y) | 0, (cz + z) | 0, color, type);
          }
        }
    }
    return this;
  }

  sphere(cx, cy, cz, r, color, type = T_OPAQUE) {
    const ri = Math.ceil(r);
    for (let x = -ri; x <= ri; x++)
      for (let y = -ri; y <= ri; y++)
        for (let z = -ri; z <= ri; z++) {
          if (x * x + y * y + z * z <= r * r + 0.4)
            this.set((cx + x) | 0, (cy + y) | 0, (cz + z) | 0, color, type);
        }
    return this;
  }

  /**
   * Build merged geometry. Culls hidden faces, bakes per-vertex AO and
   * per-face shading into vertex colors.
   */
  build() {
    const opaque = { pos: [], nor: [], col: [], idx: [] };
    const glow = { pos: [], nor: [], col: [], idx: [] };
    const trans = { pos: [], nor: [], col: [], idx: [] };

    const tmpC = new THREE.Color();

    for (const [key, v] of this.map) {
      const [x, y, z] = key.split(',').map(Number);
      const target = v.t === T_GLOW ? glow : (v.t === T_WATER || v.t === T_GLASS ? trans : opaque);

      // subtle per-voxel tint variation for texture
      const vary = 0.94 + hash3(x, y, z) * 0.12;

      for (const f of FACES) {
        const nx = x + f.d[0], ny = y + f.d[1], nz = z + f.d[2];
        const nb = this.map.get(this.key(nx, ny, nz));
        // culling rules
        if (nb) {
          if (v.t === T_OPAQUE) continue;                    // opaque hidden by anything
          if (nb.t === v.t) continue;                        // same transparent type
          if (nb.t === T_OPAQUE) continue;                   // transparent behind opaque
        }
        // AO: sample neighbors in the layer in front of the face
        // build face-local axes
        let ax, ay, az;
        if (f.d[0] !== 0) { ax = [0, 1, 0]; ay = [0, 0, 1]; }
        else if (f.d[1] !== 0) { ax = [1, 0, 0]; ay = [0, 0, 1]; }
        else { ax = [1, 0, 0]; ay = [0, 1, 0]; }

        const base = target.pos.length / 3;
        for (let ci = 0; ci < 4; ci++) {
          const c = f.c[ci];
          // corner offsets in world space relative to voxel min corner
          const px = x + c[0], py = y + c[1], pz = z + c[2];
          target.pos.push(px, py, pz);
          target.nor.push(f.d[0], f.d[1], f.d[2]);

          // AO computation: the two edge neighbors + corner in front of this face
          let ao = 3;
          if (v.t !== T_GLOW) {
            const dx = c[0] * 2 - 1, dy = c[1] * 2 - 1, dz = c[2] * 2 - 1; // -1/+1 per axis
            ao = this._ao(nx, ny, nz, f, dx, dy, dz);
          }
          const shade = f.s * AO_TABLE[ao] * vary;
          tmpC.setRGB(v.r * shade, v.g * shade, v.b * shade);
          target.col.push(tmpC.r, tmpC.g, tmpC.b);
        }
        // triangulate (fix flipped quad when ao asymmetry would twist - keep standard)
        target.idx.push(base, base + 1, base + 2, base + 2, base + 1, base + 3);
      }
    }

    const mk = (data, mat, castsShadow) => {
      if (data.idx.length === 0) return null;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(data.pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(data.nor, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(data.col, 3));
      g.setIndex(data.idx);
      g.computeBoundingSphere();
      const m = new THREE.Mesh(g, mat);
      m.castShadow = castsShadow;
      m.receiveShadow = true;
      this.scene.add(m);
      this.meshes.push(m);
      return m;
    };

    const matOpaque = new THREE.MeshLambertMaterial({ vertexColors: true });
    const matGlow = new THREE.MeshBasicMaterial({ vertexColors: true, fog: true });
    const matTrans = new THREE.MeshLambertMaterial({
      vertexColors: true, transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide
    });
    this.matOpaque = matOpaque; this.matGlow = matGlow; this.matTrans = matTrans;

    this.opaqueMesh = mk(opaque, matOpaque, true);
    this.glowMesh = mk(glow, matGlow, false);
    this.transMesh = mk(trans, matTrans, false);

    return { voxels: this.map.size, faces: opaque.idx.length / 3 + glow.idx.length / 3 + trans.idx.length / 3 };
  }

  /** ambient occlusion lookup for a face corner */
  _ao(nx, ny, nz, f, dx, dy, dz) {
    // neighbor-cell coords of the two in-plane edge neighbors and the diagonal corner
    let s1x = 0, s1y = 0, s1z = 0, s2x = 0, s2y = 0, s2z = 0, cx = 0, cy = 0, cz = 0;
    if (f.d[0] !== 0) {
      s1y = dy; s2z = dz; cx = 0; cy = dy; cz = dz;
    } else if (f.d[1] !== 0) {
      s1x = dx; s2z = dz; cx = dx; cy = 0; cz = dz;
    } else {
      s1x = dx; s2y = dy; cx = dx; cy = dy; cz = 0;
    }
    const side1 = this.map.get(this.key(nx + s1x, ny + s1y, nz + s1z));
    const side2 = this.map.get(this.key(nx + s2x, ny + s2y, nz + s2z));
    const corner = this.map.get(this.key(nx + cx, ny + cy, nz + cz));
    const s1 = side1 ? 1 : 0, s2 = side2 ? 1 : 0, c = corner ? 1 : 0;
    if (s1 && s2) return 3;
    return s1 + s2 + c;
  }

  dispose() {
    for (const m of this.meshes) {
      this.scene.remove(m);
      m.geometry.dispose();
    }
    this.meshes.length = 0;
    this.map.clear();
  }
}