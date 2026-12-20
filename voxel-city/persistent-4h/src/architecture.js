// Voxel architecture kit: a compact set of art-deco / solarpunk archetypes built from merged boxes.
import * as THREE from 'three';
import { PAL, WINDOW_LIGHTS, WINDOW_COOL } from './palette.js';
import { lin } from './builder.js';
import { pick, randRange, clamp, lerp } from './noise.js';

export function shadeCol(hex, k) {
  const c = lin(hex);
  return [c[0] * k, c[1] * k, c[2] * k];
}

export function pushCtx(ctx, x = 0, y = 0, z = 0, yaw = 0, pitch = 0, roll = 0) {
  for (const b of ctx.all) b.push(x, y, z, yaw, pitch, roll);
}
export function popCtx(ctx) {
  for (const b of ctx.all) b.pop();
}
export function pushMatrixCtx(ctx, m) {
  for (const b of ctx.all) b.pushMatrix(m);
}

const DARK_GLASS = [0x21445c, 0x2b5670, 0x1b3b55, 0x3a6c82, 0x274e66];
const FACES4 = ['pz', 'nz', 'px', 'nx'];
const BEACON_RED = [3.6, 0.42, 0.28];
const BEACON_AMBER = [3.2, 1.6, 0.42];

export function windowGlow(rand, cool = 0.055) {
  const table = rand() < cool ? WINDOW_COOL : WINDOW_LIGHTS;
  const [hex, hdr] = pick(rand, table);
  const c = lin(hex);
  const k = hdr * randRange(rand, 0.7, 1.06);
  return [c[0] * k, c[1] * k, c[2] * k];
}

/**
 * Punch a grid of windows into one facade of a box centered at (cx, cz).
 * faceWidth is the wall length along that face; faceCoord is the half-extent along the facade normal.
 */
export function facadeWindows(ctx, rand, face, faceWidth, faceCoord, y0, y1, opts = {}) {
  const { glass, emissive } = ctx;
  const cx = opts.cx ?? 0, cz = opts.cz ?? 0;
  const marginX = opts.marginX ?? 0.62, marginY = opts.marginY ?? 0.5;
  const usableW = faceWidth - 2 * marginX, usableH = y1 - y0 - 2 * marginY;
  if (usableW <= 0.3 || usableH <= 0.3) return;
  const cols = opts.cols ?? Math.max(1, Math.round(usableW / (opts.colStep ?? 1.55)));
  const rows = opts.rows ?? Math.max(1, Math.floor(usableH / (opts.floorH ?? 2.3)));
  const litProb = opts.litProb ?? 0.6;
  const rowH = usableH / rows, colW = usableW / cols;
  const ww = Math.min(opts.maxWW ?? 99, colW * (opts.winWFrac ?? 0.54)) * (opts.winScale ?? 0.84);
  const wh = Math.min(opts.maxWH ?? 99, rowH * (opts.winHFrac ?? 0.6)) * (opts.winScale ?? 0.84);
  const off = opts.offset ?? 0.04;
  const dir = face === 'pz' || face === 'px' ? 1 : -1;
  const isZ = face === 'pz' || face === 'nz';
  const forceLitRows = opts.forceLitRows || null; // array of row indices
  for (let r = 0; r < rows; r++) {
    const cy = y0 + marginY + (r + 0.5) * rowH;
    for (let c = 0; c < cols; c++) {
      const u = -(cols - 1) * colW * 0.5 + c * colW;
      let lit = rand() < litProb;
      if (forceLitRows && forceLitRows.includes(r)) lit = true;
      if (opts.darkRows && opts.darkRows.includes(r)) lit = false;
      if (lit) {
        const wc = opts.colorFn ? opts.colorFn(rand) : windowGlow(rand, opts.cool ?? 0.055);
        if (isZ) emissive.facadeZ(dir, cx + u, cy, cz + faceCoord + dir * off, ww, wh, wc);
        else emissive.facadeX(dir, cz + u, cy, cx + faceCoord + dir * off, ww, wh, wc);
      } else {
        const gcol = shadeCol(pick(rand, DARK_GLASS), randRange(rand, 0.55, 1.05));
        if (isZ) glass.facadeZ(dir, cx + u, cy, cz + faceCoord + dir * (off + 0.008), ww, wh, gcol);
        else glass.facadeX(dir, cz + u, cy, cx + faceCoord + dir * (off + 0.008), ww, wh, gcol);
      }
    }
  }
}

export function facadeWindowsAll(ctx, rand, w, d, y0, y1, opts = {}) {
  // opts.pz / opts.nz / opts.px / opts.nx can override per-face options.
  for (const face of FACES4) {
    const isZ = face === 'pz' || face === 'nz';
    const fw = isZ ? w : d;
    const fh = isZ ? d * 0.5 : w * 0.5;
    const o = { ...opts, ...(opts[face] || {}) };
    facadeWindows(ctx, rand, face, fw, fh, y0, y1, o);
  }
}

export function addPilasters(ctx, cx, cz, w, d, y0, y1, color, size = 0.5) {
  const h = y1 - y0, ym = (y0 + y1) * 0.5;
  const dx = w * 0.5 - 0.05, dz = d * 0.5 - 0.05;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      ctx.matte.box(cx + sx * dx, ym, cz + sz * dz, size, h, size, color, { skipBottom: false });
    }
  }
}

export function addMidFin(ctx, cx, cz, face, width, faceCoord, y0, y1, color = null) {
  // A slim pilaster at the centre of a facade
  const h = y1 - y0, ym = (y0 + y1) * 0.5;
  if (face === 'pz' || face === 'nz') {
    const dir = face === 'pz' ? 1 : -1;
    ctx.matte.box(cx, ym, cz + dir * (faceCoord - 0.04), 0.42, h, 0.34, color, { skipBottom: false });
  } else {
    const dir = face === 'px' ? 1 : -1;
    ctx.matte.box(cx + dir * (faceCoord - 0.04), ym, cz, 0.34, h, 0.42, color, { skipBottom: false });
  }
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export function addTree(ctx, rand, x, y, z, style = 'round', s = 1) {
  const trunk = pick(rand, [0x6f4a3a, 0x644234, 0x7a5442]);
  const put = (b, bx, by, bz, sx, sy, sz, col, k = 1) => b.box(bx, by, bz, sx, sy, sz, shadeCol(col, k), { skipBottom: false });
  if (style === 'pine') {
    put(ctx.matte, x, y + 0.65 * s, z, 0.32 * s, 1.3 * s, 0.32 * s, trunk);
    const layers = [[2.0, 0.75, 0x2f6959, 0], [1.55, 0.7, 0x3a7762, 0.62], [1.1, 0.65, 0x47866b, 1.18], [0.62, 0.6, 0x559477, 1.68]];
    for (let i = 0; i < layers.length; i++) {
      const [lw, lh, col, ly] = layers[i];
      put(ctx.matte, x + randRange(rand, -0.06, 0.06) * s, y + (1.25 + ly) * s, z + randRange(rand, -0.06, 0.06) * s, lw * s, lh * s, lw * s, col, randRange(rand, 0.92, 1.08));
    }
    return;
  }
  if (style === 'cypress') {
    put(ctx.matte, x, y + 0.45 * s, z, 0.26 * s, 0.9 * s, 0.26 * s, trunk);
    put(ctx.matte, x, y + 1.9 * s, z, 0.95 * s, 2.2 * s, 0.95 * s, 0x336b55, randRange(rand, 0.92, 1.06));
    put(ctx.matte, x, y + 3.4 * s, z, 0.7 * s, 1.1 * s, 0.7 * s, 0x3e7a5f, 1.03);
    put(ctx.matte, x, y + 4.2 * s, z, 0.42 * s, 0.65 * s, 0.42 * s, 0x4a8868, 1.05);
    return;
  }
  const palettes = {
    round: [0x3f7c5b, 0x4e9164, 0x62a66c, 0x36705a, 0x57996a],
    blossom: [0xe7a2b1, 0xd98b9f, 0xf0bdc6, 0xc97a96, 0xf4ccd0],
    rose: [0xd6707d, 0xc45a71, 0xe48e91, 0xb84f69],
    gold: [0xe6b257, 0xd59a45, 0xf1c56e, 0xc7863f],
    autumn: [0xd98a4e, 0xc76d45, 0xe5a85a, 0xb85c42],
  };
  const pal = palettes[style] || palettes.round;
  const th = 1.35 * s;
  put(ctx.matte, x, y + th * 0.5, z, 0.32 * s, th, 0.32 * s, trunk);
  const baseY = y + 1.25 * s;
  // main canopy and 3-4 satellites
  const pm = pick(rand, pal);
  put(ctx.matte, x, baseY + 0.9 * s, z, 1.9 * s, 1.55 * s, 1.9 * s, pm, randRange(rand, 0.92, 1.08));
  const sat = 4;
  for (let i = 0; i < sat; i++) {
    const a = (i / sat) * Math.PI * 2 + rand() * 1.5;
    const dist = randRange(rand, 0.55, 0.9) * s;
    const sz = randRange(rand, 0.9, 1.25) * s;
    const c = pick(rand, pal);
    put(ctx.matte, x + Math.cos(a) * dist, baseY + randRange(rand, 0.5, 1.25) * s, z + Math.sin(a) * dist, sz, sz * 0.85, sz, c, randRange(rand, 0.9, 1.1));
  }
  put(ctx.matte, x + randRange(rand, -0.25, 0.25) * s, baseY + 1.75 * s, z + randRange(rand, -0.25, 0.25) * s, 1.2 * s, 1.0 * s, 1.2 * s, pick(rand, pal), 1.06);
}

export function addAntenna(ctx, rand, x, y, z, h, col = PAL.railSteel, beacon = true) {
  ctx.metal.box(x, y + h * 0.5, z, 0.13, h, 0.13, col, { skipBottom: false });
  for (let i = 0; i < 3; i++) {
    ctx.metal.box(x, y + h * (0.42 + i * 0.17), z, 0.58 - i * 0.13, 0.08, 0.1, col, { skipBottom: false });
  }
  if (beacon) ctx.emissive.box(x, y + h + 0.08, z, 0.25, 0.25, 0.25, rand() < 0.62 ? BEACON_RED : BEACON_AMBER);
}

export function addPyramidRoof(ctx, rand, x, y, z, w, d, color, accent, opts = {}) {
  const steps = opts.steps ?? 5;
  const stepH = opts.stepH ?? 0.6;
  const shrink = opts.shrink ?? 0.23;
  let yy = y;
  for (let i = 0; i < steps; i++) {
    const k = Math.max(0.06, 1 - shrink * i);
    const col = shadeCol(color, (i % 2 === 0 ? 1.04 : 0.9) * (opts.shade ?? 1));
    ctx.matte.box(x, yy + stepH * 0.5, z, Math.max(0.4, w * k), stepH, Math.max(0.4, d * k), col, { skipBottom: false });
    yy += stepH;
  }
  const fin = opts.finial ?? 1.9;
  ctx.metal.box(x, yy + 0.18, z, 0.56, 0.36, 0.56, accent, { skipBottom: false });
  ctx.metal.box(x, yy + 0.36 + fin * 0.5, z, 0.14, fin, 0.14, accent, { skipBottom: false });
  if (opts.beacon !== false) {
    ctx.emissive.box(x, yy + 0.36 + fin + 0.14, z, 0.24, 0.24, 0.24, rand() < 0.6 ? BEACON_RED : BEACON_AMBER);
  }
  return yy + 0.36 + fin + 0.3;
}

export function addWaterTank(ctx, rand, x, y, z, wood = 0x8f6b55, roof = PAL.slate) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    ctx.metal.box(x + sx * 0.4, y + 0.38, z + sz * 0.4, 0.12, 0.76, 0.12, PAL.railSteel, { skipBottom: false });
  }
  ctx.matte.box(x, y + 1.28, z, 1.3, 1.2, 1.3, shadeCol(wood, randRange(rand, 0.9, 1.08)), { skipBottom: false });
  ctx.metal.box(x, y + 1.28, z, 1.36, 0.12, 1.36, PAL.brass, { skipBottom: false });
  ctx.matte.box(x, y + 1.98, z, 1.0, 0.24, 1.0, roof, { skipBottom: false });
  ctx.matte.box(x, y + 2.18, z, 0.5, 0.2, 0.5, shadeCol(roof, 0.9), { skipBottom: false });
}

export function addRoofGarden(ctx, rand, x, y, z, w, d, opts = {}) {
  const gw = Math.max(1.6, w - 0.7), gd = Math.max(1.6, d - 0.7);
  ctx.matte.box(x, y + 0.11, z, gw, 0.22, gd, 0x5a9162, { skipBottom: false });
  // hedges
  for (let i = 0; i < 3; i++) {
    const hx = x + randRange(rand, -gw * 0.32, gw * 0.32);
    const hz = z + (i % 2 === 0 ? -gd * 0.34 : gd * 0.34);
    ctx.matte.box(hx, y + 0.42, hz, randRange(rand, 0.6, 1.15), 0.42, 0.5, shadeCol(pick(rand, [0x4e8b61, 0x3e7957, 0x62a06b]), randRange(rand, 0.9, 1.08)), { skipBottom: false });
  }
  // small tree
  const style = opts.treeStyle ?? pick(rand, ['round', 'round', 'blossom', 'cypress']);
  if (style === 'cypress') addTree(ctx, rand, x + gw * 0.24, y + 0.1, z - gd * 0.2, 'cypress', 0.62);
  else addTree(ctx, rand, x - gw * 0.17, y + 0.1, z + gd * 0.12, style, 0.72);
  // pergola with warm lantern
  const px = x + gw * 0.22, pz = z + gd * 0.22;
  ctx.metal.box(px, y + 0.95, pz, 0.1, 1.9, 0.1, PAL.railSteel, { skipBottom: false });
  ctx.metal.box(px - 0.55, y + 1.92, pz, 1.3, 0.1, 0.1, PAL.railSteel, { skipBottom: false });
  ctx.emissive.box(px - 0.42, y + 1.72, pz, 0.22, 0.28, 0.22, [2.1, 1.42, 0.64]);
}

export function addRoofClutter(ctx, rand, x, y, z, w, d, theme) {
  const n = 1 + Math.floor(rand() * 2.2);
  const used = [];
  for (let i = 0; i < n; i++) {
    const px = x + randRange(rand, -1, 1) * Math.max(0.1, w * 0.24);
    const pz = z + randRange(rand, -1, 1) * Math.max(0.1, d * 0.24);
    if (used.some(([ux, uz]) => Math.hypot(ux - px, uz - pz) < 1.4)) continue;
    used.push([px, pz]);
    const kind = rand();
    if (kind < 0.36) {
      addWaterTank(ctx, rand, px, y, pz, 0x8f6b55, theme.roof);
    } else if (kind < 0.64) {
      // AC / vent box
      ctx.matte.box(px, y + 0.35, pz, 0.9, 0.7, 0.75, theme.wall2, { skipBottom: false });
      ctx.metal.box(px, y + 0.74, pz, 0.98, 0.1, 0.82, PAL.railSteel, { skipBottom: false });
      ctx.metal.box(px, y + 0.2, pz + 0.39, 0.55, 0.36, 0.05, PAL.ink);
    } else {
      // skylight
      ctx.matte.box(px, y + 0.2, pz, 1.2, 0.4, 1.0, theme.wall2, { skipBottom: false });
      ctx.emissive.facadeY(1, px, pz, y + 0.42, 0.82, 0.62, rand() < 0.5 ? [1.7, 1.2, 0.6] : [1.0, 1.5, 1.6]);
    }
  }
}

// ---------------------------------------------------------------------------
// Podium / shopfront base
// ---------------------------------------------------------------------------

export function addPodium(ctx, rand, theme, w, d, h, opts = {}) {
  const { matte, metal, glass, emissive } = ctx;
  // foundation (covers sloped sites)
  matte.box(0, -1.8, 0, w + 0.08, 3.6, d + 0.08, shadeCol(theme.base, 0.6), { skipBottom: false });
  // base walls
  matte.box(0, h * 0.5, 0, w, h, d, theme.base, { skipBottom: false });
  matte.box(0, 0.28, 0, w + 0.2, 0.56, d + 0.2, shadeCol(theme.base, 0.84), { skipBottom: false });
  matte.box(0, h - 0.28, 0, w + 0.14, 0.24, d + 0.14, shadeCol(theme.base, 0.86), { skipBottom: false });

  if (opts.storefronts !== false) {
    for (const face of FACES4) {
      const isZ = face === 'pz' || face === 'nz';
      const dir = face === 'pz' || face === 'px' ? 1 : -1;
      const fw = isZ ? w : d;
      const fc = (isZ ? d : w) * 0.5;
      const usable = fw - 1.2;
      const cols = Math.max(1, Math.round(usable / 2.15));
      const colW = usable / cols;
      const pw = Math.min(1.35, colW * 0.62);
      for (let c = 0; c < cols; c++) {
        const u = -(cols - 1) * colW * 0.5 + c * colW;
        // leave the central bay of the front face for the main door
        if (face === 'pz' && c === Math.floor(cols / 2)) continue;
        if (rand() < 0.78) {
          const wc = windowGlow(rand, 0.13);
          const k = 0.98 + rand() * 0.24;
          const col = [wc[0] * k, wc[1] * k, wc[2] * k];
          if (isZ) emissive.facadeZ(dir, u, 1.4, fc + dir * 0.045, pw, 1.35, col);
          else emissive.facadeX(dir, u, 1.4, fc + dir * 0.045, pw, 1.35, col);
        } else {
          const col = shadeCol(pick(rand, DARK_GLASS), 0.75);
          if (isZ) glass.facadeZ(dir, u, 1.4, fc + dir * 0.045, pw, 1.35, col);
          else glass.facadeX(dir, u, 1.4, fc + dir * 0.045, pw, 1.35, col);
        }
        // mullion
        if (isZ) matte.box(u, 1.4, dir * (fc + 0.06), 0.1, 1.4, 0.08, shadeCol(theme.trim, 0.85));
        else matte.box(dir * (fc + 0.06), 1.4, u, 0.08, 1.4, 0.1, shadeCol(theme.trim, 0.85));
      }
      // awning on the non-entrance faces
      if (face !== 'pz') {
        if (isZ) {
          matte.box(0, 2.44, dir * (fc + 0.34), fw * 0.72, 0.14, 0.68, theme.awning, { skipBottom: false });
          metal.box(0, 2.54, dir * (fc + 0.67), fw * 0.72, 0.06, 0.07, theme.accent);
        } else {
          matte.box(dir * (fc + 0.34), 2.44, 0, 0.68, 0.14, fw * 0.72, theme.awning, { skipBottom: false });
          metal.box(dir * (fc + 0.67), 2.54, 0, 0.07, 0.06, fw * 0.72, theme.accent);
        }
      }
    }
  }

  // grand doorway + canopy on +Z
  const doorW = Math.min(1.45, Math.max(1.0, w * 0.2));
  const dz = d * 0.5 + 0.05;
  emissive.facadeZ(1, 0, 1.25, dz, doorW, 2.2, [1.65, 1.1, 0.5]);
  // door frame
  metal.box(-doorW * 0.5 - 0.08, 1.25, dz + 0.04, 0.13, 2.45, 0.13, theme.accent, { skipBottom: false });
  metal.box(doorW * 0.5 + 0.08, 1.25, dz + 0.04, 0.13, 2.45, 0.13, theme.accent, { skipBottom: false });
  metal.box(0, 2.42, dz + 0.04, doorW + 0.3, 0.14, 0.15, theme.accent, { skipBottom: false });
  // canopy
  matte.box(0, 2.82, d * 0.5 + 0.52, doorW + 1.5, 0.22, 1.02, theme.trim, { skipBottom: false });
  metal.box(0, 2.95, d * 0.5 + 0.98, doorW + 1.6, 0.1, 0.1, theme.accent);
  metal.box(-(doorW * 0.5 + 0.6), 1.45, d * 0.5 + 0.9, 0.13, 2.75, 0.13, PAL.railSteel, { skipBottom: false });
  metal.box(doorW * 0.5 + 0.6, 1.45, d * 0.5 + 0.9, 0.13, 2.75, 0.13, PAL.railSteel, { skipBottom: false });
  // step
  matte.box(0, 0.1, d * 0.5 + 0.35, doorW + 1.1, 0.2, 0.8, 0xd4bf9c, { skipBottom: false });

  // cornice
  matte.box(0, h + 0.12, 0, w + 0.56, 0.3, d + 0.56, theme.trim, { skipBottom: false });
  metal.box(0, h + 0.31, 0, w + 0.64, 0.09, d + 0.64, theme.accent, { skipBottom: false });
  return h + 0.36;
}

// ---------------------------------------------------------------------------
// 1. Classic tiered tower (art-deco setback silhouette)
// ---------------------------------------------------------------------------

export function towerClassic(ctx, rand, theme, o = {}) {
  const { matte, metal, glass, emissive } = ctx;
  const w = o.w ?? 6.4, d = o.d ?? 6.4, h = o.h ?? 30;
  const litProb = o.litProb ?? randRange(rand, 0.4, 0.6);
  pushCtx(ctx, o.x || 0, o.y0 || 0, o.z || 0, o.yaw || 0);

  const podiumH = 3.1 + (rand() < 0.4 ? 0.25 : 0);
  const baseTop = addPodium(ctx, rand, theme, w + 0.25, d + 0.25, podiumH);
  const top = h;
  const usable = top - baseTop;
  const h1 = baseTop + usable * randRange(rand, 0.56, 0.64);
  const h2 = baseTop + usable * randRange(rand, 0.82, 0.88);

  // --- Tier 1 ---
  const w1 = w, d1 = d;
  matte.box(0, (baseTop + h1) * 0.5, 0, w1, h1 - baseTop, d1, theme.wall, { skipBottom: false });
  facadeWindowsAll(ctx, rand, w1, d1, baseTop + 0.05, h1 - 0.15, {
    floorH: 2.4, marginX: 0.88, marginY: 0.6, winWFrac: 0.62, winHFrac: 0.7, litProb,
    px: { marginX: 0.8 }, nx: { marginX: 0.8 },
  });
  addPilasters(ctx, 0, 0, w1, d1, baseTop, h1, theme.wall2, 0.58);
  if (w1 >= 6.2) {
    for (const face of ['pz', 'nz']) addMidFin(ctx, 0, 0, face, w1, d1 * 0.5, baseTop, h1, shadeCol(theme.wall2, 0.96));
    for (const face of ['px', 'nx']) addMidFin(ctx, 0, 0, face, d1, w1 * 0.5, baseTop, h1, shadeCol(theme.wall2, 0.96));
  }
  // a couple of slim belt courses
  for (let i = 0; i < 2; i++) {
    const by = baseTop + (h1 - baseTop) * (0.34 + i * 0.33);
    matte.box(0, by, 0, w1 + 0.24, 0.2, d1 + 0.24, shadeCol(theme.wall2, 0.95), { skipBottom: false });
  }
  // light sconces at the front corners of tier 1
  for (const sx of [-1, 1]) {
    emissive.facadeZ(1, sx * (w1 * 0.5 - 0.55), baseTop + 1.2, d1 * 0.5 + 0.43, 0.22, 0.4, [2.1, 1.35, 0.55]);
  }

  // cornice 1
  matte.box(0, h1 + 0.12, 0, w1 + 0.8, 0.34, d1 + 0.8, theme.trim, { skipBottom: false });
  metal.box(0, h1 + 0.32, 0, w1 + 0.88, 0.09, d1 + 0.88, theme.accent, { skipBottom: false });

  // --- Tier 2 ---
  const w2 = Math.max(2.8, w1 - 1.6), d2 = Math.max(2.8, d1 - 1.6);
  const y2a = h1 + 0.37;
  matte.box(0, (y2a + h2) * 0.5, 0, w2, h2 - y2a, d2, theme.wall2, { skipBottom: false });
  facadeWindowsAll(ctx, rand, w2, d2, y2a + 0.05, h2 - 0.1, {
    floorH: 2.25, marginX: 0.66, marginY: 0.45, winWFrac: 0.62, winHFrac: 0.68, litProb: clamp(litProb + 0.06, 0, 0.92),
  });
  addPilasters(ctx, 0, 0, w2, d2, y2a, h2, theme.wall, 0.44);
  matte.box(0, (y2a + h2) * 0.5, 0, w2 + 0.2, 0.18, d2 + 0.2, shadeCol(theme.wall, 0.95), { skipBottom: false });
  // cornice 2
  matte.box(0, h2 + 0.11, 0, w2 + 0.66, 0.3, d2 + 0.66, theme.trim, { skipBottom: false });
  metal.box(0, h2 + 0.28, 0, w2 + 0.74, 0.08, d2 + 0.74, theme.accent, { skipBottom: false });

  // --- Tier 3 / crown ---
  const w3 = Math.max(2.2, w2 - 1.2), d3 = Math.max(2.2, d2 - 1.2);
  const y3a = h2 + 0.32;
  const crownH = Math.max(1.7, top - y3a);
  matte.box(0, (y3a + top) * 0.5, 0, w3, crownH, d3, theme.wall, { skipBottom: false });
  facadeWindowsAll(ctx, rand, w3, d3, y3a + 0.05, top - 0.05, {
    rows: 1, cols: w3 > 2.8 ? 2 : 1, marginX: 0.45, marginY: 0.36, winWFrac: 0.56, winHFrac: 0.72, litProb: clamp(litProb + 0.14, 0, 0.95), maxWH: 1.5,
  });
  addPilasters(ctx, 0, 0, w3, d3, y3a, top, theme.trim, 0.34);
  matte.box(0, top + 0.1, 0, w3 + 0.58, 0.28, d3 + 0.58, theme.trim, { skipBottom: false });
  metal.box(0, top + 0.26, 0, w3 + 0.64, 0.07, d3 + 0.64, theme.accent, { skipBottom: false });
  const roofY = top + 0.3;

  const roofStyle = o.roofStyle ?? pick(rand, ['spire', 'spire', 'ziggurat', 'dome', 'turrets', 'garden']);
  if (roofStyle === 'spire') {
    const tip = addPyramidRoof(ctx, rand, 0, roofY, 0, w3 + 0.35, d3 + 0.35, theme.roof, theme.accent, { steps: 5, stepH: 0.58 + (o.tallSpire ? 0.12 : 0), finial: o.tallSpire ? 3.2 : 1.9 });
    if (o.tallSpire) addAntenna(ctx, rand, 0, tip - 0.15, 0, 2.6, PAL.railSteel, true);
  } else if (roofStyle === 'ziggurat') {
    // stepped flat top with penthouse and antenna
    let yy = roofY;
    let tw = w3 + 0.1, td = d3 + 0.1;
    for (let i = 0; i < 2; i++) {
      tw -= 1.15; td -= 1.15;
      if (tw < 1.7 || td < 1.7) break;
      matte.box(0, yy + 0.35, 0, tw, 0.7, td, shadeCol(theme.wall2, 0.95 - i * 0.05), { skipBottom: false });
      matte.box(0, yy + 0.72, 0, tw + 0.3, 0.16, td + 0.3, theme.trim, { skipBottom: false });
      yy += 0.8;
    }
    const pw = Math.min(1.8, Math.max(1.2, tw - 0.6));
    matte.box(0, yy + 0.65, 0, pw, 1.3, pw * 0.8, theme.wall, { skipBottom: false });
    for (const sx of [-1, 1]) emissive.facadeZ(1, sx * pw * 0.24, yy + 0.68, pw * 0.4 + 0.02, 0.36, 0.55, windowGlow(rand));
    matte.box(0, yy + 1.34, 0, pw + 0.4, 0.16, pw * 0.8 + 0.4, theme.trim, { skipBottom: false });
    addAntenna(ctx, rand, 0.2, yy + 1.4, 0, randRange(rand, 3.4, 5.2), PAL.railSteel, true);
    addRoofGarden(ctx, rand, -w3 * 0.2, roofY, d3 * 0.18, Math.max(1.8, w3 * 0.46), Math.max(1.6, d3 * 0.42));
  } else if (roofStyle === 'dome') {
    const sizes = [0.92, 0.8, 0.64, 0.46, 0.26];
    let yy = roofY;
    for (let i = 0; i < sizes.length; i++) {
      const sw = w3 * sizes[i], sd = d3 * sizes[i];
      matte.box(0, yy + 0.32, 0, sw, 0.64, sd, shadeCol(theme.roof, i % 2 === 0 ? 1.04 : 0.9), { skipBottom: false });
      yy += 0.64;
    }
    metal.box(0, yy + 0.22, 0, 0.5, 0.44, 0.5, theme.accent, { skipBottom: false });
    metal.box(0, yy + 0.44 + 1.05, 0, 0.14, 2.1, 0.14, theme.accent, { skipBottom: false });
    emissive.box(0, yy + 0.44 + 2.2, 0, 0.24, 0.24, 0.24, BEACON_AMBER);
  } else if (roofStyle === 'turrets') {
    const dx = w3 * 0.5 - 0.15, dz = d3 * 0.5 - 0.15;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const tx = sx * dx, tz = sz * dz;
      matte.box(tx, roofY + 0.85, tz, 1.25, 1.7, 1.25, theme.wall2, { skipBottom: false });
      metal.box(tx, roofY + 1.74, tz, 1.45, 0.14, 1.45, theme.accent, { skipBottom: false });
      matte.box(tx, roofY + 2.08, tz, 0.86, 0.55, 0.86, theme.roof, { skipBottom: false });
      matte.box(tx, roofY + 2.55, tz, 0.42, 0.42, 0.42, shadeCol(theme.roof, 0.9), { skipBottom: false });
      metal.box(tx, roofY + 3.05, tz, 0.1, 0.6, 0.1, theme.accent, { skipBottom: false });
    }
    matte.box(0, roofY + 0.45, 0, w3 * 0.52, 0.9, d3 * 0.52, theme.wall, { skipBottom: false });
    matte.box(0, roofY + 0.95, 0, w3 * 0.52 + 0.35, 0.18, d3 * 0.52 + 0.35, theme.trim, { skipBottom: false });
    addAntenna(ctx, rand, 0, roofY + 1.0, 0, randRange(rand, 3.5, 5.5), PAL.railSteel, true);
  } else {
    // roof garden + pavilion
    addRoofGarden(ctx, rand, 0, roofY, 0, w3, d3, { treeStyle: pick(rand, ['blossom', 'round', 'gold']) });
    const px = -w3 * 0.26, pz = -d3 * 0.24;
    matte.box(px, roofY + 0.75, pz, 1.15, 1.5, 1.15, theme.wall2, { skipBottom: false });
    matte.box(px, roofY + 1.56, pz, 1.5, 0.16, 1.5, theme.trim, { skipBottom: false });
    emissive.facadeZ(1, px, roofY + 0.82, pz + 0.6, 0.5, 0.65, windowGlow(rand));
    addAntenna(ctx, rand, w3 * 0.28, roofY, -d3 * 0.28, 3.6, PAL.railSteel, true);
  }
  popCtx(ctx);
}

// ---------------------------------------------------------------------------
// 2. Glass curtain-wall skyscraper
// ---------------------------------------------------------------------------

export function towerGlass(ctx, rand, theme, o = {}) {
  const { matte, metal, glass, emissive } = ctx;
  const w = o.w ?? 6.8, d = o.d ?? 6.8, h = o.h ?? 38;
  const g = o.glass || { main: 0x2a6a86, light: 0x4b99af, deep: 0x1e4a66, frame: PAL.brass };
  const litProb = o.litProb ?? randRange(rand, 0.22, 0.34);
  pushCtx(ctx, o.x || 0, o.y0 || 0, o.z || 0, o.yaw || 0);
  const podiumH = 4.2 + rand() * 0.8;
  const baseTop = addPodium(ctx, rand, theme, w + 0.6, d + 0.6, podiumH);
  const top = h;
  const h1 = baseTop + (top - baseTop) * randRange(rand, 0.68, 0.74);
  const h2 = baseTop + (top - baseTop) * 0.9;

  const buildGlassTier = (y0, y1, tw, td, opts = {}) => {
    const th = y1 - y0, ym = (y0 + y1) * 0.5;
    glass.box(0, ym, 0, tw, th, td, g.main, { skipBottom: false });
    // brighter central glass strip (slightly proud of the main panes)
    glass.box(0, ym, 0, tw * 0.42, th - 0.15, td + 0.06, g.light, { skipBottom: false });
    glass.box(0, ym, 0, tw + 0.06, th - 0.15, td * 0.42, g.light, { skipBottom: false });
    // corner piers
    const dx = tw * 0.5 - 0.02, dz = td * 0.5 - 0.02;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      matte.box(sx * dx, ym, sz * dz, 0.46, th, 0.46, theme.wall2, { skipBottom: false });
    }
    // spandrel bands and lit office cells
    const floorH = opts.floorH ?? 2.5;
    const usable = th - 0.9;
    const rows = Math.max(1, Math.floor(usable / floorH));
    const startY = y0 + (th - rows * floorH) * 0.5;
    const litRow = Math.floor(rand() * rows);
    for (let r = 0; r < rows; r++) {
      const by = startY + (r + 1) * floorH - 0.15;
      if (r < rows - 1) {
        const isGold = (r + (opts.bandShift || 0)) % 3 === 1;
        if (isGold) metal.box(0, by, 0, tw + 0.26, 0.18, td + 0.26, g.frame, { skipBottom: false });
        else matte.box(0, by, 0, tw + 0.2, 0.2, td + 0.2, theme.trim, { skipBottom: false });
      }
      const wy = by - floorH * 0.52;
      for (const face of FACES4) {
        const isZ = face === 'pz' || face === 'nz';
        const dir = face === 'pz' || face === 'px' ? 1 : -1;
        const fw = (isZ ? tw : td) - 0.9;
        const cols = Math.max(2, Math.round(fw / 1.65));
        const cw = fw / cols;
        for (let c = 0; c < cols; c++) {
          const u = -(cols - 1) * cw * 0.5 + c * cw;
          const force = r === litRow && !opts.noFeatureRow;
          if (!force && rand() > litProb) continue;
          const wc = windowGlow(rand, 0.1);
          const k = force ? 1.12 : randRange(rand, 0.8, 1.05);
          const col = [wc[0] * k, wc[1] * k, wc[2] * k];
          const ww = cw * (force ? 0.74 : 0.68), wh = floorH * 0.48;
          const px = face === 'pz' ? (isZ ? u : u) : u;
          if (isZ) emissive.facadeZ(dir, u, wy, dir * (td * 0.5 + 0.065), ww, wh, col);
          else emissive.facadeX(dir, u, wy, dir * (tw * 0.5 + 0.065), ww, wh, col);
        }
      }
    }
    // vertical brass fins on the corners of the lighter strips
    metal.box(0, ym, td * 0.5 + 0.06, 0.12, th - 0.2, 0.08, g.frame, { skipBottom: false });
    metal.box(0, ym, -td * 0.5 - 0.06, 0.12, th - 0.2, 0.08, g.frame, { skipBottom: false });
  };

  const w1 = w, d1 = d;
  buildGlassTier(baseTop, h1, w1, d1, { bandShift: 0, floorH: 2.55 });
  // podium-to-shaft belt
  matte.box(0, baseTop + 0.1, 0, w1 + 0.4, 0.34, d1 + 0.4, theme.trim, { skipBottom: false });

  // first setback
  matte.box(0, h1 + 0.12, 0, w1 + 0.85, 0.36, d1 + 0.85, theme.trim, { skipBottom: false });
  metal.box(0, h1 + 0.33, 0, w1 + 0.95, 0.1, d1 + 0.95, g.frame, { skipBottom: false });
  // little corner planters on the terrace
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    matte.box(sx * (w1 * 0.5 + 0.12), h1 + 0.68, sz * (d1 * 0.5 + 0.12), 0.62, 0.62, 0.62, 0x4f8d62, { skipBottom: false });
  }

  const w2 = Math.max(2.8, w1 - 1.7), d2 = Math.max(2.8, d1 - 1.7);
  const y2a = h1 + 0.38;
  buildGlassTier(y2a, h2, w2, d2, { bandShift: 1, floorH: 2.45, noFeatureRow: false });
  matte.box(0, h2 + 0.11, 0, w2 + 0.72, 0.34, d2 + 0.72, theme.trim, { skipBottom: false });
  metal.box(0, h2 + 0.31, 0, w2 + 0.8, 0.09, d2 + 0.8, g.frame, { skipBottom: false });

  // crown lantern + spire
  const w3 = Math.max(2.2, w2 - 1.2), d3 = Math.max(2.2, d2 - 1.2);
  const y3 = h2 + 0.36;
  const crownH = Math.max(1.8, top - y3);
  glass.box(0, y3 + crownH * 0.5, 0, w3, crownH, d3, g.light, { skipBottom: false });
  matte.box(0, y3 + crownH * 0.5, 0, w3 * 0.4, crownH - 0.1, d3 + 0.06, g.main, { skipBottom: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    metal.box(sx * (w3 * 0.5 - 0.04), y3 + crownH * 0.5, sz * (d3 * 0.5 - 0.04), 0.34, crownH + 0.1, 0.34, g.frame, { skipBottom: false });
  }
  for (const face of FACES4) {
    const isZ = face === 'pz' || face === 'nz';
    const dir = face === 'pz' || face === 'px' ? 1 : -1;
    const fw = isZ ? w3 : d3;
    if (isZ) emissive.facadeZ(dir, 0, y3 + crownH * 0.5, dir * (d3 * 0.5 + 0.07), fw * 0.55, crownH * 0.58, [1.85, 1.26, 0.56]);
    else emissive.facadeX(dir, 0, y3 + crownH * 0.5, dir * (w3 * 0.5 + 0.07), fw * 0.55, crownH * 0.58, [1.85, 1.26, 0.56]);
  }
  matte.box(0, top + 0.11, 0, w3 + 0.62, 0.28, d3 + 0.62, theme.trim, { skipBottom: false });
  metal.box(0, top + 0.27, 0, w3 + 0.68, 0.08, d3 + 0.68, g.frame, { skipBottom: false });
  const roofStyle = o.roofStyle ?? pick(rand, ['spire', 'spire', 'needle']);
  if (roofStyle === 'spire') {
    addPyramidRoof(ctx, rand, 0, top + 0.3, 0, w3 + 0.3, d3 + 0.3, theme.roof, g.frame, { steps: 5, stepH: 0.56, finial: 2.6 });
  } else {
    // open crown + tall needle
    const pw = w3 * 0.62;
    matte.box(0, top + 0.75, 0, pw, 0.9, pw, theme.wall2, { skipBottom: false });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      metal.box(sx * pw * 0.42, top + 1.6, sz * pw * 0.42, 0.18, 2.0, 0.18, g.frame, { skipBottom: false });
    }
    metal.box(0, top + 2.6, 0, pw + 0.25, 0.18, pw + 0.25, g.frame, { skipBottom: false });
    addAntenna(ctx, rand, 0, top + 2.68, 0, randRange(rand, 5.5, 7.5), g.frame, true);
  }
  popCtx(ctx);
}

// ---------------------------------------------------------------------------
// 3. Tiered pagoda tower
// ---------------------------------------------------------------------------

export function towerPagoda(ctx, rand, theme, o = {}) {
  const { matte, metal, glass, emissive } = ctx;
  const w = o.w ?? 6.6, d = o.d ?? 6.6, h = o.h ?? 30;
  const tiers = o.tiers ?? 6;
  const roofCol = o.roofCol ?? theme.roof;
  pushCtx(ctx, o.x || 0, o.y0 || 0, o.z || 0, o.yaw || 0);
  let y = addPodium(ctx, rand, theme, w + 0.9, d + 0.9, 2.9);
  const eaveH = 0.5;
  const bodyTotal = h - y - (tiers - 1) * eaveH - 1.9;
  const tierH = bodyTotal / tiers;
  const litProb = o.litProb ?? 0.5;

  for (let i = 0; i < tiers; i++) {
    const k = 1 - 0.1 * i;
    const tw = w * k, td = d * k;
    const wallCol = i % 2 === 0 ? theme.wall : theme.wall2;
    matte.box(0, y + tierH * 0.5, 0, tw, tierH, td, wallCol, { skipBottom: false });
    // corner posts
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      matte.box(sx * (tw * 0.5 - 0.04), y + tierH * 0.5, sz * (td * 0.5 - 0.04), 0.38, tierH, 0.38, theme.trim, { skipBottom: false });
    }
    // windows: 1 or 2 floors per tier
    const rows = tierH > 4.4 ? 2 : 1;
    facadeWindowsAll(ctx, rand, tw, td, y + 0.05, y + tierH - 0.08, {
      rows, cols: tw > 4.6 ? 2 : 1, marginX: 0.72, marginY: 0.32, winWFrac: 0.52, winHFrac: 0.62, litProb, maxWW: 0.95, maxWH: 1.7,
      px: { marginX: 0.72 }, nx: { marginX: 0.72 },
    });
    // little balcony rail band
    metal.box(0, y + 0.22, 0, tw + 0.3, 0.16, td + 0.3, theme.accent, { skipBottom: false });
    // eave
    const ey = y + tierH;
    matte.box(0, ey + 0.05, 0, tw + 1.7, 0.26, td + 1.7, shadeCol(roofCol, 0.84), { skipBottom: false });
    matte.box(0, ey + 0.28, 0, tw + 1.35, 0.24, td + 1.35, roofCol, { skipBottom: false });
    matte.box(0, ey + 0.48, 0, tw + 0.85, 0.2, td + 0.85, shadeCol(roofCol, 1.08), { skipBottom: false });
    // upturned golden corner finials
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      metal.box(sx * (tw * 0.5 + 0.78), ey + 0.36, sz * (td * 0.5 + 0.78), 0.4, 0.32, 0.4, theme.accent, { skipBottom: false });
      matte.box(sx * (tw * 0.5 + 0.78), ey + 0.62, sz * (td * 0.5 + 0.78), 0.26, 0.24, 0.26, shadeCol(roofCol, 1.12), { skipBottom: false });
    }
    y = ey + eaveH;
  }
  // top lantern
  const tw = w * (1 - 0.1 * (tiers - 1)) * 0.74;
  matte.box(0, y + 0.85, 0, tw, 1.7, tw, theme.wall, { skipBottom: false });
  for (const face of FACES4) {
    const isZ = face === 'pz' || face === 'nz';
    const dir = face === 'pz' || face === 'px' ? 1 : -1;
    if (isZ) emissive.facadeZ(dir, 0, y + 0.9, dir * (tw * 0.5 + 0.05), tw * 0.56, 1.05, [2.3, 1.55, 0.68]);
    else emissive.facadeX(dir, 0, y + 0.9, dir * (tw * 0.5 + 0.05), tw * 0.56, 1.05, [2.3, 1.55, 0.68]);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) metal.box(sx * tw * 0.5, y + 0.9, sz * tw * 0.5, 0.22, 1.8, 0.22, theme.accent, { skipBottom: false });
  matte.box(0, y + 1.78, 0, tw + 0.9, 0.24, tw + 0.9, shadeCol(roofCol, 0.86), { skipBottom: false });
  matte.box(0, y + 1.98, 0, tw + 0.6, 0.22, tw + 0.6, roofCol, { skipBottom: false });
  addPyramidRoof(ctx, rand, 0, y + 2.12, 0, tw + 0.5, tw + 0.5, roofCol, theme.accent, { steps: 5, stepH: 0.52, shrink: 0.22, finial: o.finial ?? 3.4 });
  popCtx(ctx);
}

// ---------------------------------------------------------------------------
// 4. Observatory with copper dome and telescope
// ---------------------------------------------------------------------------

export function observatory(ctx, rand, theme, o = {}) {
  const { matte, metal, glass, emissive } = ctx;
  const w = o.w ?? 8.2, d = o.d ?? 8.2, h = o.h ?? 21;
  const roofCol = o.roofCol ?? 0x3b9389;
  pushCtx(ctx, o.x || 0, o.y0 || 0, o.z || 0, o.yaw || 0);
  const baseTop = addPodium(ctx, rand, theme, w, d, 4.7);
  // corner pilasters on podium
  addPilasters(ctx, 0, 0, w, d, 0.4, 4.5, shadeCol(theme.wall2, 0.95), 0.5);

  // drum (two overlapping squares rotated 45° give a chunky octagon)
  const drumH = 4.4;
  const drumW = w * 0.82;
  const dy = baseTop + drumH * 0.5;
  matte.box(0, dy, 0, drumW, drumH, drumW, theme.wall, { skipBottom: false });
  matte.push(0, dy, 0, Math.PI / 4);
  matte.box(0, 0, 0, drumW * 0.84, drumH, drumW * 0.84, theme.wall, { skipBottom: false });
  matte.pop();
  // drum windows & columns
  for (const face of FACES4) {
    facadeWindows(ctx, rand, face, drumW - 0.6, drumW * 0.5, baseTop + 0.4, baseTop + drumH - 0.35, {
      cols: 1, rows: 1, marginX: 0.6, marginY: 0.55, winWFrac: 0.52, winHFrac: 0.64, litProb: 0.9, maxWH: 1.9, offset: 0.05,
      colorFn: (r) => { const c = [2.0, 1.38, 0.66]; return [c[0] * randRange(r, 0.9, 1.08), c[1] * randRange(r, 0.9, 1.08), c[2] * randRange(r, 0.9, 1.08)]; },
    });
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    matte.box(sx * drumW * 0.5, dy, sz * drumW * 0.5, 0.46, drumH, 0.46, theme.trim, { skipBottom: false });
  }
  const ringY = baseTop + drumH + 0.1;
  // octagonal cornice rings
  matte.box(0, ringY, 0, drumW + 0.85, 0.34, drumW + 0.85, theme.trim, { skipBottom: false });
  matte.push(0, ringY, 0, Math.PI / 4);
  matte.box(0, 0, 0, drumW * 0.84 + 0.6, 0.32, drumW * 0.84 + 0.6, theme.trim, { skipBottom: false });
  matte.pop();
  metal.box(0, ringY + 0.2, 0, drumW + 0.95, 0.1, drumW + 0.95, theme.accent, { skipBottom: false });

  // dome: stacked shrinking octagonal layers
  const domeSizes = [0.98, 0.9, 0.79, 0.66, 0.5, 0.32, 0.14];
  let yy = ringY + 0.3;
  const domeBase = drumW + 0.4;
  for (let i = 0; i < domeSizes.length; i++) {
    const s = domeBase * domeSizes[i];
    const layerH = 0.62 + (i === 0 ? 0.16 : 0);
    const c = shadeCol(roofCol, i % 2 === 0 ? 1.05 : 0.9);
    matte.box(0, yy + layerH * 0.5, 0, s, layerH, s, c, { skipBottom: false });
    matte.push(0, yy + layerH * 0.5, 0, Math.PI / 4);
    matte.box(0, 0, 0, s * 0.84, layerH, s * 0.84, shadeCol(roofCol, i % 2 === 0 ? 0.94 : 1.03), { skipBottom: false });
    matte.pop();
    yy += layerH;
  }
  // golden meridian ribs (cardinal)
  for (let i = 1; i < 4; i++) {
    const s = domeBase * domeSizes[i] + 0.14;
    metal.box(0, ringY + 0.3 + 0.62 * i + 0.3, s * 0.5, 0.15, 0.68, 0.1, theme.accent, { skipBottom: false });
    metal.box(0, ringY + 0.3 + 0.62 * i + 0.3, -s * 0.5, 0.15, 0.68, 0.1, theme.accent, { skipBottom: false });
    metal.box(s * 0.5, ringY + 0.3 + 0.62 * i + 0.3, 0, 0.1, 0.68, 0.15, theme.accent, { skipBottom: false });
    metal.box(-s * 0.5, ringY + 0.3 + 0.62 * i + 0.3, 0, 0.1, 0.68, 0.15, theme.accent, { skipBottom: false });
  }

  // telescope poking through the dome
  pushCtx(ctx, 0, yy - 1.55, 0.9, 0, -0.52, 0);
  matte.box(0, 0, 0.8, 0.85, 0.85, 3.0, PAL.charcoal, { skipBottom: false });
  metal.box(0, 0, 2.3, 1.04, 1.04, 0.32, theme.accent, { skipBottom: false });
  metal.box(0, 0, -0.55, 1.02, 1.02, 0.28, PAL.brass, { skipBottom: false });
  emissive.box(0, 0, 2.48, 0.52, 0.52, 0.06, [0.9, 1.8, 2.0], { skipBottom: false });
  popCtx(ctx);

  // top finial
  metal.box(0, yy + 0.25, 0, 0.4, 0.5, 0.4, theme.accent, { skipBottom: false });
  metal.box(0, yy + 1.35, 0, 0.13, 1.8, 0.13, theme.accent, { skipBottom: false });
  emissive.box(0, yy + 2.3, 0, 0.24, 0.24, 0.24, BEACON_AMBER);
  popCtx(ctx);
}

// ---------------------------------------------------------------------------
// 5. Twin towers with skybridge
// ---------------------------------------------------------------------------

export function twinTowers(ctx, rand, theme, o = {}) {
  const { matte, metal, glass, emissive } = ctx;
  const h = o.h ?? 34;
  const g = o.glass || { main: 0x286782, light: 0x4a96ac, frame: PAL.brass };
  pushCtx(ctx, o.x || 0, o.y0 || 0, o.z || 0, o.yaw || 0);
  const baseTop = addPodium(ctx, rand, theme, 11.6, 5.6, 4.2);
  const litProb = o.litProb ?? 0.56;
  const bridgeY = baseTop + (h - baseTop) * 0.46;
  for (const side of [-1, 1]) {
    const cx = side * 3.15;
    const th = h + (side > 0 ? 3.4 : 0);
    const tw = 3.85, td = 4.55;
    const yMid = baseTop + (th - baseTop) * 0.64;
    // lower shaft
    matte.box(cx, (baseTop + yMid) * 0.5, 0, tw, yMid - baseTop, td, side > 0 ? theme.wall : theme.wall2, { skipBottom: false });
    facadeWindowsAll(ctx, rand, tw, td, baseTop + 0.05, yMid - 0.15, {
      floorH: 2.35, marginX: 0.58, marginY: 0.55, winWFrac: 0.58, winHFrac: 0.68, litProb, cx,
      px: { marginX: 0.45 }, nx: { marginX: 0.45 },
    });
    // vertical gold piers front/back
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      matte.box(cx + sx * (tw * 0.5 - 0.03), (baseTop + yMid) * 0.5, sz * (td * 0.5 - 0.03), 0.5, yMid - baseTop, 0.5, theme.trim, { skipBottom: false });
    }
    matte.box(cx, baseTop + (yMid - baseTop) * 0.5, 0, tw + 0.2, 0.2, td + 0.2, shadeCol(theme.wall2, 0.93), { skipBottom: false });
    // setback
    matte.box(cx, yMid + 0.12, 0, tw + 0.65, 0.32, td + 0.65, theme.trim, { skipBottom: false });
    metal.box(cx, yMid + 0.3, 0, tw + 0.72, 0.08, td + 0.72, theme.accent, { skipBottom: false });
    const y2 = yMid + 0.34;
    const tw2 = tw - 1.05, td2 = td - 1.05;
    const yTop = th;
    matte.box(cx, (y2 + yTop) * 0.5, 0, tw2, yTop - y2, td2, side > 0 ? theme.wall2 : theme.wall, { skipBottom: false });
    facadeWindowsAll(ctx, rand, tw2, td2, y2 + 0.05, yTop - 0.12, {
      floorH: 2.3, marginX: 0.48, marginY: 0.45, winWFrac: 0.58, winHFrac: 0.68, litProb: clamp(litProb + 0.08, 0, 0.94), cx,
      px: { marginX: 0.4 }, nx: { marginX: 0.4 },
    });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      matte.box(cx + sx * (tw2 * 0.5 - 0.02), (y2 + yTop) * 0.5, sz * (td2 * 0.5 - 0.02), 0.4, yTop - y2, 0.4, theme.wall, { skipBottom: false });
    }
    matte.box(cx, yTop + 0.1, 0, tw2 + 0.58, 0.28, td2 + 0.58, theme.trim, { skipBottom: false });
    metal.box(cx, yTop + 0.26, 0, tw2 + 0.64, 0.07, td2 + 0.64, theme.accent, { skipBottom: false });
    addPyramidRoof(ctx, rand, cx, yTop + 0.3, 0, tw2 + 0.3, td2 + 0.3, side > 0 ? theme.roof : shadeCol(theme.roof, 0.9), theme.accent, { steps: 5, stepH: 0.55, finial: 2.7 });
  }
  // skybridge
  const by = bridgeY;
  glass.box(0, by, 0, 2.7, 1.75, 2.25, g.light, { skipBottom: false });
  matte.box(0, by - 0.95, 0, 2.9, 0.26, 2.45, theme.trim, { skipBottom: false });
  matte.box(0, by + 0.95, 0, 3.0, 0.24, 2.55, theme.trim, { skipBottom: false });
  metal.box(0, by + 1.1, 0, 3.1, 0.08, 2.65, theme.accent, { skipBottom: false });
  for (const sx of [-1, 0, 1]) {
    for (const sz of [-1, 1]) {
      emissive.facadeZ(sz, sx * 0.85, by, sz * 1.14, 0.58, 1.12, [2.15, 1.5, 0.68]);
    }
  }
  for (const sx of [-1, 1]) {
    metal.box(sx * 1.3, by, sx * 1.16, 0.14, 2.1, 0.14, g.frame, { skipBottom: false });
  }
  // a second, smaller footbridge near the podium roof
  const by2 = baseTop + 1.55;
  matte.box(0, by2, 0, 2.5, 0.5, 1.6, theme.wall2, { skipBottom: false });
  matte.box(0, by2 + 0.4, 0, 2.7, 0.16, 1.8, theme.trim, { skipBottom: false });
  for (const sx of [-0.7, 0.7]) emissive.facadeZ(1, sx, by2, 0.83, 0.45, 0.34, [1.9, 1.35, 0.6]);
  for (const sx of [-0.7, 0.7]) emissive.facadeZ(-1, sx, by2, -0.83, 0.45, 0.34, [1.9, 1.35, 0.6]);
  popCtx(ctx);
}

// ---------------------------------------------------------------------------
// 6. Rim townhouse with stepped gable roof
// ---------------------------------------------------------------------------

export function townhouse(ctx, rand, theme, o = {}) {
  const { matte, metal, glass, emissive } = ctx;
  const w = o.w ?? 5.2, d = o.d ?? 5.0, h = o.h ?? 6.2;
  const roofCol = o.roofCol ?? theme.roof;
  pushCtx(ctx, o.x || 0, o.y0 || 0, o.z || 0, o.yaw || 0);
  // foundation & body
  matte.box(0, -1.7, 0, w + 0.15, 3.4, d + 0.15, shadeCol(theme.base, 0.62), { skipBottom: false });
  matte.box(0, h * 0.5, 0, w, h, d, theme.wall, { skipBottom: false });
  matte.box(0, 0.3, 0, w + 0.2, 0.6, d + 0.2, shadeCol(theme.base, 0.85), { skipBottom: false });
  // corner trims
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    matte.box(sx * (w * 0.5 - 0.05), h * 0.5, sz * (d * 0.5 - 0.05), 0.3, h, 0.3, shadeCol(theme.wall2, 0.96), { skipBottom: false });
  }
  const litProb = o.litProb ?? 0.56;
  facadeWindowsAll(ctx, rand, w, d, 0.25, h - 0.15, {
    floorH: 2.35, marginX: 0.62, marginY: 0.5, winWFrac: 0.56, winHFrac: 0.66, litProb, cool: 0.03, maxWW: 0.95, maxWH: 1.3,
  });
  // tiled belt course
  matte.box(0, h - 0.2, 0, w + 0.34, 0.22, d + 0.34, shadeCol(theme.wall2, 0.9), { skipBottom: false });
  metal.box(0, h + 0.02, 0, w + 0.4, 0.07, d + 0.4, theme.accent, { skipBottom: false });

  // door + step + awning on +Z
  const doorX = (rand() < 0.5 ? -1 : 1) * w * 0.22;
  const dz = d * 0.5 + 0.045;
  emissive.facadeZ(1, doorX, 1.15, dz, 0.92, 1.95, [2.15, 1.48, 0.66]);
  metal.box(doorX - 0.54, 1.15, dz + 0.03, 0.1, 2.12, 0.1, theme.accent, { skipBottom: false });
  metal.box(doorX + 0.54, 1.15, dz + 0.03, 0.1, 2.12, 0.1, theme.accent, { skipBottom: false });
  metal.box(doorX, 2.15, dz + 0.03, 1.2, 0.1, 0.1, theme.accent, { skipBottom: false });
  matte.box(doorX, 2.42, d * 0.5 + 0.32, 1.65, 0.14, 0.68, theme.awning, { skipBottom: false });
  metal.box(doorX, 2.52, d * 0.5 + 0.63, 1.68, 0.06, 0.07, theme.accent);
  matte.box(doorX, 0.12, d * 0.5 + 0.34, 1.35, 0.24, 0.6, 0xd2bd9b, { skipBottom: false });

  // flower boxes under front ground-floor window(s)
  const fbX = -Math.sign(doorX) * w * 0.22;
  matte.box(fbX, 1.35, d * 0.5 + 0.22, 1.15, 0.22, 0.34, 0x7b5846, { skipBottom: false });
  for (let i = 0; i < 3; i++) {
    matte.box(fbX - 0.36 + i * 0.36, 1.57, d * 0.5 + 0.25, 0.28, 0.26, 0.28, i % 2 ? 0x4f8d62 : 0xd97f8c, { skipBottom: false });
  }

  // stepped gable roof (ridge along local Z; gable triangle faces ±Z)
  const K = Math.max(4, Math.round(w / 0.92));
  const stepH = 0.42;
  const baseW = w + 0.65;
  matte.box(0, h + 0.16, 0, baseW, 0.24, d + 0.6, shadeCol(roofCol, 0.82), { skipBottom: false });
  for (let k = 1; k <= K; k++) {
    const sw = baseW * (1 - (k / (K + 0.7)) * 1.0);
    const col = shadeCol(roofCol, k % 2 === 0 ? 1.05 : 0.92);
    matte.box(0, h + 0.28 + (k - 0.5) * stepH, 0, Math.max(0.35, sw), stepH, d + 0.52 - k * 0.03, col, { skipBottom: false });
  }
  const roofTop = h + 0.28 + K * stepH;
  // ridge cap
  metal.box(0, roofTop + 0.06, 0, 0.5, 0.14, d + 0.5 - K * 0.03, theme.accent, { skipBottom: false });
  // chimney
  const chX = (rand() < 0.5 ? -1 : 1) * w * 0.24, chZ = (rand() - 0.5) * d * 0.35;
  matte.box(chX, h + 0.7 + 0.8, chZ, 0.72, 2.1, 0.72, shadeCol(theme.base, 0.92), { skipBottom: false });
  matte.box(chX, h + 0.7 + 1.93, chZ, 0.94, 0.2, 0.94, shadeCol(theme.trim, 0.9), { skipBottom: false });
  matte.box(chX, h + 0.7 + 2.1, chZ, 0.52, 0.22, 0.52, PAL.charcoal, { skipBottom: false });
  // dormer on the front gable
  if (w > 4.4) {
    const dy = h + 0.75;
    matte.box(0, dy, d * 0.5 - 0.15, w * 0.3, 0.95, 0.95, theme.wall, { skipBottom: false });
    emissive.facadeZ(1, 0, dy + 0.02, d * 0.5 + 0.33, w * 0.16, 0.52, windowGlow(rand, 0.02));
    matte.box(0, dy + 0.56, d * 0.5 - 0.15, w * 0.3 + 0.35, 0.16, 1.2, roofCol, { skipBottom: false });
  }
  popCtx(ctx);
}

// ---------------------------------------------------------------------------
// 7. A small kiosk / pavilion for plazas, parks and station forecourts
// ---------------------------------------------------------------------------

export function pavilion(ctx, rand, theme, o = {}) {
  const { matte, metal, emissive, glass } = ctx;
  const w = o.w ?? 3.0, d = o.d ?? 3.0;
  pushCtx(ctx, o.x || 0, o.y0 || 0, o.z || 0, o.yaw || 0);
  matte.box(0, 0.3, 0, w + 0.7, 0.6, d + 0.7, shadeCol(theme.base, 0.9), { skipBottom: false });
  const h = 2.6;
  matte.box(0, 0.6 + h * 0.5, 0, w, h, d, theme.wall, { skipBottom: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    matte.box(sx * (w * 0.5 - 0.02), 0.6 + h * 0.5, sz * (d * 0.5 - 0.02), 0.34, h, 0.34, theme.trim, { skipBottom: false });
  }
  // open glowing counter/windows on all sides
  for (const face of FACES4) {
    const isZ = face === 'pz' || face === 'nz';
    const dir = face === 'pz' || face === 'px' ? 1 : -1;
    const fw = (isZ ? w : d) - 0.9;
    for (const off of [-fw * 0.22, fw * 0.22]) {
      if (isZ) emissive.facadeZ(dir, off, 1.75, dir * (d * 0.5 + 0.04), fw * 0.34, 1.05, [2.2, 1.52, 0.68]);
      else emissive.facadeX(dir, off, 1.75, dir * (w * 0.5 + 0.04), fw * 0.34, 1.05, [2.2, 1.52, 0.68]);
    }
  }
  matte.box(0, 0.6 + h + 0.12, 0, w + 0.9, 0.26, d + 0.9, theme.roof, { skipBottom: false });
  metal.box(0, 0.6 + h + 0.3, 0, w + 1.0, 0.08, d + 1.0, theme.accent, { skipBottom: false });
  addPyramidRoof(ctx, rand, 0, 0.6 + h + 0.32, 0, w + 0.8, d + 0.8, theme.roof, theme.accent, { steps: 4, stepH: 0.38, shrink: 0.26, finial: 1.0, beacon: false });
  popCtx(ctx);
}
