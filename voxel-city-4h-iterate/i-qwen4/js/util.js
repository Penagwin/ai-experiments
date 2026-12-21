// Shared helpers: seeded RNG, small math utils, and a voxel batching
// helper that turns a list of boxes into a single InstancedMesh.
import * as THREE from 'three';

// --- deterministic RNG (mulberry32) ---------------------------------------
export function makeRng(seed) {
  let a = seed >>> 0;
  const rng = function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  rng.range = (lo, hi) => lo + (hi - lo) * rng();
  rng.int = (lo, hi) => Math.floor(lo + (hi - lo + 1) * rng()); // inclusive
  rng.pick = (arr) => arr[Math.floor(rng() * arr.length)];
  rng.chance = (p) => rng() < p;
  return rng;
}

// --- math ------------------------------------------------------------------
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (t) => t * t * (3 - 2 * t);
export const easeInOut = (t) => t * t * (3 - 2 * t);

// Cheap seeded 2D value noise (for island silhouette, terrain variation).
export function makeNoise2D(seed) {
  const rng = makeRng(seed);
  const perm = new Uint8Array(512);
  const grad = new Float32Array(256);
  for (let i = 0; i < 256; i++) { perm[i] = i; grad[i] = rng(); }
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = perm[i]; perm[i] = perm[j]; perm[j] = t;
  }
  for (let i = 0; i < 256; i++) perm[i + 256] = perm[i];
  const val = (xi, yi) => grad[perm[(perm[xi & 255] + (yi & 255)) & 255]];
  return function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = val(xi, yi), b = val(xi + 1, yi), c = val(xi, yi + 1), d = val(xi + 1, yi + 1);
    return lerp(lerp(a, b, u), lerp(c, d, u), v);
  };
}

// Fractal noise built on makeNoise2D.
export function makeFbm2D(seed, octaves = 4) {
  const n = makeNoise2D(seed);
  return function fbm(x, y, lacunarity = 2.0, gain = 0.5) {
    let amp = 0.5, freq = 1.0, sum = 0, norm = 0;
    for (let o = 0; o < octaves; o++) {
      sum += amp * n(x * freq, y * freq);
      norm += amp;
      amp *= gain;
      freq *= lacunarity;
    }
    return sum / norm;
  };
}

// --- voxel batching ---------------------------------------------------------
// Collects boxes and emits one InstancedMesh per batch (single draw call).
// Positions/sizes are in world units; (x,y,z) is the CENTER of the box.
export class VoxelBatch {
  constructor({ jitter = 0.0, material = null } = {}) {
    this.items = [];       // {x,y,z,sx,sy,sz,color:THREE.Color}
    this.jitter = jitter;  // per-instance brightness jitter amount (0..1)
    this._material = material;
    this._rng = makeRng(1234567);
  }

  add(x, y, z, color, sx = 1, sy = 1, sz = 1) {
    const c = (color && color.isColor) ? color.clone() : new THREE.Color(color);
    if (this.jitter > 0) {
      const j = 1 + (this._rng() * 2 - 1) * this.jitter;
      c.multiplyScalar(clamp(j, 0, 2));
    }
    this.items.push({ x, y, z, sx, sy, sz, color: c });
    return this;
  }

  get count() { return this.items.length; }

  build({ castShadow = true, receiveShadow = true, name = 'voxels', material = null } = {}) {
    const n = this.items.length;
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const mat = material || this._material || new THREE.MeshStandardMaterial({
      roughness: 0.92,
      metalness: 0.0,
    });
    const mesh = new THREE.InstancedMesh(geo, mat, n);
    mesh.name = name;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const pos = new THREE.Vector3();
    const scl = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const it = this.items[i];
      pos.set(it.x, it.y, it.z);
      scl.set(it.sx, it.sy, it.sz);
      m.compose(pos, q, scl);
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, it.color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    mesh.frustumCulled = false;
    // InstancedMesh renders via object.boundingSphere in r170's projectObject;
    // assign an oversized sphere directly so nothing is culled or mis-sorted.
    mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 10000);
    return mesh;
  }
}

// Wrap a curve parameter into [0,1) for closed curves.
export function wrap01(t) {
  t = t % 1;
  return t < 0 ? t + 1 : t;
}

// Smallest signed difference between two parameters on a closed loop.
export function delta01(a, b) {
  let d = (a - b) % 1;
  if (d > 0.5) d -= 1;
  if (d < -0.5) d += 1;
  return d;
}