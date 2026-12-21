import * as THREE from 'three';

// Deterministic RNG so the city is identical on every load.
export function makeRng(seed = 1337) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
// Shortest signed angular difference a-b in radians.
export function angleDelta(a, b) {
  let d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}
export function lerpAngle(a, b, t) { return a + angleDelta(b, a) * t; }

// Shared caches so dynamic props stay cheap.
const matCache = new Map();
export function stdMat(color, opts = {}) {
  const key = [color, opts.rough ?? 0.85, opts.metal ?? 0, opts.emissive ?? 0, opts.ei ?? 1, opts.flat ? 1 : 0, opts.opacity ?? 1].join('|');
  if (!matCache.has(key)) {
    const m = new THREE.MeshStandardMaterial({
      color, roughness: opts.rough ?? 0.85, metalness: opts.metal ?? 0,
      flatShading: !!opts.flat,
    });
    if (opts.emissive) { m.emissive = new THREE.Color(opts.emissive); m.emissiveIntensity = opts.ei ?? 1; }
    if (opts.opacity !== undefined && opts.opacity < 1) { m.transparent = true; m.opacity = opts.opacity; }
    matCache.set(key, m);
  }
  return matCache.get(key);
}
// A single voxel prop. castShadow on by default for hero/dynamic objects.
export function box(w, h, d, color, opts = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), opts.mat || stdMat(color, opts));
  m.castShadow = opts.cast !== false;
  m.receiveShadow = opts.receive !== false;
  if (opts.x || opts.y || opts.z) m.position.set(opts.x || 0, opts.y || 0, opts.z || 0);
  if (opts.ry) m.rotation.y = opts.ry;
  if (opts.rx) m.rotation.x = opts.rx;
  if (opts.rz) m.rotation.z = opts.rz;
  return m;
}
export function cyl(rt, rb, h, color, opts = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, opts.seg || 10), opts.mat || stdMat(color, opts));
  m.castShadow = opts.cast !== false;
  m.receiveShadow = opts.receive !== false;
  if (opts.x || opts.y || opts.z) m.position.set(opts.x || 0, opts.y || 0, opts.z || 0);
  if (opts.rx) m.rotation.x = opts.rx;
  if (opts.rz) m.rotation.z = opts.rz;
  if (opts.ry) m.rotation.y = opts.ry;
  return m;
}

// Soft radial sprite texture for glows (lamps, headlights, beacons).
let glowTex = null;
export function getGlowTexture() {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.45)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c);
  return glowTex;
}
export function glowSprite(color, scale, opacity = 0.8) {
  const m = new THREE.SpriteMaterial({
    map: getGlowTexture(), color, transparent: true, opacity,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const s = new THREE.Sprite(m);
  s.scale.set(scale, scale, 1);
  return s;
}
export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// Collects thousands of axis-aligned (optionally Y-rotated) boxes into one
// InstancedMesh. Sizes are full extents; positions are centres.
export class VoxelBatch {
  constructor(material) {
    this.material = material;
    this.items = [];
  }
  add(x, y, z, sx, sy, sz, color, ry = 0) {
    this.items.push({ x, y, z, sx, sy, sz, color: new THREE.Color(color), ry });
  }
  get count() { return this.items.length; }
  build({ cast = true, receive = true } = {}) {
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const mesh = new THREE.InstancedMesh(geo, this.material, Math.max(1, this.items.length));
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const p = new THREE.Vector3(), s = new THREE.Vector3();
    this.items.forEach((it, i) => {
      e.set(0, it.ry, 0); q.setFromEuler(e);
      p.set(it.x, it.y, it.z); s.set(it.sx, it.sy, it.sz);
      m.compose(p, q, s);
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, it.color);
    });
    mesh.count = this.items.length;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.castShadow = cast; mesh.receiveShadow = receive;
    mesh.frustumCulled = false;
    return mesh;
  }
}
export function approxEnds() { return null; }
