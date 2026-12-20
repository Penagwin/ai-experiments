// Voxel island terrain: stepped plateau core, grassy terraced rim and a sculpted rocky underside.
import * as THREE from 'three';
import { MeshBuilder, lin, mixHex } from './builder.js';
import { PAL } from './palette.js';
import { hash2, hash3, fbm2, ridgeNoise2, mulberry32, clamp, smoothstep, mod, TAU, randRange } from './noise.js';

export const TERRAIN = {
  grid: 69,
  radiusBase: 59.4,
  cloudSeaY: -39,
  coreRadius: 40,
  seed: 11,
};

export function mainRadius(theta) {
  return TERRAIN.radiusBase
    + 3.2 * Math.sin(2 * theta + 0.7)
    + 2.0 * Math.sin(3 * theta + 2.1)
    + 1.0 * Math.sin(5 * theta + 0.3)
    + 0.5 * Math.sin(9 * theta + 1.1);
}

const G = TERRAIN.grid;
const cells = new Map(); // "x,z" -> { top, bottom }

function cellKey(x, z) { return x + ',' + z; }

function computeColumn(x, z) {
  const cx = x + 0.5, cz = z + 0.5;
  const r = Math.hypot(cx, cz);
  const theta = Math.atan2(cz, cx);
  const R = mainRadius(theta);
  const jag = (hash2(x, z, TERRAIN.seed + 3) - 0.5) * 1.7;
  if (r > R + jag) return null;
  let top;
  if (r <= 40) {
    top = 0;
  } else {
    const t = clamp((r - 40) / 12, 0, 1);
    const n = fbm2(cx * 0.075, cz * 0.075, 4, 77);
    const rd = ridgeNoise2(cx * 0.05, cz * 0.05, 3, 31);
    const rim = smoothstep(0.86, 1.0, r / R);
    const raw = t * (0.7 + n * 4.7 + rd * 1.7) + rim * 1.6;
    top = clamp(Math.floor(raw), 0, 7);
  }
  const tr = clamp(r / R, 0, 1);
  const dep = 7 + 27 * Math.pow(1 - tr, 1.35) + (fbm2(cx * 0.09, cz * 0.09, 3, 55) - 0.5) * 6;
  const bottom = top - Math.max(3, Math.round(dep));
  return { top, bottom, r, R, theta, tr };
}

for (let x = -G; x < G; x++) {
  for (let z = -G; z < G; z++) {
    const col = computeColumn(x, z);
    if (col) cells.set(cellKey(x, z), col);
  }
}
// A second pass: remove single-pixel spurs / islands in the terrain mask for a cleaner voxel coastline.
for (let pass = 0; pass < 2; pass++) {
  const removals = [];
  for (const [key, col] of cells) {
    const [x, z] = key.split(',').map(Number);
    let n = 0;
    if (cells.has(cellKey(x + 1, z))) n++;
    if (cells.has(cellKey(x - 1, z))) n++;
    if (cells.has(cellKey(x, z + 1))) n++;
    if (cells.has(cellKey(x, z - 1))) n++;
    if (n <= 1 && col.tr > 0.9) removals.push(key);
  }
  removals.forEach((k) => cells.delete(k));
}

const GRASS = [0x4e8b61, 0x3f7b59, 0x5c9b66, 0x6da56b, 0x4a8662];
const PAVING = [0xcbb894, 0xc1ad8d, 0xd5c2a1, 0xb9a483, 0xc8b290];
const STRATA = [0x6f5a78, 0x5b4a6b, 0x7c6178, 0x534565, 0x86687b, 0x483f62];
const EARTH = [0x8a6a5c, 0x7e6058, 0x94725f];

const _cache = new Map();
function pavedColor(x, z, r) {
  const h = hash2(x, z, 41);
  // parks and planted squares inside the city fabric
  const park = fbm2(x * 0.13 + 3, z * 0.13 - 7, 3, 88) + smoothstep(10, 32, r) * 0.07;
  const isGrass = park > 0.605;
  if (isGrass) return lin(GRASS[Math.floor(h * GRASS.length) % GRASS.length]);
  let c = lin(PAVING[Math.floor(h * PAVING.length) % PAVING.length]);
  // hint of a raised circular plaza around the central spire
  const ring = Math.abs(r - 10.6);
  if (ring < 0.55) c = lin(PAL.gold);
  else if (Math.abs(r - 11.6) < 0.5) c = lin(PAL.teal);
  return c;
}

function topColor(col, x, z, top) {
  const h = hash2(x, z, 23);
  const h2 = hash2(x, z, 57);
  const cx = x + 0.5, cz = z + 0.5;
  let c;
  if (col.r < 40) {
    c = pavedColor(x, z, col.r);
  } else {
    const n = fbm2(cx * 0.17, cz * 0.17, 3, 71);
    if (top >= 5 && h > 0.45) {
      c = lin(h > 0.72 ? 0xb7a58f : 0x9e8e90);
    } else if (h > 0.976) {
      c = lin(h2 > 0.5 ? 0xf0b95e : 0xe09aa8); // wildflowers
    } else {
      const idx = Math.floor(clamp(n * 1.45 - 0.2 + h * 0.25, 0, 0.999) * GRASS.length);
      c = lin(GRASS[idx]);
    }
  }
  const k = 0.92 + 0.16 * h;
  return [c[0] * k, c[1] * k, c[2] * k];
}

function sideColor(x, z, y, col) {
  const top = col.top;
  const strata = top - (y + 1); // 0 for the layer touching the surface
  const h = hash3(x, Math.floor(y), z, 13);
  let c;
  if (strata < 0.5) {
    // turf lip / curb layer
    if (col.r < 40) c = lin(h > 0.5 ? 0xb39c7e : 0xa68d73);
    else c = lin(h > 0.5 ? 0x3e6f55 : 0x467a5a);
  } else if (strata < 2.5) {
    c = lin(EARTH[Math.floor(h * EARTH.length) % EARTH.length]);
  } else {
    const warp = fbm2(x * 0.09, z * 0.09, 2, 61) * 1.7;
    const band = Math.floor((y + 80) * 0.52 + warp);
    let idx = mod(band + (h < 0.16 ? 1 : 0), STRATA.length);
    if (y < -10 && h > 0.975) {
      c = lin(0x3ca6a0); // a vein of glowing teal mineral
    } else {
      c = lin(STRATA[idx]);
    }
  }
  // depth darkening toward the underside
  const depthK = 0.68 + 0.32 * smoothstep(-34, 2, y);
  const varK = 0.88 + 0.2 * h;
  const k = depthK * varK;
  return [c[0] * k, c[1] * k, c[2] * k];
}

/** Height of the walkable top surface at world x,z (returns -Infinity outside the island). */
export function surfaceAt(x, z) {
  const col = cells.get(cellKey(Math.floor(x), Math.floor(z)));
  return col ? col.top : null;
}

export function isInsideIsland(x, z, inset = 0) {
  const r = Math.hypot(x, z);
  return r < mainRadius(Math.atan2(z, x)) - inset;
}

export function radiusAt(x, z) {
  return mainRadius(Math.atan2(z, x));
}

export function buildMainIsland(builders) {
  const { matte, stone, emissive } = builders;
  const rand = mulberry32(90210);

  // --- terrain surface and cliffs ---
  for (const [key, col] of cells) {
    const [x, z] = key.split(',').map(Number);
    const x0 = x, x1 = x + 1, z0 = z, z1 = z + 1;
    const top = col.top, bot = col.bottom;

    // top
    matte.face([[x0, top, z1], [x1, top, z1], [x1, top, z0], [x0, top, z0]], [0, 1, 0], topColor(col, x, z, top), 1);
    // bottom
    matte.face([[x0, bot, z0], [x1, bot, z0], [x1, bot, z1], [x0, bot, z1]], [0, -1, 0], [0.035, 0.03, 0.065], 1);

    // +X neighbor
    let n = cells.get(cellKey(x + 1, z));
    if (!n) addSide(matte, x, z, col, bot, top, '+x', n);
    else {
      if (n.top < top) addSide(matte, x, z, col, n.top, top, '+x', n);
      if (n.bottom > bot) addSide(matte, x, z, col, bot, n.bottom, '+x', n);
    }
    // -X neighbor
    n = cells.get(cellKey(x - 1, z));
    if (!n) addSide(matte, x, z, col, bot, top, '-x', n);
    else {
      if (n.top < top) addSide(matte, x, z, col, n.top, top, '-x', n);
      if (n.bottom > bot) addSide(matte, x, z, col, bot, n.bottom, '-x', n);
    }
    // +Z neighbor
    n = cells.get(cellKey(x, z + 1));
    if (!n) addSide(matte, x, z, col, bot, top, '+z', n);
    else {
      if (n.top < top) addSide(matte, x, z, col, n.top, top, '+z', n);
      if (n.bottom > bot) addSide(matte, x, z, col, bot, n.bottom, '+z', n);
    }
    // -Z neighbor
    n = cells.get(cellKey(x, z - 1));
    if (!n) addSide(matte, x, z, col, bot, top, '-z', n);
    else {
      if (n.top < top) addSide(matte, x, z, col, n.top, top, '-z', n);
      if (n.bottom > bot) addSide(matte, x, z, col, bot, n.bottom, '-z', n);
    }
  }

  // --- hanging rock spires, stalactites and roots ---
  const keys = [...cells.keys()];
  for (let i = 0; i < 170; i++) {
    const key = keys[Math.floor(rand() * keys.length)];
    const col = cells.get(key);
    if (col.tr < 0.08 || col.tr > 0.96) continue;
    const [x, z] = key.split(',').map(Number);
    const px = x + 0.5 + randRange(rand, -0.35, 0.35);
    const pz = z + 0.5 + randRange(rand, -0.35, 0.35);
    let y = col.bottom;
    const len = 1 + Math.floor(rand() * 4);
    let w = randRange(rand, 0.9, 1.8);
    const deepK = 0.55 + 0.35 * smoothstep(-34, 0, y);
    const baseHex = STRATA[Math.floor(rand() * STRATA.length)];
    const baseCol = lin(baseHex);
    for (let k = 0; k < len; k++) {
      const h = randRange(rand, 0.8, 1.3);
      const kk = deepK * (1 - k * 0.09);
      matte.box(px + randRange(rand, -0.15, 0.15), y - h * 0.5, pz + randRange(rand, -0.15, 0.15),
        w, h, w, [baseCol[0] * kk, baseCol[1] * kk, baseCol[2] * kk], { skipBottom: false, faceShade: { py: 0.9, ny: 0.55 } });
      y -= h;
      w *= 0.74;
      if (w < 0.35) break;
    }
  }

  // --- hanging root vines along the rim ---
  for (let i = 0; i < 46; i++) {
    const key = keys[Math.floor(rand() * keys.length)];
    const col = cells.get(key);
    if (col.tr < 0.8) continue;
    const [x, z] = key.split(',').map(Number);
    const px = x + randRange(rand, 0.25, 0.75), pz = z + randRange(rand, 0.25, 0.75);
    const len = 1 + Math.floor(rand() * 4);
    let y = col.top - 0.4;
    // only hang where exposed (neighbor outside)
    const h = hash2(x, z, 99);
    const vineCol = lin(h > 0.5 ? 0x3d7356 : 0x528a5e);
    for (let k = 0; k < len; k++) {
      const segH = randRange(rand, 0.7, 1.4);
      matte.box(px + randRange(rand, -0.15, 0.15), y - segH * 0.5, pz, 0.28, segH, 0.28, vineCol, { skipBottom: false });
      y -= segH;
    }
  }

  // --- glowing mineral crystals under the island ---
  const gemCols = [scaleLinear(0x66f1e0, 2.0), scaleLinear(0xc39bff, 1.7), scaleLinear(0xffd27a, 1.8)];
  for (let i = 0; i < 46; i++) {
    const key = keys[Math.floor(rand() * keys.length)];
    const col = cells.get(key);
    if (col.tr < 0.05 || col.tr > 0.9) continue;
    const [x, z] = key.split(',').map(Number);
    const px = x + randRange(rand, 0.15, 0.85), pz = z + randRange(rand, 0.15, 0.85);
    const count = 2 + Math.floor(rand() * 3);
    for (let k = 0; k < count; k++) {
      const w = randRange(rand, 0.22, 0.46);
      const h = randRange(rand, 0.8, 2.1);
      const gc = gemCols[Math.floor(rand() * gemCols.length)];
      const kk = randRange(rand, 0.75, 1.15);
      emissive.box(px + randRange(rand, -0.45, 0.45), col.bottom - h * 0.45 + randRange(rand, -0.2, 0.2), pz + randRange(rand, -0.45, 0.45),
        w, h, w, [gc[0] * kk, gc[1] * kk, gc[2] * kk], { skipBottom: false, faceShade: { py: 1.0, ny: 1.25, px: 0.82, nx: 0.9, pz: 0.8, nz: 0.88 } });
    }
  }

  return { cells };
}

function scaleLinear(hex, k) {
  const c = lin(hex);
  return [c[0] * k, c[1] * k, c[2] * k];
}

function addSide(b, xa, za, col, y0, y1, dir, neighbor) {
  if (y1 <= y0) return;
  const x0 = xa, z0 = za;
  for (let y = Math.floor(y0); y < Math.ceil(y1); y++) {
    const lo = Math.max(y, y0), hi = Math.min(y + 1, y1);
    const ccol = sideColor(x0, z0, y, col);
    let pts;
    if (dir === '+x') pts = [[x0 + 1, lo, z0 + 1], [x0 + 1, lo, z0], [x0 + 1, hi, z0], [x0 + 1, hi, z0 + 1]];
    else if (dir === '-x') pts = [[x0, lo, z0], [x0, lo, z0 + 1], [x0, hi, z0 + 1], [x0, hi, z0]];
    else if (dir === '+z') pts = [[x0, lo, z0 + 1], [x0 + 1, lo, z0 + 1], [x0 + 1, hi, z0 + 1], [x0, hi, z0 + 1]];
    else pts = [[x0 + 1, lo, z0], [x0, lo, z0], [x0, hi, z0], [x0 + 1, hi, z0]];
    const n = dir === '+x' ? [1, 0, 0] : dir === '-x' ? [-1, 0, 0] : dir === '+z' ? [0, 0, 1] : [0, 0, -1];
    // Exposed outer boundary faces catch more light; recessed neighbor faces get a touch of occlusion.
    const shade = neighbor ? 0.86 : 1.0;
    b.face(pts, n, ccol, shade);
  }
}

/**
 * Small floating rock used for outlying islets and drifting debris.
 * Returns a merged geometry (matte material) in local coordinates centered on the island top.
 */
export function buildIsletGeometry(seed, radius = 8, opts = {}) {
  const rand = mulberry32(seed);
  const b = new MeshBuilder();
  const em = new MeshBuilder();
  const R0 = radius;
  const lobes = [randRange(rand, 0.15, 0.3), randRange(rand, 0.1, 0.22), randRange(rand, 0.08, 0.18)];
  const ph = [rand() * TAU, rand() * TAU, rand() * TAU];
  const radFn = (th) => R0 * (1 + lobes[0] * Math.sin(2 * th + ph[0]) + lobes[1] * Math.sin(3 * th + ph[1]) + lobes[2] * Math.sin(5 * th + ph[2]));
  const topAt = opts.topAt || null;
  const grassShift = Math.floor(rand() * GRASS.length);
  const N = Math.ceil(R0 + 2);
  const colMap = new Map();
  const gCell = (x, z) => x + ',' + z;
  for (let x = -N; x < N; x++) {
    for (let z = -N; z < N; z++) {
      const cx = x + 0.5, cz = z + 0.5;
      const r = Math.hypot(cx, cz), th = Math.atan2(cz, cx);
      const R = radFn(th);
      if (r > R + (hash2(x, z, seed) - 0.5) * 0.9) continue;
      const tr = clamp(r / R, 0, 1);
      let top = topAt ? topAt(cx, cz, r, R, tr, seed) : (tr < 0.62 ? 0 : Math.floor(fbm2(cx * 0.2 + seed, cz * 0.2, 2, seed) * 2.6 * tr));
      const dep = 2.5 + R0 * 1.55 * Math.pow(1 - tr, 1.45) + (rand() - 0.5) * R0 * 0.25;
      colMap.set(gCell(x, z), { x, z, r, R, tr, top, bottom: top - Math.max(2, Math.round(dep)) });
    }
  }
  const grass = [0x4e8b61, 0x3f7b59, 0x5c9b66, 0x6da56b, 0x4a8662];
  for (const col of colMap.values()) {
    const { x, z, top, bottom, r, R } = col;
    const x0 = x, x1 = x + 1, z0 = z, z1 = z + 1;
    const h = hash2(x, z, seed + 9);
    let tc;
    if (opts.stoneTop) tc = lin(h > 0.5 ? 0xc9b491 : 0xbaa482);
    else if (col.top > 2 && h > 0.6) tc = lin(0xaaa096);
    else tc = lin(grass[(Math.floor(h * 5) + grassShift) % 5]);
    const k = 0.9 + 0.18 * hash2(x, z, seed + 21);
    b.face([[x0, top, z1], [x1, top, z1], [x1, top, z0], [x0, top, z0]], [0, 1, 0], [tc[0] * k, tc[1] * k, tc[2] * k], 1);
    b.face([[x0, bottom, z0], [x1, bottom, z0], [x1, bottom, z1], [x0, bottom, z1]], [0, -1, 0], [0.04, 0.03, 0.07], 1);
    const dirs = [
      ['+x', x + 1, z, colMap.get(gCell(x + 1, z))],
      ['-x', x, z, colMap.get(gCell(x - 1, z))],
      ['+z', x, z + 1, colMap.get(gCell(x, z + 1))],
      ['-z', x, z, colMap.get(gCell(x, z - 1))],
    ];
    for (const [dir, sx, sz, n] of dirs) {
      const ranges = [];
      if (!n) ranges.push([bottom, top]);
      else {
        if (n.top < top) ranges.push([n.top, top]);
        if (n.bottom > bottom) ranges.push([bottom, n.bottom]);
      }
      for (const [ya, yb] of ranges) {
        for (let y = Math.floor(ya); y < Math.ceil(yb); y++) {
          const lo = Math.max(y, ya), hi = Math.min(y + 1, yb);
          const strata = top - (y + 1);
          let cc;
          const hh = hash3(x, y, z, seed);
          if (strata < 0.5) cc = opts.stoneTop ? lin(0xb59e7d) : lin(0x406f55);
          else if (strata < 1.5) cc = lin(EARTH[Math.floor(hh * EARTH.length) % EARTH.length]);
          else {
            const band = Math.floor((y + 80) * 0.52 + fbm2(x * 0.1 + seed, z * 0.1, 2, 61) * 1.4 + seed * 0.01);
            cc = lin(STRATA[mod(band + (hh < 0.2 ? 1 : 0), STRATA.length)]);
          }
          const dk = 0.68 + 0.32 * smoothstep(-R0 * 2.2, 1, y);
          const vk = dk * (0.88 + 0.2 * hh);
          const pts = dir === '+x' ? [[sx, lo, sz + 1], [sx, lo, sz], [sx, hi, sz], [sx, hi, sz + 1]]
            : dir === '-x' ? [[sx, lo, sz], [sx, lo, sz + 1], [sx, hi, sz + 1], [sx, hi, sz]]
            : dir === '+z' ? [[sx, lo, sz + 1], [sx + 1, lo, sz + 1], [sx + 1, hi, sz + 1], [sx, hi, sz + 1]]
            : [[sx + 1, lo, sz], [sx, lo, sz], [sx, hi, sz], [sx + 1, hi, sz]];
          const nn = dir === '+x' ? [1, 0, 0] : dir === '-x' ? [-1, 0, 0] : dir === '+z' ? [0, 0, 1] : [0, 0, -1];
          b.face(pts, nn, [cc[0] * vk, cc[1] * vk, cc[2] * vk], n ? 0.86 : 1);
        }
      }
    }
    // crystal / hanging rock accents
    if (col.tr < 0.8 && col.tr > 0.1 && rand() < 0.22) {
      const w = randRange(rand, 0.9, 1.7);
      const hh = randRange(rand, 1.2, 3.2) * (0.6 + R0 * 0.07);
      const c = lin(STRATA[Math.floor(rand() * STRATA.length)]);
      b.box(x + 0.5, bottom - hh * 0.5, z + 0.5, w, hh, w, c, { skipBottom: false });
      if (rand() < 0.5) {
        const hc = randRange(rand, 0.7, 1.5);
        const gc = lin(rand() < 0.65 ? 0x66f1e0 : 0xc39bff);
        em.box(x + 0.5 + randRange(rand, -0.3, 0.3), bottom - hh - hc * 0.4, z + 0.5 + randRange(rand, -0.3, 0.3), 0.3, hc, 0.3, [gc[0] * 1.9, gc[1] * 1.9, gc[2] * 1.9], { skipBottom: false });
      }
    }
  }
  return { matteGeo: b.build(), emissiveGeo: em.build(), cols: colMap, radiusFn: radFn };
}

/** Root position + top surface lookup for small islet geometry. */
export function isletTopAt(cols, x, z) {
  const c = cols.get(Math.floor(x) + ',' + Math.floor(z));
  return c ? c.top : 0;
}
