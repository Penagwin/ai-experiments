import * as THREE from 'three';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const rand = (rng, lo, hi) => lo + rng() * (hi - lo);
export const randInt = (rng, lo, hi) => Math.floor(rand(rng, lo, hi + 1));
export const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
export const hex = (h) => new THREE.Color(h);
export const dist2d = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export const palette = {
  brass: 0xb08d57, brassBright: 0xd9b26a, copper: 0xb87333, copperDark: 0x8a5224,
  iron: 0x4a4a52, ironLight: 0x6b6b76, stone: 0x8a7f70, stoneDark: 0x6b6055,
  slate: 0x5d6b7a, slateDark: 0x424e5c, cream: 0xe8dcc0, creamDark: 0xcbbd9a,
  teal: 0x2e8b8b, rust: 0xa44a2e, glow: 0xffb347, windowGlow: 0xffc86b,
  roof: 0x7a4a3a, roofBlue: 0x3d5a7a, wood: 0x7a5c38, rock: 0x6e6259,
  rockDark: 0x4e463f, gold: 0xe6c878, green: 0x4a7a52, water: 0x2f7f8f,
};

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
export function makeMatrix(x, y, z, ry = 0, sx = 1, sy = 1, sz = 1) {
  _p.set(x, y, z);
  _q.setFromEuler(new THREE.Euler(0, ry, 0));
  _s.set(sx, sy, sz);
  return new THREE.Matrix4().compose(_p, _q, _s);
}
// Build one InstancedMesh from {x,y,z,ry,sx,sy,sz,color} entries.
export function buildInstancedBoxes(entries, material, { castShadow = true, receiveShadow = true } = {}) {
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const mesh = new THREE.InstancedMesh(geo, material, Math.max(1, entries.length));
  entries.forEach((e, i) => {
    const m = makeMatrix(e.x ?? 0, e.y ?? 0, e.z ?? 0, e.ry ?? 0, e.sx ?? 1, e.sy ?? 1, e.sz ?? 1);
    mesh.setMatrixAt(i, m);
    if (e.color !== undefined) mesh.setColorAt(i, new THREE.Color(e.color));
  });
  mesh.castShadow = castShadow; mesh.receiveShadow = receiveShadow;
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return mesh;
}
export function stdMaterial(color, opts = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: opts.roughness ?? 0.85, metalness: opts.metalness ?? 0.15, ...opts.extra });
}
export function makeLabel(text, { size = 42, color = '#ffe9b0', bg = 'rgba(20,16,10,0.72)', pad = 14 } = {}) {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  ctx.font = `bold ${size}px Georgia, serif`;
  const tw = Math.ceil(ctx.measureText(text).width);
  c.width = tw + pad * 2; c.height = size + pad * 2;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.strokeStyle = '#d9b26a'; g.lineWidth = 3;
  g.beginPath(); g.roundRect(0, 0, c.width, c.height, 10); g.fill(); g.stroke();
  g.fillStyle = color; g.font = `bold ${size}px Georgia, serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, c.width / 2, c.height / 2 + 2);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  spr.scale.set(c.width / 14, c.height / 14, 1);
  spr.userData.text = text;
  return spr;
}
export function updateLabel(sprite, text, opts = {}) {
  // Rebuild texture only when text changes (throttled by callers).
  if (sprite.userData.text === text) return;
  const fresh = makeLabel(text, opts);
  sprite.material.map?.dispose();
  sprite.material.map = fresh.material.map;
  sprite.material.needsUpdate = true;
  sprite.scale.copy(fresh.scale);
  sprite.userData.text = text;
}
export function seededLabelSeed() { return 1234567; }
