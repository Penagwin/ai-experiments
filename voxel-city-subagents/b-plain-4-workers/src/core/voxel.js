// VoxelBatch merges axis-aligned (or oriented) boxes into one indexed BufferGeometry
// with baked per-face color variation. One batch equals one draw call, which keeps the
// scene fast even under software WebGL.
//
// Position convention for addBox: x,z are the center; y is the BOTTOM of the box.
// For addOrientedBox: center is the box center, size is [width, height, depth].

import * as THREE from 'three';
import { hash, hash3 } from './utils.js';

const UNIT = new THREE.BoxGeometry(1, 1, 1);
const UNIT_POS = UNIT.attributes.position.array;
const UNIT_NOR = UNIT.attributes.normal.array;
const UNIT_INDEX = UNIT.index.array;

// BoxGeometry face order: +x, -x, +y, -y, +z, -z. Each face owns 4 vertices.
const FACE_KEYS = ['+x', '-x', '+y', '-y', '+z', '-z'];
const KEY_TO_FACE = Object.fromEntries(FACE_KEYS.map((key, i) => [key, i]));
const DEFAULT_SHADE = [0.94, 0.86, 1.05, 0.6, 1.0, 0.9];

const _colorCache = new Map();
const _c = new THREE.Color();
const _v = new THREE.Vector3();
const _n = new THREE.Vector3();
const _defaultQuat = new THREE.Quaternion();
const _zAxis = new THREE.Vector3(0, 0, 1);

/**
 * Resolve a colour input to linear RGB.
 * Accepts hex numbers/strings, THREE.Color, or [r,g,b] arrays. Arrays are treated as
 * linear RGB and may exceed 1 for HDR glow (used by basic emissive batches).
 */
export function resolveRGB(color, out = [0, 0, 0]) {
  if (Array.isArray(color) || ArrayBuffer.isView(color)) {
    out[0] = color[0];
    out[1] = color[1];
    out[2] = color[2];
    return out;
  }
  if (color && color.isColor) {
    out[0] = color.r;
    out[1] = color.g;
    out[2] = color.b;
    return out;
  }
  let cached = _colorCache.get(color);
  if (!cached) {
    _c.set(color);
    cached = [_c.r, _c.g, _c.b];
    if (typeof color === 'number' || typeof color === 'string') _colorCache.set(color, cached);
  }
  out[0] = cached[0];
  out[1] = cached[1];
  out[2] = cached[2];
  return out;
}

export class VoxelBatch {
  constructor(options = {}) {
    this.positions = [];
    this.normals = [];
    this.colors = [];
    this.indices = [];
    this.vertexCount = 0;
    this.boxCount = 0;
    this.defaultShade = options.faceShade ?? true;
    this.baseSeed = options.seed ?? 1337;
  }

  /**
   * Add an axis-aligned box.
   * @param {number} x centre X
   * @param {number} y BOTTOM Y
   * @param {number} z centre Z
   * @param {number} w width (X)
   * @param {number} h height (Y)
   * @param {number} d depth (Z)
   * @param {number|string|number[]|THREE.Color} color
   * @param {object} [opts] { shade, topColor, jitter, intensity, seed, skipFaces }
   */
  addBox(x, y, z, w, h, d, color, opts = {}) {
    const q = opts.quaternion || null;
    this._emit(x, y + h / 2, z, w, h, d, color, q, opts);
    return this;
  }

  /**
   * Add a box with arbitrary centre and orientation.
   * @param {number[]} center [x,y,z] box centre
   * @param {number[]} size [w,h,d]
   * @param {number|string|number[]|THREE.Color} color
   * @param {THREE.Quaternion|null} [quaternion]
   */
  addOrientedBox(center, size, color, quaternion = null, opts = {}) {
    this._emit(center[0], center[1], center[2], size[0], size[1], size[2], color, quaternion, opts);
    return this;
  }

  /** Add a square-section beam between two points. Great for cables, rails, and struts. */
  addBeam(from, to, thickness, color, opts = {}) {
    const ax = from[0];
    const ay = from[1];
    const az = from[2];
    const bx = to[0];
    const by = to[1];
    const bz = to[2];
    _v.set(bx - ax, by - ay, bz - az);
    const length = _v.length();
    if (length < 1e-6) return this;
    _v.divideScalar(length);
    const q = new THREE.Quaternion().setFromUnitVectors(_zAxis, _v);
    const depth = opts.depth ?? thickness;
    this._emit(
      (ax + bx) / 2,
      (ay + by) / 2,
      (az + bz) / 2,
      thickness,
      opts.height ?? thickness,
      length,
      color,
      q,
      { seed: opts.seed ?? this.boxCount, ...opts },
    );
    return this;
  }

  /** Add a column of boxes, useful for tapered rock or stepped towers. */
  addStack(x, z, yBottom, levels, color, opts = {}) {
    let y = yBottom;
    for (let i = 0; i < levels.length; i++) {
      const level = levels[i];
      if (typeof level === 'number') {
        this.addBox(x, y, z, opts.w ?? 1, level, opts.d ?? 1, color, { ...opts, seed: this.boxCount + i });
        y += level;
      } else {
        const w = level.w ?? opts.w ?? 1;
        const d = level.d ?? opts.d ?? 1;
        const h = level.h ?? 1;
        const lx = level.x ?? 0;
        const lz = level.z ?? 0;
        this.addBox(x + lx, y, z + lz, w, h, d, level.color ?? color, { ...opts, seed: this.boxCount + i });
        y += h;
      }
    }
    return this;
  }

  _emit(cx, cy, cz, w, h, d, color, quaternion, opts) {
    const intensity = opts.intensity ?? 1;
    const base = resolveRGB(color);
    const r = base[0] * intensity;
    const g = base[1] * intensity;
    const b = base[2] * intensity;

    const jitter = opts.jitter ?? 0;
    let jitterMul = 1;
    if (jitter > 0) {
      const seed = opts.seed ?? this.boxCount;
      jitterMul = 1 + (hash3(seed, this.boxCount, this.baseSeed, 17) * 2 - 1) * jitter;
    }

    const useShade = opts.shade ?? this.defaultShade;
    const shades = opts.shadeFactors ?? DEFAULT_SHADE;
    let skip = null;
    if (opts.skipFaces && opts.skipFaces.length) {
      skip = new Set(opts.skipFaces.map((key) => (typeof key === 'number' ? key : KEY_TO_FACE[key])));
    }

    const topRGB = opts.topColor
      ? resolveRGB(opts.topColor, [0, 0, 0]).map((v) => v * intensity * jitterMul)
      : null;

    for (let face = 0; face < 6; face++) {
      if (skip && skip.has(face)) continue;
      const isTop = face === 2;
      let fr = r * jitterMul;
      let fg = g * jitterMul;
      let fb = b * jitterMul;
      if (isTop && topRGB) {
        fr = topRGB[0];
        fg = topRGB[1];
        fb = topRGB[2];
      }
      if (useShade) {
        const s = typeof useShade === 'number' ? 1 + (shades[face] - 1) * useShade : shades[face];
        fr *= s;
        fg *= s;
        fb *= s;
      }

      const vStart = face * 4;
      for (let k = 0; k < 4; k++) {
        const u = vStart + k;
        let px = UNIT_POS[u * 3] * w;
        let py = UNIT_POS[u * 3 + 1] * h;
        let pz = UNIT_POS[u * 3 + 2] * d;
        let nx = UNIT_NOR[u * 3];
        let ny = UNIT_NOR[u * 3 + 1];
        let nz = UNIT_NOR[u * 3 + 2];
        if (quaternion) {
          _v.set(px, py, pz).applyQuaternion(quaternion);
          px = _v.x;
          py = _v.y;
          pz = _v.z;
          _n.set(nx, ny, nz).applyQuaternion(quaternion);
          nx = _n.x;
          ny = _n.y;
          nz = _n.z;
        }
        this.positions.push(px + cx, py + cy, pz + cz);
        this.normals.push(nx, ny, nz);
        this.colors.push(fr, fg, fb);
      }

      const baseIndex = this.vertexCount;
      const iStart = face * 6;
      for (let k = 0; k < 6; k++) {
        this.indices.push(UNIT_INDEX[iStart + k] - vStart + baseIndex);
      }
      this.vertexCount += 4;
    }
    this.boxCount++;
  }

  /** Build the batch as a THREE.Mesh. */
  build(options = {}) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(this.normals, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.setIndex(this.indices);
    geometry.computeBoundingSphere();
    geometry.computeBoundingBox();

    const basic = options.basic ?? false;
    let material = options.material;
    if (!material) {
      if (basic) {
        material = new THREE.MeshBasicMaterial({
          vertexColors: true,
          toneMapped: false,
          fog: options.fog ?? true,
        });
      } else {
        material = new THREE.MeshStandardMaterial({
          vertexColors: true,
          roughness: options.roughness ?? 0.84,
          metalness: options.metalness ?? 0.04,
          flatShading: options.flatShading ?? false,
        });
      }
    }

    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = options.name ?? 'voxel-batch';
    mesh.castShadow = options.castShadow ?? !basic;
    mesh.receiveShadow = options.receiveShadow ?? !basic;
    return mesh;
  }
}

/** Colour helpers for HDR glow geometry (linear RGB, values above 1 feed the bloom pass). */
export function glow(hex, intensity = 2.0) {
  return resolveRGB(hex, [0, 254, 0]).map((v) => v * intensity);
}

export function mixColor(a, b, t) {
  const ca = resolveRGB(a, [0, 0, 254]);
  const cb = resolveRGB(b, [0, 254, 0]);
  return [ca[0] + (cb[0] - ca[0]) * t, ca[1] + (cb[1] - ca[1]) * t, ca[2] + (cb[2] - ca[2]) * t];
}

/**
 * Prefer basic emissive material batches for windows, neon, and lamps. The helper keeps
 * call sites short and consistent.
 */
export function buildGlowMesh(batch, name = 'glow-batch') {
  return batch.build({ basic: true, name, castShadow: false, receiveShadow: false });
}

/** Standard lit mesh from a batch. */
export function buildLitMesh(batch, name = 'lit-batch', opts = {}) {
  return batch.build({ name, ...opts });
}

/** Useful shared sizes for scene modules. */
export const BOX_FACES = FACE_KEYS;
