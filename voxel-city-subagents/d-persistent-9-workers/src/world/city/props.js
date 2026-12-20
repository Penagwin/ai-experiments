// Living details: trees (broadleaf / blossom / pine), bushes, flowers, lamps,
// tiny voxel people, benches, stalls' surroundings, crates and arbors.

import { PALETTE, isInIsland, islandShape } from '../../layout.js';
import { mulberry32, hash2, mixHex, shadeHex, clamp, lerp } from '../../shared/utils.js';
import {
  T_GRASS, T_PATH, T_PLAZA, T_WATER, T_GARDEN, T_SAND,
  ckey, cellTypeAt, worldCellType, reserveMargin, pointInKeepout, pointInBuilding,
  islandById,
} from './voxel.js';

const WOOD = mixHex(PALETTE.soil, PALETTE.sandstone, 0.35);
const DARK_WOOD = mixHex(PALETTE.soil, 0x3d2a1c, 0.45);
const TRUNK = mixHex(PALETTE.soil, 0x5a3b28, 0.4);

function mulberryFrom(ctx, salt) {
  return mulberry32((ctx.seed ^ Math.imul(salt | 0, 2654435761)) >>> 0);
}

// ---------------------------------------------------------------------------
// Trees
// ---------------------------------------------------------------------------
function addBroadleaf(ctx, x, z, seed, scale, blossom) {
  const B = ctx.batches;
  const h = hash2(Math.round(x * 7), Math.round(z * 11), 17);
  const s = scale;
  // trunk + root flare
  B.solid.base(x, 0.5, z, 0.5 * s, 2.3 * s, 0.5 * s, TRUNK);
  B.solid.base(x, 0.5, z, 0.82 * s, 0.42 * s, 0.82 * s, DARK_WOOD);
  const y0 = 0.5 + 2.2 * s;
  const palette = blossom
    ? [PALETTE.blossom, PALETTE.blossomDeep, 0xffd4e4, 0xf7a8c6]
    : [PALETTE.foliage, PALETTE.foliageLight, PALETTE.foliageDark, 0x4f9f60];
  const pick = (i) => palette[Math.floor(hash2(i * 13 + 1, Math.round(x * 3 + z), seed) * palette.length) % palette.length];
  // central mass
  B.foliage.add(x, y0 + 1.0 * s, z, 3.1 * s, 1.85 * s, 3.1 * s, pick(0));
  B.foliage.add(x, y0 + 2.25 * s, z + 0.1, 2.15 * s, 1.35 * s, 2.15 * s, pick(1));
  B.foliage.add(x + 0.15, y0 + 3.15 * s, z - 0.1, 1.2 * s, 0.95 * s, 1.2 * s, pick(2));
  // corner / side blobs
  const offs = [
    [-1.15, 0.55, -0.75], [1.1, 0.75, 0.65], [-0.65, 0.95, 1.15], [0.75, 0.4, -1.2],
  ];
  for (let i = 0; i < offs.length; i++) {
    const [ox, oy, oz] = offs[i];
    const sw = (1.35 + hash2(i, Math.round(x), seed) * 0.55) * s;
    B.foliage.add(x + ox * s, y0 + oy * s, z + oz * s, sw, sw * 0.82, sw, pick(i + 3));
  }
  // a few accent blossoms / highlights
  if (blossom && h > 0.35) {
    B.detail.add(x + 1.25 * s, y0 + 1.4 * s, z - 0.5 * s, 0.42 * s, 0.42 * s, 0.42 * s, PALETTE.cream);
  } else if (!blossom && h > 0.72) {
    B.detail.add(x - 1.0 * s, y0 + 1.7 * s, z + 0.8 * s, 0.42 * s, 0.42 * s, 0.42 * s, PALETTE.foliageLight);
  }
}

function addPine(ctx, x, z, seed, scale) {
  const B = ctx.batches;
  const s = scale;
  const h = hash2(Math.round(x * 5), Math.round(z * 3), seed);
  B.solid.base(x, 0.5, z, 0.44 * s, 1.9 * s, 0.44 * s, DARK_WOOD);
  const cols = [PALETTE.pine, mixHex(PALETTE.pine, PALETTE.foliageDark, 0.4), mixHex(PALETTE.pine, PALETTE.foliage, 0.35), 0x3d7f63];
  let y = 0.5 + 1.6 * s;
  const widths = [2.7, 2.25, 1.75, 1.2, 0.72];
  const heights = [1.25, 1.2, 1.15, 1.05, 0.95];
  for (let i = 0; i < widths.length; i++) {
    const w = widths[i] * s * (0.92 + h * 0.16);
    B.foliage.add(x + (i % 2 ? 0.06 : -0.05) * s, y + heights[i] * s * 0.5, z, w, heights[i] * s, w, cols[i % cols.length]);
    y += heights[i] * s * 0.72;
  }
}

function tryPlaceTree(ctx, isl, x, z, kind, scale, seed) {
  if (!isInIsland(isl, x, z, -1.9)) return false;
  if (islandShape(isl, x, z) > 0.945) return false;
  // Margin covers the full canopy spread, not just the trunk, so leaves never
  // overhang the rail corridor or station plazas.
  if (reserveMargin(ctx, isl, x, z) < 1.0 + 1.7 * scale) return false;
  if (pointInKeepout(ctx, x, z, 1.35)) return false;
  if (pointInBuilding(ctx, x, z, 1.15)) return false;
  const t = worldCellType(ctx, isl, x, z);
  if (t !== T_GRASS && t !== T_GARDEN) return false;
  for (const p of ctx.treePoints) {
    if (Math.hypot(p[0] - x, p[1] - z) < 2.35) return false;
  }
  if (kind === 'pine') addPine(ctx, x, z, seed, scale);
  else addBroadleaf(ctx, x, z, seed, scale, kind === 'blossom');
  ctx.treePoints.push([x, z]);
  ctx.counts.trees += 1;
  return true;
}

function pickTreeKind(isl, x, z, h) {
  if (isl.id === 'aerie') return h < 0.8 ? 'pine' : 'broadleaf';
  if (isl.id === 'blossom') return h < 0.7 ? 'blossom' : h < 0.92 ? 'broadleaf' : 'pine';
  if (isl.id === 'lantern') return h < 0.45 ? 'blossom' : 'broadleaf';
  return h < 0.68 ? 'broadleaf' : h < 0.86 ? 'blossom' : 'pine';
}

export function buildTrees(ctx) {
  for (const isl of ctx.islands) {
    const map = ctx.groundMaps.get(isl.id);
    const seed = ctx.islandSeeds.get(isl.id) + 101;
    for (const entry of map) {
      const type = entry[1];
      if (type !== T_GRASS && type !== T_GARDEN) continue;
      const ix = Math.floor(entry[0] / 2048) - 512;
      const iz = (entry[0] % 2048) - 512;
      const h = hash2(ix, iz, seed);
      const p = type === T_GARDEN ? 0.085 : 0.026;
      if (h > p) continue;
      const jx = (hash2(ix, iz, seed + 7) - 0.5) * 0.7;
      const jz = (hash2(ix, iz, seed + 13) - 0.5) * 0.7;
      const x = ix + jx, z = iz + jz;
      const kind = pickTreeKind(isl, x, z, hash2(ix, iz, seed + 23));
      const scale = 0.82 + hash2(ix, iz, seed + 29) * 0.42 + (type === T_GARDEN ? 0.08 : 0);
      tryPlaceTree(ctx, isl, x, z, kind, scale, seed + ix * 13 + iz * 7);
    }
  }

  // hand-picked hero trees for composition
  const main = islandById(ctx, 'main');
  const aerie = islandById(ctx, 'aerie');
  const blossom = islandById(ctx, 'blossom');
  const lantern = islandById(ctx, 'lantern');
  const hero = [
    [main, 71.8, 5.0, 'broadleaf', 1.35], [main, 74.6, -4.4, 'broadleaf', 1.25],
    [main, -74.2, 4.4, 'broadleaf', 1.3], [main, -70.2, -4.0, 'broadleaf', 1.2],
    [main, 13.6, -52.0, 'blossom', 1.3], [main, 21.2, -57.0, 'broadleaf', 1.25],
    [main, -27.6, 52.0, 'broadleaf', 1.3], [main, -19.2, 57.6, 'blossom', 1.2],
    [main, 38.0, -39.5, 'broadleaf', 1.2], [main, -39.0, -40.5, 'broadleaf', 1.2],
    [main, 18.2, 42.0, 'blossom', 1.2], [main, -19.5, -40.5, 'broadleaf', 1.25],
    [aerie, 129.8, -25.2, 'pine', 1.35], [aerie, 121.5, -23.5, 'pine', 1.4],
    [aerie, 135.5, -22.0, 'pine', 1.2], [aerie, 126.5, 23.5, 'pine', 1.35],
    [aerie, 133.0, 20.5, 'pine', 1.2], [aerie, 146.0, 1.0, 'pine', 1.15],
    [blossom, -146.6, 5.8, 'blossom', 1.35], [blossom, -145.8, -6.2, 'blossom', 1.3],
    [blossom, -137.0, 16.0, 'blossom', 1.25], [blossom, -143.0, 18.2, 'blossom', 1.2],
    [blossom, -93.0, 7.0, 'blossom', 1.15], [blossom, -93.0, -6.0, 'blossom', 1.15],
    [blossom, -128.0, -20.5, 'blossom', 1.2], [blossom, -127.5, 20.0, 'blossom', 1.2],
    [lantern, 48.6, 86.2, 'blossom', 1.25], [lantern, 60.6, 85.8, 'broadleaf', 1.2],
    [lantern, 45.6, 94.8, 'blossom', 1.15], [lantern, 64.4, 102.2, 'broadleaf', 1.1],
  ];
  for (const [isl, x, z, kind, sc] of hero) {
    if (isl) tryPlaceTree(ctx, isl, x, z, kind, sc, Math.round(x * 31 + z * 17));
  }
}

// ---------------------------------------------------------------------------
// Bushes & flowers
// ---------------------------------------------------------------------------
export function buildBushesAndFlowers(ctx) {
  const B = ctx.batches;
  for (const isl of ctx.islands) {
    const map = ctx.groundMaps.get(isl.id);
    const seed = ctx.islandSeeds.get(isl.id) + 303;
    for (const entry of map) {
      const type = entry[1];
      if (type !== T_GARDEN && type !== T_GRASS) continue;
      const ix = Math.floor(entry[0] / 2048) - 512;
      const iz = (entry[0] % 2048) - 512;
      const h = hash2(ix, iz, seed);
      if (type === T_GARDEN && h < 0.05) {
        // flower patch
        const fx = ix + (hash2(ix, iz, seed + 3) - 0.5) * 0.55;
        const fz = iz + (hash2(ix, iz, seed + 5) - 0.5) * 0.55;
        if (!isInIsland(isl, fx, fz, -1.2) || pointInBuilding(ctx, fx, fz, 0.1)) continue;
        if (reserveMargin(ctx, isl, fx, fz) < 0.8) continue;
        const cols = [PALETTE.blossom, PALETTE.gold, 0xfff3e0, PALETTE.coral, PALETTE.windowCool, PALETTE.neonPink];
        const c1 = cols[Math.floor(hash2(ix, iz, seed + 9) * cols.length) % cols.length];
        const c2 = cols[Math.floor(hash2(ix, iz, seed + 11) * cols.length) % cols.length];
        B.detail.add(fx - 0.24, 0.72, fz - 0.1, 0.28, 0.34, 0.28, c1);
        B.detail.add(fx + 0.22, 0.68, fz + 0.22, 0.26, 0.3, 0.26, c2);
        B.foliage.add(fx + 0.1, 0.56, fz - 0.24, 0.36, 0.22, 0.36, PALETTE.foliage);
      } else if (h > 0.985 && type === T_GARDEN) {
        // small bush
        const bx = ix + (hash2(ix, iz, seed + 31) - 0.5) * 0.4;
        const bz = iz + (hash2(ix, iz, seed + 33) - 0.5) * 0.4;
        if (!isInIsland(isl, bx, bz, -1.4) || pointInKeepout(ctx, bx, bz, 0.6) || pointInBuilding(ctx, bx, bz, 0.7)) continue;
        if (reserveMargin(ctx, isl, bx, bz) < 1.2) continue;
        let close = false;
        for (const p of ctx.treePoints) if (Math.hypot(p[0] - bx, p[1] - bz) < 1.5) { close = true; break; }
        if (close) continue;
        const bh = 0.55 + hash2(ix, iz, seed + 37) * 0.35;
        B.foliage.base(bx, 0.5, bz, 1.35, bh, 1.35, mixHex(PALETTE.foliage, PALETTE.foliageDark, hash2(ix, iz, seed + 41)));
        B.foliage.base(bx + 0.35, 0.5 + bh * 0.7, bz - 0.2, 0.8, bh * 0.8, 0.8, PALETTE.foliageLight);
        if (h > 0.993) B.detail.base(bx - 0.2, 0.5 + bh, bz + 0.25, 0.26, 0.26, 0.26, PALETTE.blossom);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Lamps
// ---------------------------------------------------------------------------
export function addLamp(ctx, x, z) {
  const B = ctx.batches;
  const base = mixHex(PALETTE.stone, PALETTE.limestone, 0.4);
  const metal = mixHex(PALETTE.charcoal, PALETTE.navy, 0.35);
  B.solid.base(x, 0.5, z, 0.56, 0.32, 0.56, base);
  B.solid.base(x, 0.82, z, 0.2, 2.95, 0.2, metal);
  B.solid.add(x, 3.05, z, 0.62, 0.14, 0.62, metal);
  B.glow.add(x, 3.42, z, 0.5, 0.58, 0.5, PALETTE.windowLit, 0, 1.55);
  B.solid.add(x, 3.78, z, 0.68, 0.15, 0.68, metal);
  B.solid.base(x, 3.84, z, 0.7, 0.14, 0.7, PALETTE.gold);
  ctx.lampPoints.push([x, z]);
  ctx.counts.lamps += 1;
}

function tryPlaceLamp(ctx, isl, x, z, spacing = 5.0) {
  if (!isInIsland(isl, x, z, -1.2)) return false;
  if (reserveMargin(ctx, isl, x, z) < 1.1) return false;
  if (pointInKeepout(ctx, x, z, 0.7)) return false;
  if (pointInBuilding(ctx, x, z, 0.55)) return false;
  const t = worldCellType(ctx, isl, x, z);
  if (t !== T_GRASS && t !== T_GARDEN && t !== T_PATH && t !== T_PLAZA) return false;
  for (const p of ctx.lampPoints) {
    if (Math.hypot(p[0] - x, p[1] - z) < spacing) return false;
  }
  addLamp(ctx, x, z);
  return true;
}

export function buildLamps(ctx) {
  // 1. path-edge lamps
  for (const isl of ctx.islands) {
    const map = ctx.groundMaps.get(isl.id);
    const seed = ctx.islandSeeds.get(isl.id) + 505;
    for (const entry of map) {
      if (entry[1] !== T_PATH) continue;
      const ix = Math.floor(entry[0] / 2048) - 512;
      const iz = (entry[0] % 2048) - 512;
      if (hash2(ix, iz, seed) > 0.055) continue;
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      let best = null;
      for (const [dx, dz] of dirs) {
        const t = cellTypeAt(ctx, isl, ix + dx, iz + dz);
        if (t === T_GRASS || t === T_GARDEN) { best = [dx, dz]; break; }
      }
      if (!best) continue;
      const lx = ix + best[0] * 0.62, lz = iz + best[1] * 0.62;
      tryPlaceLamp(ctx, isl, lx, lz, 5.4);
    }
  }

  // 2. plaza ring lamps
  const main = islandById(ctx, 'main');
  const ring = (isl, cx, cz, r, n, off, spacing = 4.0) => {
    for (let k = 0; k < n; k++) {
      const a = off + (k / n) * Math.PI * 2;
      tryPlaceLamp(ctx, isl, cx + Math.cos(a) * r, cz + Math.sin(a) * r, spacing);
    }
  };
  ring(main, 0, 0, 14.9, 8, Math.PI / 8, 3.0);
  ring(main, 72, 0, 5.78, 4, Math.PI / 4, 3.0);
  ring(main, -72, 0, 4.35, 4, Math.PI / 4, 3.0);
  ring(main, 25, 56, 7.55, 4, Math.PI / 4, 3.0);
  tryPlaceLamp(ctx, main, 16.5, -3.8, 2.5);
  tryPlaceLamp(ctx, main, 16.5, 10.6, 2.5);
  tryPlaceLamp(ctx, main, 34.1, -3.8, 2.5);
  tryPlaceLamp(ctx, main, 34.1, 10.6, 2.5);
  tryPlaceLamp(ctx, main, -39.7, 2.4, 2.5);
  tryPlaceLamp(ctx, main, -39.7, 12.8, 2.5);
  const aerie = islandById(ctx, 'aerie');
  ring(aerie, 143, 3, 6.75, 4, Math.PI / 4, 3.0);
  ring(aerie, 124, -19, 4.7, 3, 0.4, 2.6);
  const blossom = islandById(ctx, 'blossom');
  ring(blossom, -141, 0, 9.2, 4, Math.PI / 4, 3.0);
  ring(blossom, -98, 0, 4.9, 2, 1.2, 2.8);
}

// ---------------------------------------------------------------------------
// Tiny people
// ---------------------------------------------------------------------------
function addPerson(ctx, x, z, seed, shirtOverride) {
  const B = ctx.batches;
  const h = hash2(Math.round(x * 13), Math.round(z * 17), seed);
  const h2 = hash2(Math.round(z * 11), Math.round(x * 7), seed + 3);
  const shirt = shirtOverride ?? [PALETTE.coral, PALETTE.teal, PALETTE.gold, PALETTE.navy, PALETTE.blush, PALETTE.cream, PALETTE.foliage, PALETTE.roofBlue, PALETTE.neonPink, 0x8a63c9][Math.floor(h * 10) % 10];
  const pants = h2 < 0.5 ? PALETTE.navy : PALETTE.charcoal;
  const skin = [0xf2c9a0, 0xe0a878, 0xc98b62, 0x8c5a3c, 0xf7dcc0][Math.floor(h2 * 5) % 5];
  const yaw = Math.floor(h * 8) / 8 * Math.PI * 2;
  const s = 0.92 + h2 * 0.2;
  B.detail.base(x, 0.5, z, 0.36 * s, 0.46 * s, 0.3 * s, pants, yaw);
  B.detail.base(x, 0.5 + 0.44 * s, z, 0.42 * s, 0.52 * s, 0.34 * s, shirt, yaw);
  B.detail.add(x, 0.5 + 1.1 * s, z, 0.32 * s, 0.3 * s, 0.32 * s, skin, yaw);
  if (h > 0.42) {
    B.detail.add(x, 0.5 + 1.28 * s, z, 0.36 * s, 0.14 * s, 0.36 * s, h2 > 0.6 ? PALETTE.charcoal : PALETTE.soil, yaw);
  }
  ctx.counts.people += 1;
}

function tryPlacePerson(ctx, isl, x, z, seed, shirt) {
  if (!isInIsland(isl, x, z, -1.0)) return false;
  if (reserveMargin(ctx, isl, x, z) < 1.2) return false;
  if (pointInKeepout(ctx, x, z, 0.25)) return false;
  if (pointInBuilding(ctx, x, z, 0.25)) return false;
  const t = worldCellType(ctx, isl, x, z);
  if (t !== T_PATH && t !== T_PLAZA) return false;
  addPerson(ctx, x, z, seed, shirt);
  return true;
}

export function buildPeople(ctx) {
  for (const isl of ctx.islands) {
    const map = ctx.groundMaps.get(isl.id);
    const seed = ctx.islandSeeds.get(isl.id) + 707;
    for (const entry of map) {
      const type = entry[1];
      if (type !== T_PATH && type !== T_PLAZA) continue;
      const ix = Math.floor(entry[0] / 2048) - 512;
      const iz = (entry[0] % 2048) - 512;
      const h = hash2(ix, iz, seed);
      if (h > 0.024) continue;
      const x = ix + (hash2(ix, iz, seed + 3) - 0.5) * 0.6;
      const z = iz + (hash2(ix, iz, seed + 5) - 0.5) * 0.6;
      if (!tryPlacePerson(ctx, isl, x, z, seed + ix * 7 + iz * 3)) continue;
      if (h < 0.009) {
        const dx = (hash2(ix, iz, seed + 9) - 0.5) * 1.1;
        const dz = (hash2(ix, iz, seed + 11) - 0.5) * 1.1;
        tryPlacePerson(ctx, isl, x + dx, z + dz, seed + 999);
      }
    }
  }
  const main = islandById(ctx, 'main');
  // market shoppers and plaza strollers
  const explicit = [
    [main, -26.4, 4.9], [main, -26.0, 6.3], [main, -26.8, 8.0], [main, -26.1, 9.5],
    [main, -26.5, 11.0], [main, -25.2, 7.2], [main, -27.4, 5.7], [main, -26.3, 11.9],
    [main, 4.2, 8.6], [main, -4.0, 9.2], [main, 6.1, -7.2], [main, -7.2, -6.4],
    [main, 8.4, 2.2], [main, -8.6, -1.5], [main, 70.6, 1.8], [main, 73.16, -1.6],
    [main, 19.4, 4.4], [main, 23.0, 55.2], [main, 27.6, 58.0], [main, -33.0, -0.9],
    [main, -18.2, -3.4], [main, 2.2, -47.0], [main, -2.4, 47.4], [main, 36.2, 55.0],
    [islandById(ctx, 'aerie'), 137.6, 1.4], [islandById(ctx, 'aerie'), 135.0, 4.2],
    [islandById(ctx, 'blossom'), -134.0, 0.7], [islandById(ctx, 'blossom'), -131.2, -0.6],
    [islandById(ctx, 'blossom'), -98.6, 1.0], [islandById(ctx, 'lantern'), 54.2, 99.6],
    [islandById(ctx, 'lantern'), 52.2, 97.2], [islandById(ctx, 'lantern'), 56.6, 98.6],
  ];
  for (let i = 0; i < explicit.length; i++) {
    const [isl, x, z] = explicit[i];
    if (!isl) continue;
    tryPlacePerson(ctx, isl, x, z, 9100 + i * 37);
  }
}

// ---------------------------------------------------------------------------
// Benches, crates, arbors
// ---------------------------------------------------------------------------
function addBench(ctx, x, z, yaw) {
  const B = ctx.batches;
  const seatY = 1.0;
  const c = Math.cos(yaw), s = Math.sin(yaw);
  // seat
  B.solid.add(x, seatY, z, 1.65, 0.16, 0.52, WOOD, yaw);
  // backrest sits behind (local -z)
  B.solid.add(x - s * 0.24, seatY + 0.42, z - c * 0.24, 1.65, 0.52, 0.14, mixHex(WOOD, PALETTE.terracotta, 0.35), yaw);
  // legs
  for (const e of [-0.62, 0.62]) {
    B.solid.base(x + c * e, 0.5, z - s * e, 0.18, 0.52, 0.46, PALETTE.charcoal, yaw);
  }
}

function addArbor(ctx, x, z, yaw, seed, blossom) {
  const B = ctx.batches;
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const h = hash2(Math.round(x * 3), Math.round(z * 5), seed);
  const leaf = blossom ? PALETTE.blossom : PALETTE.foliage;
  const leaf2 = blossom ? PALETTE.blossomDeep : PALETTE.foliageLight;
  for (const lx of [-0.95, 0.95]) for (const lz of [-0.95, 0.95]) {
    B.solid.base(x + c * lx - s * lz, 0.5, z + s * lx + c * lz, 0.28, 2.7, 0.28, WOOD);
  }
  B.solid.add(x, 3.15, z, 2.5, 0.22, 0.24, WOOD, yaw);
  B.solid.add(x - s * 0.9, 3.15, z - c * 0.9, 2.5, 0.2, 0.2, DARK_WOOD, yaw);
  B.solid.add(x + s * 0.9, 3.15, z + c * 0.9, 2.5, 0.2, 0.2, DARK_WOOD, yaw);
  for (let i = 0; i < 5; i++) {
    const lx = -0.9 + i * 0.45;
    const lz = (hash2(i, seed, 7) - 0.5) * 0.9;
    B.foliage.add(x + c * lx - s * lz, 3.42 + hash2(i, seed, 9) * 0.22, z + s * lx + c * lz, 0.62, 0.42, 0.62, i % 2 ? leaf : leaf2, yaw);
  }
}

export function buildStreetProps(ctx) {
  const main = islandById(ctx, 'main');
  const aerie = islandById(ctx, 'aerie');
  const blossom = islandById(ctx, 'blossom');

  // benches framing the spire plaza
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
    if (k % 2 === 1) {
      // aligned with boulevards avoid sitting on the road
      continue;
    }
  }
  for (const a of [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75]) {
    addBench(ctx, Math.cos(a) * 13.4, Math.sin(a) * 13.4, a + Math.PI);
  }
  for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    addBench(ctx, 72 + Math.cos(a) * 5.1, Math.sin(a) * 5.1, a + Math.PI);
  }
  addBench(ctx, 21.2, 10.1, Math.PI);
  addBench(ctx, 25.2, 10.1, Math.PI);
  addBench(ctx, 29.2, 10.1, Math.PI);
  addBench(ctx, 18.8, 52.6, -Math.PI * 0.5);
  addBench(ctx, 31.2, 52.6, Math.PI * 0.5);
  addBench(ctx, 18.8, 59.4, -Math.PI * 0.5);
  addBench(ctx, 31.2, 59.4, Math.PI * 0.5);
  addBench(ctx, -72.4, 2.0, Math.PI);
  addBench(ctx, -71.6, -2.0, 0);
  addBench(ctx, -4.9, -54.0, Math.PI * 0.5);
  addBench(ctx, 4.9, 54.0, -Math.PI * 0.5);
  if (aerie) { addBench(ctx, 141.4, 7.2, Math.PI * 0.75); addBench(ctx, 141.4, -1.2, -Math.PI * 0.75); }
  if (blossom) { addBench(ctx, -143.2, -4.8, 0.6); addBench(ctx, -138.8, 4.8, -2.4); }

  // arbors / pergolas
  addArbor(ctx, 69.2, -4.2, 0.55, 11, false);
  addArbor(ctx, 75.6, 4.2, -0.6, 12, false);
  addArbor(ctx, 14.2, -50.6, 0.9, 13, true);
  addArbor(ctx, -30.6, 50.8, 0.4, 14, false);
  if (blossom) {
    addArbor(ctx, -146.0, -9.4, 0.7, 15, true);
    addArbor(ctx, -95.0, 6.0, -0.5, 16, true);
    addArbor(ctx, -139.0, 16.4, 1.1, 17, true);
  }
  if (aerie) {
    addArbor(ctx, 120.6, 16.2, 0.5, 18, false);
    addArbor(ctx, 124.8, -24.6, 0.9, 19, false);
  }

  // market crates / barrels
  const crates = [
    [-39.8, 8.4, 0.9, 0.85, 0.9, PALETTE.sandstone], [-39.9, 8.5, 0.7, 0.65, 0.7, PALETTE.terracotta],
    [-39.6, 9.4, 0.75, 0.7, 0.75, WOOD], [-39.5, 10.2, 0.8, 1.25, 0.8, WOOD],
    [-30.4, 12.9, 0.9, 0.8, 0.9, PALETTE.terracotta], [-30.5, 12.8, 0.65, 0.6, 0.65, WOOD],
    [-21.8, 2.6, 0.85, 0.9, 0.85, WOOD], [-21.6, 2.0, 0.65, 0.65, 0.65, PALETTE.coral],
    [-37.2, 11.8, 0.8, 0.75, 0.8, WOOD], [-29.8, 2.4, 0.75, 0.8, 0.75, PALETTE.sandstone],
    [-21.9, 13.0, 0.8, 0.7, 0.8, PALETTE.terracotta],
  ];
  for (const [x, z, sx, sy, sz, c] of crates) {
    ctx.batches.solid.base(x, 0.5, z, sx, sy, sz, c);
    ctx.batches.detail.base(x, 0.5 + sy, z, sx * 0.82, 0.12, sz * 0.82, mixHex(c, PALETTE.soil, 0.4));
  }
  // barrels near fountain / promenade
  const barrels = [[71.0, 3.6], [-73.2, 2.8], [15.2, -49.0], [52.2, 48.4], [-34.6, 44.4]];
  for (const [x, z] of barrels) {
    ctx.batches.solid.base(x, 0.5, z, 0.72, 1.0, 0.72, mixHex(WOOD, PALETTE.terracotta, 0.3));
    ctx.batches.solid.add(x, 1.05, z, 0.78, 0.14, 0.78, PALETTE.charcoal);
    ctx.batches.solid.add(x, 1.5, z, 0.78, 0.14, 0.78, PALETTE.charcoal);
  }
  // lantern posts guarding the Blossom & Aerie bridgeheads and the islet bridgehead
  const posts = [[-80.6, 1.9], [-80.6, -1.9], [84.6, 9.7], [84.6, 6.3], [29.0, 48.6], [-55.0, 49.0], [55.0, 49.0]];
  for (const [x, z] of posts) {
    ctx.batches.solid.base(x, 0.5, z, 0.4, 3.4, 0.4, PALETTE.charcoal);
    ctx.batches.solid.base(x, 3.9, z, 0.72, 0.16, 0.72, PALETTE.gold);
    ctx.batches.glow.add(x, 4.32, z, 0.5, 0.58, 0.5, PALETTE.windowLit, 0, 1.6);
    ctx.batches.solid.base(x, 4.62, z, 0.64, 0.14, 0.64, PALETTE.charcoal);
  }
}

export function buildProps(ctx) {
  buildTrees(ctx);
  buildBushesAndFlowers(ctx);
  buildLamps(ctx);
  buildPeople(ctx);
  buildStreetProps(ctx);
}
