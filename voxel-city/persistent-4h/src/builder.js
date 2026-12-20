// Geometry helpers: a compact merged-geometry builder for voxel architecture.
import * as THREE from 'three';

const _colorCache = new Map();
const _c = new THREE.Color();
const _v = new THREE.Vector3();

/** Convert a hex/Color input to linear RGB array, cached. */
export function lin(hex) {
  if (Array.isArray(hex)) return hex;
  let c = _colorCache.get(hex);
  if (!c) {
    _c.set(hex);
    c = [_c.r, _c.g, _c.b];
    _colorCache.set(hex, c);
  }
  return c;
}

export function mixHex(a, b, t) {
  _c.set(a);
  const r1 = _c.r, g1 = _c.g, b1 = _c.b;
  _c.set(b);
  return [r1 + (_c.r - r1) * t, g1 + (_c.g - g1) * t, b1 + (_c.b - b1) * t];
}

export function scaleColor(col, k) {
  const c = lin(col);
  return [c[0] * k, c[1] * k, c[2] * k];
}

// Unit-cube faces in counter-clockwise order seen from outside, plus normals.
// Coordinates are in [-0.5, 0.5].
const FACES = {
  px: { n: [1, 0, 0], v: [[0.5, -0.5, 0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [0.5, 0.5, 0.5]] },
  nx: { n: [-1, 0, 0], v: [[-0.5, -0.5, -0.5], [-0.5, -0.5, 0.5], [-0.5, 0.5, 0.5], [-0.5, 0.5, -0.5]] },
  py: { n: [0, 1, 0], v: [[-0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5]] },
  ny: { n: [0, -1, 0], v: [[-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, -0.5, 0.5], [-0.5, -0.5, 0.5]] },
  pz: { n: [0, 0, 1], v: [[-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5]] },
  nz: { n: [0, 0, -1], v: [[0.5, -0.5, -0.5], [-0.5, -0.5, -0.5], [-0.5, 0.5, -0.5], [0.5, 0.5, -0.5]] },
};
const FACE_KEYS = ['px', 'nx', 'py', 'ny', 'pz', 'nz'];

export class MeshBuilder {
  constructor() {
    this.pos = [];
    this.nor = [];
    this.col = [];
    this.idx = [];
    this.count = 0;
    this.m = new THREE.Matrix4();
    this.stack = [];
    this._nm = new THREE.Matrix3();
  }

  /** Save the current transform and multiply by a local translation + yaw. */
  push(x = 0, y = 0, z = 0, yaw = 0, pitch = 0, roll = 0) {
    this.stack.push(this.m.clone());
    const e = new THREE.Euler(pitch, yaw, roll, 'YXZ');
    const q = new THREE.Quaternion().setFromEuler(e);
    const local = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1));
    this.m.multiply(local);
    this._nm.getNormalMatrix(this.m);
    return this;
  }

  pushMatrix(mat) {
    this.stack.push(this.m.clone());
    this.m.multiply(mat);
    this._nm.getNormalMatrix(this.m);
    return this;
  }

  pop() {
    this.m = this.stack.pop() || new THREE.Matrix4();
    this._nm.getNormalMatrix(this.m);
    return this;
  }

  /** Push one quad. pts = 4 local Vector3-like arrays (already CCW). */
  face(pts, normal, color, shade = 1) {
    const c = lin(color);
    const m = this.m, nm = this._nm;
    const base = this.count;
    for (let i = 0; i < 4; i++) {
      const p = pts[i];
      _v.set(p[0], p[1], p[2]).applyMatrix4(m);
      this.pos.push(_v.x, _v.y, _v.z);
      _v.set(normal[0], normal[1], normal[2]).applyMatrix3(nm).normalize();
      this.nor.push(_v.x, _v.y, _v.z);
      this.col.push(c[0] * shade, c[1] * shade, c[2] * shade);
    }
    this.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    this.count += 4;
  }

  /**
   * Axis-aligned box in the current local transform.
   * opts: skipBottom (default true), skipTop, skipKeys (array), shade, topShade, py/nx etc. shade per face
   */
  box(cx, cy, cz, sx, sy, sz, color, opts = {}) {
    const c = lin(color);
    const shades = opts.faceShade || null;
    const skip = opts.skip || null;
    const skipBottom = opts.skipBottom !== false;
    const skipTop = !!opts.skipTop;
    // Center + half extents; apply current transform to the 8 corners lazily.
    const m = this.m, nm = this._nm;
    const baseShade = opts.shade ?? 1;
    // Fast vertex transform helper
    const corners = [];
    const cornerIndex = (sx_, sy_, sz_) => {
      // 0..7 index by bits x,y,z
      const i = (sx_ > 0 ? 1 : 0) | (sy_ > 0 ? 2 : 0) | (sz_ > 0 ? 4 : 0);
      if (!corners[i]) {
        _v.set(cx + sx_ * sx, cy + sy_ * sy, cz + sz_ * sz).applyMatrix4(m);
        corners[i] = [_v.x, _v.y, _v.z];
      }
      return corners[i];
    };
    const nrm = {};
    const getN = (key) => {
      if (!nrm[key]) {
        const n = FACES[key].n;
        _v.set(n[0], n[1], n[2]).applyMatrix3(nm).normalize();
        nrm[key] = [_v.x, _v.y, _v.z];
      }
      return nrm[key];
    };

    for (const key of FACE_KEYS) {
      if (key === 'ny' && skipBottom) continue;
      if (key === 'py' && skipTop) continue;
      if (skip && skip.includes(key)) continue;
      const f = FACES[key];
      let shade = baseShade;
      if (shades && shades[key] !== undefined) shade *= shades[key];
      else if (shades && typeof shades === 'object') {
        // gentle generic per-face variation for baked ambient occlusion
        if (key === 'py') shade *= 1.04;
        else if (key === 'ny') shade *= 0.65;
      }
      const n = getN(key);
      const base = this.count;
      for (let i = 0; i < 4; i++) {
        const v = f.v[i];
        const p = cornerIndex(v[0], v[1], v[2]);
        this.pos.push(p[0], p[1], p[2]);
        this.nor.push(n[0], n[1], n[2]);
        this.col.push(c[0] * shade, c[1] * shade, c[2] * shade);
      }
      this.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      this.count += 4;
    }
  }

  /** Vertical panel facing +Z or -Z. dir = +1/-1. */
  facadeZ(dir, x, y, z, w, h, color, shade = 1) {
    if (dir > 0) {
      this.face([[x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z]], [0, 0, 1], color, shade);
    } else {
      this.face([[x + w / 2, y - h / 2, z], [x - w / 2, y - h / 2, z], [x - w / 2, y + h / 2, z], [x + w / 2, y + h / 2, z]], [0, 0, -1], color, shade);
    }
  }

  /** Vertical panel facing +X or -X. dir = +1/-1. z is the center along Z. */
  facadeX(dir, z, y, x, w, h, color, shade = 1) {
    if (dir > 0) {
      this.face([[x, y - h / 2, z + w / 2], [x, y - h / 2, z - w / 2], [x, y + h / 2, z - w / 2], [x, y + h / 2, z + w / 2]], [1, 0, 0], color, shade);
    } else {
      this.face([[x, y - h / 2, z - w / 2], [x, y - h / 2, z + w / 2], [x, y + h / 2, z + w / 2], [x, y + h / 2, z - w / 2]], [-1, 0, 0], color, shade);
    }
  }

  /** Horizontal panel facing +Y (dir>0) or -Y. */
  facadeY(dir, x, z, y, w, d, color, shade = 1) {
    if (dir > 0) {
      this.face([[x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2]], [0, 1, 0], color, shade);
    } else {
      this.face([[x - w / 2, y, z - d / 2], [x + w / 2, y, z - d / 2], [x + w / 2, y, z + d / 2], [x - w / 2, y, z + d / 2]], [0, -1, 0], color, shade);
    }
  }

  /** Append an arbitrary BufferGeometry transformed into the current local space. */
  appendGeometry(geo, color, shade = 1) {
    const c = lin(color);
    const g = geo.index ? geo.toNonIndexed() : geo;
    const pos = g.attributes.position, nor = g.attributes.normal;
    const nm = this._nm, m = this.m;
    const base = this.count;
    for (let i = 0; i < pos.count; i++) {
      _v.fromBufferAttribute(pos, i).applyMatrix4(m);
      this.pos.push(_v.x, _v.y, _v.z);
      _v.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize();
      this.nor.push(_v.x, _v.y, _v.z);
      this.col.push(c[0] * shade, c[1] * shade, c[2] * shade);
    }
    for (let i = 0; i < pos.count; i += 3) {
      this.idx.push(base + i, base + i + 1, base + i + 2);
    }
    this.count += pos.count;
    if (g !== geo) g.dispose();
  }

  get empty() {
    return this.count === 0;
  }

  build() {
    if (this.count === 0) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    geo.setIndex(this.count > 65535 ? new THREE.Uint32BufferAttribute(this.idx, 1) : new THREE.Uint16BufferAttribute(this.idx, 1));
    geo.computeBoundingSphere();
    geo.computeBoundingBox();
    return geo;
  }
}

export function basisMatrix(origin, xAxis, yAxis, zAxis) {
  return new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis).setPosition(origin);
}
