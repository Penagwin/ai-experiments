import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Deterministic PRNG (mulberry32). */
export function mulberry32(seed) {
  let a = seed >>> 0;
  const rng = () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  rng.range = (lo, hi) => lo + (hi - lo) * rng();
  rng.int = (lo, hi) => Math.floor(rng.range(lo, hi + 1));
  rng.pick = (arr) => arr[Math.floor(rng() * arr.length)];
  rng.chance = (p) => rng() < p;
  rng.sign = () => (rng() < 0.5 ? -1 : 1);
  rng.fork = () => mulberry32(Math.floor(rng() * 0xffffffff));
  return rng;
}

function hashInt(x, y, seed) {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(seed | 0, 1274126177);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  n ^= n >>> 16;
  return (n >>> 0) / 4294967295;
}

function smoothNoiseWrap(x, y, period, seed) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const wx0 = ((x0 % period) + period) % period;
  const wy0 = ((y0 % period) + period) % period;
  const wx1 = (wx0 + 1) % period;
  const wy1 = (wy0 + 1) % period;
  const a = hashInt(wx0, wy0, seed);
  const b = hashInt(wx1, wy0, seed);
  const c = hashInt(wx0, wy1, seed);
  const d = hashInt(wx1, wy1, seed);
  return lerp(lerp(a, b, sx), lerp(c, d, sx), sy);
}

/** Smooth value noise in world coordinates (not periodic, used for layout). */
export function valueNoise(x, y, seed = 1) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const a = hashInt(xi, yi, seed);
  const b = hashInt(xi + 1, yi, seed);
  const c = hashInt(xi, yi + 1, seed);
  const d = hashInt(xi + 1, yi + 1, seed);
  return lerp(lerp(a, b, sx), lerp(c, d, sx), sy);
}

export function fbm(x, y, seed = 1, octaves = 4) {
  let amp = 0.5;
  let freq = 1;
  let sum = 0;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise(x * freq, y * freq, seed + i * 17);
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / norm;
}

/** 256px RGBA tileable noise texture. R: soft clouds, G: fine detail, B: low-freq, A: billows. */
export function makeNoiseTexture(size = 256) {
  const data = new Uint8Array(size * size * 4);
  const ch = [
    { base: 4, oct: 5, seed: 11, mode: 'fbm' },
    { base: 8, oct: 4, seed: 37, mode: 'fbm' },
    { base: 3, oct: 4, seed: 73, mode: 'fbm' },
    { base: 6, oct: 4, seed: 101, mode: 'billow' },
  ];
  for (let c = 0; c < 4; c++) {
    const cfg = ch[c];
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        let amp = 0.5;
        let norm = 0;
        let sum = 0;
        let period = cfg.base;
        for (let o = 0; o < cfg.oct; o++) {
          let n = smoothNoiseWrap((x / size) * period, (y / size) * period, period, cfg.seed + o * 31);
          if (cfg.mode === 'billow') n = 1 - Math.abs(2 * n - 1);
          sum += n * amp;
          norm += amp;
          amp *= 0.5;
          period *= 2;
        }
        let v = sum / norm;
        v = clamp((v - 0.18) / 0.64);
        data[(y * size + x) * 4 + c] = Math.round(v * 255);
      }
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Soft painterly cloud billboard textures drawn procedurally on a canvas. */
export function makeCloudTexture(seed = 1, variant = 0) {
  const W = 256;
  const H = 128;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(seed * 977 + 5);

  const palettes = [
    { shadow: [128, 112, 180], mid: [236, 190, 205], light: [255, 240, 222] },
    { shadow: [104, 92, 170], mid: [214, 160, 196], light: [255, 222, 204] },
    { shadow: [140, 120, 186], mid: [248, 206, 196], light: [255, 246, 230] },
    { shadow: [92, 96, 168], mid: [188, 166, 214], light: [250, 226, 238] },
  ];
  const pal = palettes[variant % palettes.length];
  const puffs = [];
  const count = 18 + Math.floor(rng() * 8);
  for (let i = 0; i < count; i++) {
    const t = (i + rng() * 0.8) / count;
    const spread = Math.sin(t * Math.PI);
    const px = 34 + t * (W - 68) + rng.range(-10, 10);
    const arch = Math.sin(t * Math.PI);
    const py = H * 0.62 - arch * rng.range(8, 22) * (0.5 + rng()) + rng.range(-5, 7);
    const r = (16 + spread * 24 + rng.range(-5, 9)) * (0.85 + 0.3 * rng());
    puffs.push({ x: px, y: py, r });
  }
  puffs.sort((a, b) => b.r - a.r);

  const blob = (x, y, r, rgb, alpha) => {
    const g = ctx.createRadialGradient(x, y, r * 0.05, x, y, r);
    g.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`);
    g.addColorStop(0.45, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha * 0.62})`);
    g.addColorStop(0.78, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha * 0.2})`);
    g.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  };

  // shaded base
  for (const p of puffs) blob(p.x, p.y + p.r * 0.24, p.r * 1.04, pal.shadow, 0.3);
  // mid body
  for (const p of puffs) blob(p.x, p.y + p.r * 0.02, p.r * 0.94, pal.mid, 0.34);
  // sunlit crowns
  for (const p of puffs) blob(p.x - p.r * 0.08, p.y - p.r * 0.24, p.r * 0.7, pal.light, 0.38);

  // subtle grain so upscaled sprites do not look flat
  const img = ctx.getImageData(0, 0, W, H);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (rng() - 0.5) * 10;
    img.data[i] = clamp(img.data[i] + n, 0, 255);
    img.data[i + 1] = clamp(img.data[i + 1] + n, 0, 255);
    img.data[i + 2] = clamp(img.data[i + 2] + n, 0, 255);
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/** Soft radial particle texture (used for smoke, mist, glows). */
export function makeSoftDiscTexture(size = 64, inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.35, inner.replace(/[\d.]+\)$/, '0.72)'));
  g.addColorStop(0.7, outer.replace(/[\d.]+\)$/, '0.3)'));
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Shared unit cube geometry with baked per-vertex shading ("voxel bevel"). */
let _aoCube = null;
export function getAOCubeGeometry() {
  if (_aoCube) return _aoCube;
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const pos = geo.attributes.position;
  const nor = geo.attributes.normal;
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = nor.getX(i);
    const ny = nor.getY(i);
    const nz = nor.getZ(i);
    let b;
    if (ny > 0.5) {
      b = 1.0;
    } else if (ny < -0.5) {
      b = 0.6;
    } else {
      // vertical gradient: darker at the foot of each block, brighter at its lip
      b = lerp(0.74, 1.0, y + 0.5);
      // tiny bevel toward horizontal edges on side faces
      const tangent = Math.abs(nx) > 0.5 ? z : x;
      b *= 0.93 + 0.07 * (1 - Math.abs(tangent) * 2);
    }
    colors[i * 3] = b;
    colors[i * 3 + 1] = b;
    colors[i * 3 + 2] = b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  _aoCube = geo;
  return geo;
}

const _m4 = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _v = new THREE.Vector3();
const _s = new THREE.Vector3();
const _e = new THREE.Euler();
const _c = new THREE.Color();

function toColor(color) {
  if (color && color.isColor) return color;
  return _c.set(color);
}

/**
 * Collects axis-aligned / rotated boxes and turns them into one InstancedMesh.
 * Used for nearly all static voxel geometry.
 */
export class VoxelBatch {
  constructor() {
    this.items = [];
  }
  get count() {
    return this.items.length;
  }
  add(x, y, z, w, h, d, color, rotY = 0) {
    this.items.push({ x, y, z, w, h, d, color: color && color.isColor ? color : new THREE.Color(color), rx: 0, ry: rotY, rz: 0 });
  }
  addEuler(x, y, z, w, h, d, color, rx, ry, rz) {
    this.items.push({ x, y, z, w, h, d, color: color && color.isColor ? color : new THREE.Color(color), rx, ry, rz });
  }
  addQuat(x, y, z, w, h, d, quat, color) {
    this.items.push({ x, y, z, w, h, d, color: color && color.isColor ? color : new THREE.Color(color), quat: quat.clone() });
  }
  /** Adds a beam of square section between two points. */
  addBeam(a, b, thickness, color, depth = thickness) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dy, dz);
    if (len < 1e-5) return;
    _v.set(dx / len, dy / len, dz / len);
    _q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), _v);
    this.items.push({
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
      z: (a.z + b.z) / 2,
      w: thickness,
      h: thickness,
      d: len,
      color: color && color.isColor ? color : new THREE.Color(color),
      quat: _q.clone(),
    });
  }
  build(material, { ao = true, castShadow = true, receiveShadow = true, name = '' } = {}) {
    const geo = ao ? getAOCubeGeometry() : new THREE.BoxGeometry(1, 1, 1);
    const mesh = new THREE.InstancedMesh(geo, material, this.items.length);
    mesh.name = name;
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      _v.set(it.x, it.y, it.z);
      if (it.quat) {
        _q.copy(it.quat);
      } else {
        _e.set(it.rx, it.ry, it.rz, 'YXZ');
        _q.setFromEuler(_e);
      }
      _s.set(it.w, it.h, it.d);
      _m4.compose(_v, _q, _s);
      mesh.setMatrixAt(i, _m4);
      mesh.setColorAt(i, it.color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    mesh.computeBoundingSphere();
    return mesh;
  }
}

/**
 * Merges colored boxes into a single BufferGeometry. Used for hero props
 * (trains, airships, clock hands, turbine blades) that move as a unit.
 */
export class BoxMeshBuilder {
  constructor({ ao = true } = {}) {
    this.ao = ao;
    this.parts = [];
  }
  /**
   * @param {number} hdr multiply color (use >1 with toneMapped basic material for bloom)
   */
  box(x, y, z, w, h, d, color, opts = {}) {
    const { rx = 0, ry = 0, rz = 0, hdr = 1, order = 'YXZ' } = opts;
    const c = color && color.isColor ? color : new THREE.Color(color);
    const g = new THREE.BoxGeometry(w, h, d);
    const nor = g.attributes.normal;
    const pos = g.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const ny = nor.getY(i);
      const ly = pos.getY(i) / h + 0.5;
      let b;
      if (this.ao) {
        b = ny > 0.5 ? 1.0 : ny < -0.5 ? 0.6 : lerp(0.74, 1.0, ly);
      } else {
        b = ny > 0.5 ? 1.04 : ny < -0.5 ? 0.72 : 0.9;
      }
      colors[i * 3] = c.r * hdr * b;
      colors[i * 3 + 1] = c.g * hdr * b;
      colors[i * 3 + 2] = c.b * hdr * b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    if (rx || ry || rz) {
      _e.set(rx, ry, rz, order);
      _q.setFromEuler(_e);
      g.applyQuaternion(_q);
    }
    g.translate(x, y, z);
    this.parts.push(g);
    return this;
  }
  buildGeometry() {
    const g = mergeGeometries(this.parts, false);
    for (const p of this.parts) p.dispose();
    this.parts = [];
    return g;
  }
}

export function makeGlowMaterial(opts = {}) {
  return new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: true, ...opts });
}

/** 5x7 pixel font for voxel signs. */
export const PIXEL_FONT = {
  A: '01110/10001/10001/11111/10001/10001/10001',
  B: '11110/10001/10001/11110/10001/10001/11110',
  C: '01110/10001/10000/10000/10000/10001/01110',
  D: '11110/10001/10001/10001/10001/10001/11110',
  E: '11111/10000/10000/11110/10000/10000/11111',
  F: '11111/10000/10000/11110/10000/10000/10000',
  G: '01110/10001/10000/10111/10001/10001/01111',
  H: '10001/10001/10001/11111/10001/10001/10001',
  I: '01110/00100/00100/00100/00100/00100/01110',
  J: '00111/00010/00010/00010/00010/10010/01100',
  K: '10001/10010/10100/11000/10100/10010/10001',
  L: '10000/10000/10000/10000/10000/10000/11111',
  M: '10001/11011/10101/10101/10001/10001/10001',
  N: '10001/11001/10101/10011/10001/10001/10001',
  O: '01110/10001/10001/10001/10001/10001/01110',
  P: '11110/10001/10001/11110/10000/10000/10000',
  Q: '01110/10001/10001/10001/10101/10010/01101',
  R: '11110/10001/10001/11110/10100/10010/10001',
  S: '01111/10000/10000/01110/00001/00001/11110',
  T: '11111/00100/00100/00100/00100/00100/00100',
  U: '10001/10001/10001/10001/10001/10001/01110',
  V: '10001/10001/10001/10001/10001/01010/00100',
  W: '10001/10001/10001/10101/10101/11011/10001',
  X: '10001/10001/01010/00100/01010/10001/10001',
  Y: '10001/10001/01010/00100/00100/00100/00100',
  Z: '11111/00001/00010/00100/01000/10000/11111',
  0: '01110/10001/10011/10101/11001/10001/01110',
  1: '00100/01100/00100/00100/00100/00100/01110',
  2: '01110/10001/00001/00010/00100/01000/11111',
  3: '11110/00001/00001/01110/00001/00001/11110',
  4: '00010/00110/01010/10010/11111/00010/00010',
  5: '11111/10000/11110/00001/00001/10001/01110',
  6: '00110/01000/10000/11110/10001/10001/01110',
  7: '11111/00001/00010/00100/01000/01000/01000',
  8: '01110/10001/10001/01110/10001/10001/01110',
  9: '01110/10001/10001/01111/00001/00010/01100',
  '-': '00000/00000/00000/11111/00000/00000/00000',
  ' ': '00000/00000/00000/00000/00000/00000/00000',
  '.': '00000/00000/00000/00000/00000/00110/00110',
};

/**
 * Adds a glowing pixel-font sign. Returns its total width in world units.
 * (cx, cy, cz) is the center; `facing` is 'z+' | 'z-' | 'x+' | 'x-'.
 */
export function addVoxelSign(batch, text, cx, cy, cz, px, color, facing = 'z+', hdr = 2.2, depth = 0.12) {
  const chars = [...text.toUpperCase()];
  const cols = chars.length * 6 - 1;
  const width = cols * px;
  const startX = -width / 2 + px / 2;
  const startY = cy + (7 * px) / 2 - px / 2;
  for (let ci = 0; ci < chars.length; ci++) {
    const glyph = PIXEL_FONT[chars[ci]] || PIXEL_FONT[' '];
    const rows = glyph.split('/');
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 5; c++) {
        if (rows[r][c] !== '1') continue;
        const u = startX + (ci * 6 + c) * px;
        const v = startY - r * px;
        if (facing === 'z+') batch.add(cx + u, v, cz, px * 0.86, px * 0.86, depth, color);
        else if (facing === 'z-') batch.add(cx - u, v, cz, px * 0.86, px * 0.86, depth, color);
        else if (facing === 'x+') batch.add(cx, v, cz - u, depth, px * 0.86, px * 0.86, color);
        else batch.add(cx, v, cz + u, depth, px * 0.86, px * 0.86, color);
      }
    }
  }
  return width;
}

/** Voxel text rows for building bigger signs from solid cubes. */
export function voxelTextRows(text) {
  const chars = [...text.toUpperCase()];
  const rows = ['', '', '', '', '', '', ''];
  chars.forEach((ch, ci) => {
    const glyph = (PIXEL_FONT[ch] || PIXEL_FONT[' ']).split('/');
    for (let r = 0; r < 7; r++) {
      if (ci > 0) rows[r] += '0';
      rows[r] += glyph[r];
    }
  });
  return rows;
}

/** Glowing HDR color from a hex value (linear color * multiplier). */
let HDR_GAIN = 0.74;
export function setHdrGain(v) { HDR_GAIN = v; }
export function hdrColor(hex, multiplier = 2) {
  const c = new THREE.Color(hex);
  c.multiplyScalar(multiplier * HDR_GAIN);
  return c;
}

/** Draws a round clock face onto a CanvasTexture. Hands are separate 3D meshes. */
export function makeClockFaceTexture(accent = '#ffd27a') {
  const S = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const cx = S / 2;
  ctx.clearRect(0, 0, S, S);
  // outer ring
  ctx.fillStyle = '#2a2147';
  ctx.beginPath();
  ctx.arc(cx, cx, 124, 0, TAU);
  ctx.fill();
  const g = ctx.createRadialGradient(cx - 20, cx - 24, 8, cx, cx, 112);
  g.addColorStop(0, '#fff6dd');
  g.addColorStop(0.7, '#ffe3ac');
  g.addColorStop(1, '#f2b56f');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cx, 108, 0, TAU);
  ctx.fill();
  // ticks
  ctx.strokeStyle = '#3a2a55';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    const major = i % 3 === 0;
    ctx.lineWidth = major ? 9 : 5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (major ? 78 : 86), cx + Math.sin(a) * (major ? 78 : 86));
    ctx.lineTo(cx + Math.cos(a) * 98, cx + Math.sin(a) * 98);
    ctx.stroke();
  }
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cx, 100, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = '#3a2a55';
  ctx.beginPath();
  ctx.arc(cx, cx, 10, 0, TAU);
  ctx.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Small helper to fetch a named DOM element safely. */
export const $ = (sel) => document.querySelector(sel);
