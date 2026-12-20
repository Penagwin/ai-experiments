// Floating islands: terrain mosaics, ponds/streams, waterfalls, paths, plazas,
// tapered rocky undersides and edge vegetation roots.

import {
  PALETTE, STATIONS, STATION_CLEAR_RADIUS, stationPosition,
  isInIsland, islandShape, TRACK_Y, nearestTrack, TRACK_CLEAR_RADIUS,
} from '../../layout.js';
import { hash2, mixHex, shadeHex, clamp } from '../../shared/utils.js';
import {
  T_GRASS, T_PATH, T_PLAZA, T_WATER, T_GARDEN, T_SAND,
  ckey, cellTypeAt, islandById,
} from './voxel.js';

// ---------------------------------------------------------------------------
// Layout definitions for the ground mosaic
// ---------------------------------------------------------------------------
const PLAZAS = {
  main: [
    { x: 0, z: 0, r: 16.0, kind: 'spire' },
    { x: -25.75, z: -5.75, x0: -35, x1: -16.5, z0: -13.5, z1: 2.0, kind: 'rect' },
    { x: 26, z: 3.5, x0: 17.5, x1: 34.5, z0: -4.5, z1: 11.5, kind: 'rect' },
    { x: -30.75, z: 7.5, x0: -40.5, x1: -21.0, z0: 1.5, z1: 13.5, kind: 'rect' },
    { x: 72, z: 0, r: 6.5, kind: 'circle' },
    { x: -72, z: 0, r: 5.0, kind: 'circle' },
    { x: 25, z: 56, r: 8.5, kind: 'circle' },
  ],
  aerie: [
    { x: 143, z: 3, r: 5.8, kind: 'circle' },
    { x: 124, z: -19, r: 3.6, kind: 'circle' },
    { x: 131, z: 19, r: 3.4, kind: 'circle' },
  ],
  blossom: [
    { x: -141, z: 0, r: 8.2, kind: 'circle' },
    { x: -98, z: 0, r: 4.0, kind: 'circle' },
  ],
  lantern: [
    { x: 54, z: 93, r: 6.2, kind: 'circle' },
  ],
};

const PATHS = {
  main: [
    // main boulevards
    { x1: 0, z1: -67, x2: 0, z2: 67, w: 4.4 },
    { x1: -82, z1: 0, x2: 80, z2: 0, w: 4.0 },
    // connectors to central landmarks
    { x1: -13, z1: -4, x2: -18, z2: -4, w: 3.0 },
    { x1: -12, z1: 7, x2: -20, z2: 7.5, w: 3.2 },
    { x1: 12, z1: 3.5, x2: 19, z2: 4, w: 3.0 },
    // north cap streets
    { x1: -53, z1: -49, x2: 53, z2: -49, w: 2.6 },
    { x1: -32, z1: -42, x2: -34, z2: -63, w: 2.3 },
    { x1: 33, z1: -42, x2: 35, z2: -63, w: 2.3 },
    // south cap streets
    { x1: -53, z1: 49, x2: 52, z2: 49, w: 2.6 },
    { x1: -32, z1: 42, x2: -33, z2: 62, w: 2.3 },
    { x1: 2, z1: 56, x2: 16.5, z2: 56, w: 2.6 },
    { x1: 36, z1: 49, x2: 36, z2: 61.6, w: 2.4 },
    // west / east strips
    { x1: -72, z1: -13, x2: -72, z2: 13, w: 2.4 },
    { x1: 72, z1: -13, x2: 72, z2: 13, w: 2.4 },
    { x1: 72, z1: 8, x2: 86.8, z2: 8, w: 2.6 },
    // bridge approach to Lantern Islet
    { x1: 36, z1: 61.6, x2: 36.4, z2: 62.6, w: 2.2 },
  ],
  aerie: [
    { x1: 120, z1: 0, x2: 143, z2: 3, w: 2.6 },
    { x1: 133, z1: 2, x2: 129, z2: -12, w: 2.2 },
    { x1: 129, z1: -12, x2: 124, z2: -19, w: 2.2 },
    { x1: 139, z1: 5, x2: 134, z2: 15, w: 2.2 },
    { x1: 134, z1: 15, x2: 131, z2: 19, w: 2.2 },
    { x1: 90, z1: 8, x2: 100, z2: 4, w: 2.4 },
    { x1: 100, z1: 4, x2: 110, z2: 0, w: 2.4 },
  ],
  blossom: [
    { x1: -143, z1: 0, x2: -89, z2: 0, w: 2.8 },
    { x1: -133, z1: 0, x2: -136, z2: 9, w: 2.2 },
    { x1: -98, z1: -7, x2: -98, z2: 7, w: 2.0 },
  ],
  lantern: [
    { x1: 47.5, z1: 82, x2: 54, z2: 93, w: 2.2 },
    { x1: 54, z1: 93, x2: 54, z2: 104, w: 2.4 },
  ],
};

const WATER_FEATURES = {
  main: [
    { name: 'north', pond: { x: 17, z: -55, rx: 6.4, rz: 4.2 }, angle: -1.35, streamW: 2.4, fallW: 3.0, gardenR: 11.5 },
    { name: 'south', pond: { x: -23, z: 54, rx: 5.2, rz: 3.8 }, angle: 1.85, streamW: 2.3, fallW: 2.8, gardenR: 9.5 },
  ],
  aerie: [
    { name: 'aerie', pond: { x: 131, z: -19, rx: 3.4, rz: 2.7 }, angle: -1.05, streamW: 2.0, fallW: 2.4, gardenR: 6.5 },
  ],
  blossom: [
    { name: 'blossom', pond: { x: -140, z: 11, rx: 3.3, rz: 2.7 }, angle: 2.2, streamW: 2.0, fallW: 2.4, gardenR: 7.0 },
  ],
  lantern: [
    { name: 'lantern', pond: { x: 62, z: 96, rx: 2.2, rz: 1.9 }, angle: 0.12, streamW: 1.8, fallW: 2.0, gardenR: 0 },
  ],
};

const GARDENS = {
  main: [
    { x: 17, z: -55, r: 11.5 },
    { x: -23, z: 54, r: 9.5 },
    { x: 72, z: 0, r: 11.0 },
    { x: -72, z: 0, r: 7.0 },
    { x: 25, z: 56, r: 10.5 },
  ],
  aerie: [
    { x: 131, z: -19, r: 6.5 },
    { x: 116, z: -22, r: 8.5 },
    { x: 128, z: 24, r: 8.0 },
  ],
  blossom: [
    { x: -140, z: 11, r: 7.0 },
    { x: -143, z: -11, r: 5.0 },
    { x: -127, z: -20, r: 4.5 },
    { x: -127, z: 19, r: 5.0 },
    { x: -98, z: -7, r: 5.0 },
    { x: -98, z: 7, r: 5.0 },
  ],
  lantern: [
    { x: 61, z: 98, r: 4.0 },
  ],
};

// ---------------------------------------------------------------------------
// Painting helpers
// ---------------------------------------------------------------------------
function setCell(ctx, isl, ix, iz, type, opts = {}) {
  const map = ctx.groundMaps.get(isl.id);
  if (!map || !map.has(ckey(ix, iz))) return;
  const cur = map.get(ckey(ix, iz));
  if (cur === T_WATER && !opts.force) return;
  if (opts.only && !opts.only.includes(cur)) return;
  map.set(ckey(ix, iz), type);
}

function paintDisk(ctx, isl, cx, cz, rx, rz, type, allowWater = false) {
  const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
  const z0 = Math.floor(cz - rz - 1), z1 = Math.ceil(cz + rz + 1);
  for (let z = z0; z <= z1; z++) {
    for (let x = x0; x <= x1; x++) {
      const dx = (x - cx) / rx, dz = (z - cz) / rz;
      if (dx * dx + dz * dz <= 1) {
        if (allowWater) setCell(ctx, isl, x, z, type, { force: true });
        else setCell(ctx, isl, x, z, type);
      }
    }
  }
}

function paintRect(ctx, isl, x0, z0, x1, z1, type) {
  for (let z = Math.floor(Math.min(z0, z1)); z <= Math.ceil(Math.max(z0, z1)); z++) {
    for (let x = Math.floor(Math.min(x0, x1)); x <= Math.ceil(Math.max(x0, x1)); x++) {
      if (x >= Math.min(x0, x1) && x <= Math.max(x0, x1) && z >= Math.min(z0, z1) && z <= Math.max(z0, z1)) {
        setCell(ctx, isl, x, z, type);
      }
    }
  }
}

function paintSegment(ctx, isl, x1, z1, x2, z2, width, type, only) {
  const r = width / 2;
  const minX = Math.floor(Math.min(x1, x2) - r - 1), maxX = Math.ceil(Math.max(x1, x2) + r + 1);
  const minZ = Math.floor(Math.min(z1, z2) - r - 1), maxZ = Math.ceil(Math.max(z1, z2) + r + 1);
  const dx = x2 - x1, dz = z2 - z1;
  const len2 = dx * dx + dz * dz || 1;
  for (let z = minZ; z <= maxZ; z++) {
    for (let x = minX; x <= maxX; x++) {
      const t = clamp(((x - x1) * dx + (z - z1) * dz) / len2, 0, 1);
      const px = x1 + dx * t, pz = z1 + dz * t;
      if (Math.hypot(x - px, z - pz) <= r) {
        setCell(ctx, isl, x, z, type, only ? { only } : undefined);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Water feature carving
// ---------------------------------------------------------------------------
function findLip(isl, angle) {
  const dx = Math.cos(angle), dz = Math.sin(angle);
  let last = { x: isl.cx, z: isl.cz };
  for (let t = 0; t < isl.rx + 12; t += 0.25) {
    const x = isl.cx + dx * t, z = isl.cz + dz * t;
    if (isInIsland(isl, x, z)) last = { x, z };
    else break;
  }
  return {
    x: last.x - dx * 0.9,
    z: last.z - dz * 0.9,
    nx: dx,
    nz: dz,
  };
}

function paintWaterFeatures(ctx, isl) {
  const specs = WATER_FEATURES[isl.id] || [];
  for (const spec of specs) {
    // pond + bank
    paintDisk(ctx, isl, spec.pond.x, spec.pond.z, spec.pond.rx, spec.pond.rz, T_WATER, true);
    paintDisk(ctx, isl, spec.pond.x, spec.pond.z, spec.pond.rx + 1.15, spec.pond.rz + 1.15, T_SAND, false);
    const lip = findLip(isl, spec.angle);
    // stream from pond to lip
    paintSegment(ctx, isl, spec.pond.x, spec.pond.z, lip.x, lip.z, spec.streamW + 1.7, T_SAND);
    paintSegment(ctx, isl, spec.pond.x, spec.pond.z, lip.x, lip.z, spec.streamW, T_WATER, [T_GRASS, T_SAND, T_GARDEN, T_PATH, T_PLAZA]);
    // ensure water tiles exist at the lip
    const cx = Math.round(lip.x), cz = Math.round(lip.z);
    if (ctx.groundMaps.get(isl.id).has(ckey(cx, cz))) {
      ctx.groundMaps.get(isl.id).set(ckey(cx, cz), T_WATER);
    }
    const seed = Math.floor(hash2(cx * 7, cz * 11, ctx.seed) * 9999);
    ctx.waterfalls.push({
      x: lip.x + lip.nx * 0.35,
      z: lip.z + lip.nz * 0.35,
      topY: 0.36,
      bottomY: isl.bottom - 5,
      nx: lip.nx,
      nz: lip.nz,
      width: spec.fallW,
      seed,
      island: isl.id,
    });
  }
}

// ---------------------------------------------------------------------------
// Ground mosaic pipeline
// ---------------------------------------------------------------------------
function initMap(ctx, isl) {
  const map = new Map();
  ctx.groundMaps.set(isl.id, map);
  const x0 = Math.floor(isl.cx - isl.rx - 2), x1 = Math.ceil(isl.cx + isl.rx + 2);
  const z0 = Math.floor(isl.cz - isl.rz - 2), z1 = Math.ceil(isl.cz + isl.rz + 2);
  for (let z = z0; z <= z1; z++) {
    for (let x = x0; x <= x1; x++) {
      if (isInIsland(isl, x, z)) map.set(ckey(x, z), T_GRASS);
    }
  }
}

function paintStationPlazas(ctx, isl) {
  for (const st of ctx.stations) {
    const p = stationPosition(st.id);
    if (!isInIsland(isl, p.x, p.z, 2)) continue;
    paintDisk(ctx, isl, p.x, p.z, STATION_CLEAR_RADIUS - 0.05, STATION_CLEAR_RADIUS - 0.05, T_PLAZA);
  }
}

function paintPlazas(ctx, isl) {
  for (const p of PLAZAS[isl.id] || []) {
    if (p.kind === 'rect') paintRect(ctx, isl, p.x0, p.z0, p.x1, p.z1, T_PLAZA);
    else paintDisk(ctx, isl, p.x, p.z, p.r, p.r, T_PLAZA);
  }
}

function paintPaths(ctx, isl) {
  for (const s of PATHS[isl.id] || []) {
    paintSegment(ctx, isl, s.x1, s.z1, s.x2, s.z2, s.w, T_PATH, [T_GRASS, T_SAND, T_GARDEN]);
  }
}

function paintGardens(ctx, isl) {
  for (const g of GARDENS[isl.id] || []) {
    const x0 = Math.floor(g.x - g.r), x1 = Math.ceil(g.x + g.r);
    const z0 = Math.floor(g.z - g.r), z1 = Math.ceil(g.z + g.r);
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const d = Math.hypot(x - g.x, z - g.z);
        const wob = 0.8 + 0.4 * hash2(x, z, ctx.seed + 91);
        if (d <= g.r * wob) setCell(ctx, isl, x, z, T_GARDEN, { only: [T_GRASS, T_SAND] });
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Tile colours
// ---------------------------------------------------------------------------
function tileColor(ctx, isl, ix, iz, type, shape, stationPts) {
  const seed = ctx.islandSeeds.get(isl.id);
  const h = hash2(ix, iz, seed);
  const h2 = hash2(ix, iz, seed + 17);
  switch (type) {
    case T_PATH: {
      const even = ((ix + iz) & 1) === 0;
      const base = even ? mixHex(PALETTE.plaza, PALETTE.limestone, 0.25 + 0.4 * h2) : mixHex(PALETTE.sandstone, PALETTE.limestone, 0.3 + 0.35 * h2);
      return shadeHex(base, 0.96 + 0.08 * h);
    }
    case T_PLAZA: {
      // spire radial pattern
      if (isl.id === 'main') {
        const d = Math.hypot(ix, iz);
        if (d < 16.2) {
          if (d < 8.8) {
            const diag = ((ix + iz) & 1) === 0;
            return shadeHex(diag ? mixHex(PALETTE.cream, PALETTE.limestone, 0.25) : mixHex(PALETTE.plaza, PALETTE.sandstone, 0.25), 0.97 + 0.06 * h);
          }
          const ring = Math.floor((d - 8.8) / 1.8) % 2;
          let c = ring === 0 ? mixHex(PALETTE.plaza, PALETTE.limestone, 0.55) : mixHex(PALETTE.cream, PALETTE.sandstone, 0.25);
          if (d > 14.7) c = mixHex(PALETTE.ochre, PALETTE.sandstone, 0.45);
          return shadeHex(c, 0.97 + 0.06 * h);
        }
      }
      // station rings
      for (const p of stationPts) {
        const d = Math.hypot(ix - p.x, iz - p.z);
        if (d < STATION_CLEAR_RADIUS) {
          const ring = Math.floor(d / 1.7) % 2;
          const c = ring === 0 ? mixHex(PALETTE.plaza, PALETTE.stone, 0.28) : mixHex(PALETTE.plaza, PALETTE.cream, 0.35);
          return shadeHex(c, 0.96 + 0.07 * h);
        }
      }
      const even = ((ix + iz) & 1) === 0;
      const c = even ? mixHex(PALETTE.plaza, PALETTE.limestone, 0.35 + 0.3 * h2) : mixHex(PALETTE.limestone, PALETTE.cream, 0.35 + 0.25 * h2);
      return shadeHex(c, 0.96 + 0.07 * h);
    }
    case T_GARDEN: {
      let c = mixHex(PALETTE.grass, PALETTE.grassLight, 0.35 + 0.5 * h);
      if (isl.id === 'aerie') c = mixHex(c, PALETTE.foliage, 0.25 + 0.2 * h2);
      if (isl.id === 'blossom' && h2 > 0.78) c = mixHex(c, PALETTE.blossom, 0.25 + 0.25 * h);
      if (h2 > 0.88) c = mixHex(c, PALETTE.soil, 0.3);
      return c;
    }
    case T_SAND: {
      return mixHex(PALETTE.sandstone, PALETTE.grassDry, 0.25 + 0.5 * h);
    }
    default: {
      // grass with island flavour
      if (shape > 0.955) {
        const c = h2 > 0.45 ? mixHex(PALETTE.rock, PALETTE.rockWarm, h) : mixHex(PALETTE.rock, PALETTE.cliffMoss, 0.35 + 0.3 * h);
        return shadeHex(c, 0.93 + 0.14 * h);
      }
      let c;
      if (isl.id === 'aerie') {
        c = mixHex(mixHex(PALETTE.grass, PALETTE.foliageDark, 0.3 + 0.25 * h), PALETTE.grassLight, 0.2 + 0.3 * h2);
      } else if (isl.id === 'blossom') {
        c = mixHex(PALETTE.grass, PALETTE.grassLight, 0.3 + 0.45 * h);
        if (h2 > 0.9) c = mixHex(c, PALETTE.blossom, 0.3);
      } else if (isl.id === 'lantern') {
        c = mixHex(PALETTE.grass, PALETTE.cliffMoss, 0.25 + 0.25 * h);
      } else {
        c = mixHex(PALETTE.grass, h > 0.5 ? PALETTE.grassLight : PALETTE.grassDry, 0.15 + 0.45 * h2);
      }
      if (shape > 0.9) c = mixHex(c, PALETTE.rockWarm, 0.35);
      return shadeHex(c, 0.95 + 0.09 * h);
    }
  }
}

function emitGroundTiles(ctx, isl) {
  const map = ctx.groundMaps.get(isl.id);
  const ground = ctx.batches.ground;
  const water = ctx.batches.water;
  const stationPts = ctx.stations.map((st) => stationPosition(st.id));
  const x0 = Math.floor(isl.cx - isl.rx - 2), x1 = Math.ceil(isl.cx + isl.rx + 2);
  const z0 = Math.floor(isl.cz - isl.rz - 2), z1 = Math.ceil(isl.cz + isl.rz + 2);
  for (let z = z0; z <= z1; z++) {
    for (let x = x0; x <= x1; x++) {
      const type = map.get(ckey(x, z));
      if (type === undefined) continue;
      const shape = islandShape(isl, x, z);
      const color = tileColor(ctx, isl, x, z, type, shape, stationPts);
      if (type === T_WATER) {
        const h = hash2(x, z, ctx.islandSeeds.get(isl.id) + 5);
        const c = mixHex(PALETTE.water, PALETTE.waterDeep, 0.2 + 0.55 * h);
        water.add(x, -0.25, z, 1, 1.35, 1, h > 0.93 ? mixHex(c, PALETTE.waterfall, 0.45) : c);
      } else {
        ground.add(x, 0, z, 1, 1, 1, color);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Tapered rocky underside (coarse stepped bands), roots and vines
// ---------------------------------------------------------------------------
const UNDERSIDE_BANDS = [
  { hFrac: 0.10, shapeMax: 0.93, S: 4, cols: [PALETTE.rockWarm, PALETTE.rock, PALETTE.cliffMoss] },
  { hFrac: 0.16, shapeMax: 0.80, S: 5, cols: [PALETTE.rock, PALETTE.rockDark, PALETTE.rockWarm] },
  { hFrac: 0.18, shapeMax: 0.63, S: 6, cols: [PALETTE.rockDark, PALETTE.rock, 0x7a6a5f] },
  { hFrac: 0.19, shapeMax: 0.44, S: 7, cols: [PALETTE.rockDark, 0x564d52, PALETTE.rock] },
  { hFrac: 0.19, shapeMax: 0.26, S: 8, cols: [0x534b51, PALETTE.rockDark] },
  { hFrac: 0.18, shapeMax: 0.11, S: 8, cols: [PALETTE.rockDark, 0x494249] },
];

function boxInsideIsland(isl, cx, cz, half) {
  return isInIsland(isl, cx, cz)
    && isInIsland(isl, cx + half, cz) && isInIsland(isl, cx - half, cz)
    && isInIsland(isl, cx, cz + half) && isInIsland(isl, cx, cz - half)
    && isInIsland(isl, cx + half * 0.72, cz + half * 0.72)
    && isInIsland(isl, cx - half * 0.72, cz + half * 0.72)
    && isInIsland(isl, cx + half * 0.72, cz - half * 0.72)
    && isInIsland(isl, cx - half * 0.72, cz - half * 0.72);
}

// Bridge spans that floating debris must stay clear of (low arch/rope decks).
const BRIDGE_LINES = [
  { x1: -82.4, z1: 0, x2: -89.5, z2: 0 },
  { x1: 85.9, z1: 7.6, x2: 90.6, z2: 7.6 },
  { x1: 36.0, z1: 62.2, x2: 47.2, z2: 81.2 },
];

function distToSegment(px, pz, s) {
  const dx = s.x2 - s.x1, dz = s.z2 - s.z1;
  const t = clamp(((px - s.x1) * dx + (pz - s.z1) * dz) / (dx * dx + dz * dz), 0, 1);
  return Math.hypot(px - (s.x1 + dx * t), pz - (s.z1 + dz * t));
}

/** Distance from island centre to the coastline along angle `a`. */
function rimRadius(isl, a) {
  const c = Math.cos(a), s = Math.sin(a);
  let lo = 0, hi = Math.max(isl.rx, isl.rz) * 1.25;
  for (let i = 0; i < 14; i++) {
    const mid = (lo + hi) * 0.5;
    if (islandShape(isl, isl.cx + c * mid, isl.cz + s * mid) <= 1.0) lo = mid;
    else hi = mid;
  }
  return lo;
}

/** Underside depth (world Y) of the lowest strata band covering shape radius `sh`. */
function undersideY(isl, sh) {
  const D = -isl.bottom - 0.5;
  let yTop = -0.5;
  for (const band of UNDERSIDE_BANDS) {
    if (sh > band.shapeMax) break;
    yTop -= band.hFrac * D;
  }
  return yTop;
}

function emitUnderside(ctx, isl) {
  const solid = ctx.batches.solid;
  const seed = ctx.islandSeeds.get(isl.id);
  const D = -isl.bottom - 0.5;
  const sizeScale = isl.id === 'main' ? 1 : isl.id === 'lantern' ? 0.62 : 0.82;
  let yTop = -0.5;
  for (let bi = 0; bi < UNDERSIDE_BANDS.length; bi++) {
    const band = UNDERSIDE_BANDS[bi];
    const h = band.hFrac * D;
    const cy = yTop - h * 0.5;
    const S = Math.max(2.6, band.S * sizeScale);
    const half = S * 0.5;
    const i0 = Math.floor(-isl.rx / S) - 1, i1 = Math.ceil(isl.rx / S) + 1;
    const j0 = Math.floor(-isl.rz / S) - 1, j1 = Math.ceil(isl.rz / S) + 1;
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const cx = isl.cx + i * S;
        const cz = isl.cz + j * S;
        if (!isInIsland(isl, cx, cz)) continue;
        const sh = islandShape(isl, cx, cz);
        if (sh > band.shapeMax) continue;
        if (!boxInsideIsland(isl, cx, cz, half * 0.86)) continue;
        const hh = hash2(Math.round(cx * 3), Math.round(cz * 5), seed + bi * 131);
        let c = band.cols[Math.floor(hh * band.cols.length) % band.cols.length];
        c = shadeHex(c, 0.9 + 0.18 * hash2(Math.round(cx), Math.round(cz), seed + 7));
        solid.add(cx, cy, cz, S, h, S, c);
      }
    }
    yTop -= h;
  }

  // Hanging roots, moss vines and a few glow crystals along the rim
  const map = ctx.groundMaps.get(isl.id);
  const cells = [];
  for (const key of map.keys()) {
    const ix = Math.floor(key / 2048) - 512;
    const iz = (key % 2048) - 512;
    const sh = islandShape(isl, ix, iz);
    if (sh > 0.84 && sh < 0.975) cells.push([ix, iz, sh]);
  }
  const rootCount = isl.id === 'main' ? 94 : isl.id === 'lantern' ? 10 : 32;
  for (let k = 0; k < rootCount && cells.length; k++) {
    const idx = Math.floor(hash2(k * 13 + 1, k * 7 + 3, seed + 23) * cells.length) % cells.length;
    const [ix, iz, sh] = cells[idx];
    const h = hash2(ix, iz, seed + 41);
    const x = ix + (hash2(ix, iz, seed + 43) - 0.5) * 0.5;
    const z = iz + (hash2(ix, iz, seed + 47) - 0.5) * 0.5;
    if (k % 3 === 0) {
      // brown root
      const len = 1.6 + h * 3.2;
      solid.add(x, -0.5 - len * 0.5, z, 0.34, len, 0.34, mixHex(PALETTE.soil, PALETTE.bark || 0x6b4a32, 0.5));
    } else {
      // green moss / vine
      const len = 1.2 + h * 3.0;
      solid.add(x, -0.5 - len * 0.5, z, 0.46, len, 0.46, mixHex(PALETTE.cliffMoss, PALETTE.foliageDark, h));
      if (h > 0.55) solid.add(x - 0.25, -0.5 - len - 0.45, z + 0.2, 0.4, 0.9, 0.4, PALETTE.foliageDark);
    }
  }
  // Stalactite stalagmite clusters hanging under the strata bands
  const stCount = isl.id === 'main' ? 26 : isl.id === 'lantern' ? 4 : 8;
  for (let k = 0; k < stCount; k++) {
    const a = hash2(k * 17 + 5, k * 11 + 2, seed + 311) * Math.PI * 2;
    const sh = 0.5 + hash2(k * 5 + 1, k * 3 + 7, seed + 313) * 0.34;
    const x = isl.cx + Math.cos(a) * isl.rx * sh;
    const z = isl.cz + Math.sin(a) * isl.rz * sh;
    if (ctx.waterfalls.some((f) => Math.hypot(f.x - x, f.z - z) < 4.5)) continue;
    let y = undersideY(isl, sh) + 0.7;
    const len = 1.2 + hash2(k, 9, seed + 317) * 1.5;
    let w = 1.15 + hash2(k, 13, seed + 319) * 0.85;
    const tint = hash2(k, 19, seed + 321);
    for (let s = 0; s < 3; s++) {
      const hh = len * (s === 0 ? 0.45 : s === 1 ? 0.33 : 0.22);
      const col = mixHex(PALETTE.rockDark, s === 2 && tint > 0.6 ? PALETTE.cliffMoss : 0x4b4349, tint * 0.35);
      solid.base(x, y - hh, z, w, hh, w, col);
      y -= hh;
      w *= 0.58;
    }
  }

  // Irregular rock / moss fringe just under the top strata shelf
  const fringeCount = isl.id === 'main' ? 34 : isl.id === 'lantern' ? 6 : 11;
  for (let k = 0; k < fringeCount; k++) {
    const a = hash2(k * 13 + 7, k * 5 + 3, seed + 331) * Math.PI * 2;
    const sh = 0.83 + hash2(k * 3 + 2, k * 7 + 1, seed + 333) * 0.09;
    const x = isl.cx + Math.cos(a) * isl.rx * sh;
    const z = isl.cz + Math.sin(a) * isl.rz * sh;
    const hsh = hash2(k * 7 + 4, k * 11 + 6, seed + 337);
    const col = hsh < 0.42 ? PALETTE.cliffMoss : hsh < 0.74 ? PALETTE.rockWarm : PALETTE.rockDark;
    const w = 1.3 + hsh * 1.1;
    solid.base(x, undersideY(isl, 0.9) - 0.2, z, w, 0.55 + hsh * 0.7, w * 0.9, col);
  }

  // Glowing crystals embedded in the lower rock, visible from below at dusk
  if (isl.id === 'main' || isl.id === 'aerie' || isl.id === 'blossom') {
    const n = isl.id === 'main' ? 5 : 2;
    for (let k = 0; k < n; k++) {
      const a = hash2(k * 5 + 3, k * 9 + 1, seed + 77) * Math.PI * 2;
      const rr = 0.5 + 0.18 * hash2(k, 3, seed + 79);
      const x = isl.cx + Math.cos(a) * isl.rx * rr;
      const z = isl.cz + Math.sin(a) * isl.rz * rr;
      const y = -0.5 - D * (0.4 + 0.25 * hash2(k, 7, seed + 81));
      ctx.batches.glow.add(x, y, z, 0.7, 0.7, 0.7, mixHex(PALETTE.neonCyan, PALETTE.water, 0.4), 0, 0.95);
      solid.add(x, y - 0.5, z, 0.45, 1.6, 0.45, PALETTE.rockDark);
    }
  }
}

// Small rock chunks floating just off the rims, beneath the island shelves.
// Kept above y = -16 and clear of bridges / waterfalls; cloud puffs live at
// r >= 192 and below y = -22.5, so nothing here touches the cloud deck.
function emitFloatingRocks(ctx, isl) {
  const solid = ctx.batches.solid;
  const seed = ctx.islandSeeds.get(isl.id);
  const target = isl.id === 'main' ? 8 : isl.id === 'lantern' ? 2 : 4;
  const rockCols = [PALETTE.rockWarm, PALETTE.rock, 0x9d8b7a, PALETTE.rockDark];
  let placed = 0;
  for (let k = 0; k < target * 3 && placed < target; k++) {
    const a = (k * 0.61803 + 0.21) * Math.PI * 2 + (hash2(k * 7 + 1, 3, seed + 411) - 0.5) * 0.5;
    const rim = rimRadius(isl, a);
    const out = 2.4 + hash2(k * 3 + 2, 5, seed + 413) * 4.0;
    const x = isl.cx + Math.cos(a) * (rim + out);
    const z = isl.cz + Math.sin(a) * (rim + out);
    const main = 1.5 + hash2(k, 9, seed + 419) * 1.1;
    // sky-bridge piers drop from the elevated track into the cloud sea, so keep
    // debris clear of the rail corridor footprint too.
    if (nearestTrack(x, z).dist < TRACK_CLEAR_RADIUS + 0.8 + main * 0.75) continue;
    if (BRIDGE_LINES.some((s) => distToSegment(x, z, s) < 7.5 + main * 0.5)) continue;
    if (ctx.waterfalls.some((f) => Math.hypot(f.x - x, f.z - z) < 5.0)) continue;
    const y = -(3.2 + hash2(k * 5 + 4, 7, seed + 417) * 9.5) * (isl.id === 'lantern' ? 0.62 : 1);
    const tint = hash2(k * 3, 11, seed + 421);
    const col = rockCols[Math.floor(hash2(k, 13, seed + 423) * rockCols.length) % rockCols.length];
    // main chunk with a mossy crown
    solid.add(x, y, z, main * 1.25, main * 0.8, main, shadeHex(col, 0.92 + 0.16 * tint), a * 0.3);
    solid.add(x + 0.15, y + main * 0.36, z - 0.12, main * 0.95, 0.34, main * 0.8, tint > 0.35 ? PALETTE.cliffMoss : PALETTE.rockWarm, a * 0.3);
    // satellite debris orbiting the chunk, one with a trailing vine
    const sats = 2 + Math.floor(hash2(k, 17, seed + 427) * 2);
    for (let s = 0; s < sats; s++) {
      const sa = a + (hash2(k * 5 + s, 19, seed + 429) - 0.5) * 2.2;
      const sr = main * (0.85 + 0.7 * hash2(k * 7 + s, 23, seed + 431));
      const ss = 0.45 + 0.6 * hash2(k * 11 + s, 29, seed + 433);
      const sy = (s === 0 ? -0.45 - hash2(k, 31, seed + 435) * 0.8 : 0.55 + hash2(k, 37, seed + 437) * 0.6) * main * 0.7;
      const cc = rockCols[Math.floor(hash2(k * 3 + s, 41, seed + 439) * rockCols.length) % rockCols.length];
      const sx = x + Math.cos(sa) * sr * 0.55;
      const sz = z + Math.sin(sa) * sr * 0.55;
      solid.add(sx, y + sy, sz, ss, ss * 0.85, ss, shadeHex(cc, 0.9 + 0.2 * tint), sa);
      if (s === 0 && tint > 0.35) {
        const vl = 0.7 + tint * 1.2;
        solid.add(sx, y + sy - ss * 0.42 - vl * 0.5, sz, 0.2, vl, 0.2, mixHex(PALETTE.cliffMoss, PALETTE.foliageDark, tint));
      }
    }
    placed++;
  }
}

export function buildIslands(ctx) {
  for (const isl of ctx.islands) {
    initMap(ctx, isl);
  }
  for (const isl of ctx.islands) {
    paintWaterFeatures(ctx, isl);
  }
  for (const isl of ctx.islands) {
    paintStationPlazas(ctx, isl);
    paintPlazas(ctx, isl);
    paintPaths(ctx, isl);
    paintGardens(ctx, isl);
  }
  for (const isl of ctx.islands) {
    emitGroundTiles(ctx, isl);
    emitUnderside(ctx, isl);
    emitFloatingRocks(ctx, isl);
  }
  return ctx.waterfalls;
}
