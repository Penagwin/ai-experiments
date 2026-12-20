// Shared voxel batching, determinism and placement helpers for the city builder.
// Pure data collection: no DOM / WebGL access here so everything is Node-safe.

import {
  ISLANDS, STATIONS, STATION_CLEAR_RADIUS, TRACK_CLEAR_RADIUS,
  nearestTrack, stationPosition, isInIsland, islandShape, PALETTE,
} from '../../layout.js';
import { mulberry32, hash2, mixHex, shadeHex, clamp } from '../../shared/utils.js';

export const T_GRASS = 0;
export const T_PATH = 1;
export const T_PLAZA = 2;
export const T_WATER = 3;
export const T_GARDEN = 4;
export const T_SAND = 5;

/** Parallel-array box collector. One Batch becomes one InstancedMesh. */
export class Batch {
  constructor(name) {
    this.name = name;
    this.x = [];
    this.y = [];
    this.z = [];
    this.sx = [];
    this.sy = [];
    this.sz = [];
    this.c = [];
    this.yaw = [];
    this.k = [];
  }

  /** Centre based box. */
  add(x, y, z, sx, sy, sz, c, yaw = 0, k = 1) {
    this.x.push(x);
    this.y.push(y);
    this.z.push(z);
    this.sx.push(sx);
    this.sy.push(sy);
    this.sz.push(sz);
    this.c.push(c);
    this.yaw.push(yaw);
    this.k.push(k);
  }

  /** Bottom based box (y = bottom face). */
  base(x, yb, z, sx, sy, sz, c, yaw = 0, k = 1) {
    this.add(x, yb + sy * 0.5, z, sx, sy, sz, c, yaw, k);
  }

  get count() {
    return this.x.length;
  }
}

export function ckey(ix, iz) {
  return (ix + 512) * 2048 + (iz + 512);
}

export function createContext(options = {}) {
  const seed = (options.seed ?? 0x51a7c0de) >>> 0;
  const islands = (options.layout && options.layout.ISLANDS) || ISLANDS;
  const stations = (options.layout && options.layout.STATIONS) || STATIONS;
  const rng = mulberry32(seed);
  const ctx = {
    seed,
    rng,
    islands,
    stations,
    batches: {
      ground: new Batch('ground'),
      solid: new Batch('solid'),
      detail: new Batch('detail'),
      foliage: new Batch('foliage'),
      glow: new Batch('glow'),
      neon: new Batch('neon'),
      water: new Batch('water'),
    },
    groundMaps: new Map(),
    islandSeeds: new Map(),
    reserveGrids: new Map(),
    buildings: [],
    keepouts: [],
    colliders: [],
    landmarks: [],
    flags: [],
    turbines: [],
    clocks: [],
    waterfalls: [],
    beacons: [],
    treePoints: [],
    lampPoints: [],
    counts: { landmarks: 0, terraces: 0, trees: 0, lamps: 0, people: 0, stalls: 0 },
  };
  for (const isl of islands) {
    ctx.islandSeeds.set(isl.id, Math.floor(hash2(isl.rx * 13 + 3, isl.rz * 7 + 11, seed) * 0xffffffff));
  }
  return ctx;
}

export function islandById(ctx, id) {
  return ctx.islands.find((i) => i.id === id);
}

export function getIslandMap(ctx, isl) {
  return ctx.groundMaps.get(isl.id);
}

export function cellTypeAt(ctx, isl, ix, iz) {
  const map = ctx.groundMaps.get(isl.id);
  return map ? map.get(ckey(ix, iz)) : undefined;
}

/** Ground cell type at a world XZ point (cells are centred on integers). */
export function worldCellType(ctx, isl, x, z) {
  return cellTypeAt(ctx, isl, Math.round(x), Math.round(z));
}

// ---------------------------------------------------------------------------
// Exact rail/station reserve distance cache, sampled on the integer grid.
// Positive values are margin outside the reserve, negative inside.
// ---------------------------------------------------------------------------
export function buildReserveGrid(ctx, isl) {
  let g = ctx.reserveGrids.get(isl.id);
  if (g) return g;
  const x0 = Math.floor(isl.cx - isl.rx - 3);
  const x1 = Math.ceil(isl.cx + isl.rx + 3);
  const z0 = Math.floor(isl.cz - isl.rz - 3);
  const z1 = Math.ceil(isl.cz + isl.rz + 3);
  const w = x1 - x0 + 1;
  const h = z1 - z0 + 1;
  const data = new Float32Array(w * h);
  for (let z = z0; z <= z1; z++) {
    for (let x = x0; x <= x1; x++) {
      let d = nearestTrack(x, z).dist - TRACK_CLEAR_RADIUS;
      for (const st of ctx.stations) {
        const p = stationPosition(st.id);
        const dd = Math.hypot(p.x - x, p.z - z) - STATION_CLEAR_RADIUS;
        if (dd < d) d = dd;
      }
      data[(z - z0) * w + (x - x0)] = d;
    }
  }
  g = { x0, z0, x1, z1, w, h, data };
  ctx.reserveGrids.set(isl.id, g);
  return g;
}

export function reserveMargin(ctx, isl, x, z) {
  const g = buildReserveGrid(ctx, isl);
  const ix = clamp(Math.round(x) - g.x0, 0, g.w - 1);
  const iz = clamp(Math.round(z) - g.z0, 0, g.h - 1);
  return g.data[iz * g.w + ix];
}

export function rectReserveOk(ctx, isl, minX, maxX, minZ, maxZ, extra) {
  const g = buildReserveGrid(ctx, isl);
  const xa = clamp(Math.ceil(minX) - g.x0, 0, g.w - 1);
  const xb = clamp(Math.floor(maxX) - g.x0, 0, g.w - 1);
  const za = clamp(Math.ceil(minZ) - g.z0, 0, g.h - 1);
  const zb = clamp(Math.floor(maxZ) - g.z0, 0, g.h - 1);
  if (xa > xb || za > zb) {
    const cx = clamp(Math.round((minX + maxX) / 2) - g.x0, 0, g.w - 1);
    const cz = clamp(Math.round((minZ + maxZ) / 2) - g.z0, 0, g.h - 1);
    return g.data[cz * g.w + cx] >= extra;
  }
  for (let z = za; z <= zb; z++) {
    const row = z * g.w;
    for (let x = xa; x <= xb; x++) {
      if (g.data[row + x] < extra) return false;
    }
  }
  return true;
}

// ---------------------------------------------------------------------------
// Keepouts & colliders
// ---------------------------------------------------------------------------
export function addKeepoutCircle(ctx, x, z, r) {
  ctx.keepouts.push({ type: 'circle', x, z, r });
}

export function addKeepoutRect(ctx, x0, z0, x1, z1) {
  ctx.keepouts.push({ type: 'rect', x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1) });
}

export function pointInKeepout(ctx, x, z, margin = 0) {
  for (const k of ctx.keepouts) {
    if (k.type === 'circle') {
      if (Math.hypot(x - k.x, z - k.z) < k.r + margin) return true;
    } else if (x > k.x0 - margin && x < k.x1 + margin && z > k.z0 - margin && z < k.z1 + margin) return true;
  }
  return false;
}

export function rectHitsKeepout(ctx, minX, maxX, minZ, maxZ, margin = 0.7) {
  for (const k of ctx.keepouts) {
    if (k.type === 'circle') {
      const dx = Math.max(minX - k.x, 0, k.x - maxX);
      const dz = Math.max(minZ - k.z, 0, k.z - maxZ);
      if (Math.hypot(dx, dz) < k.r + margin) return true;
    } else if (minX < k.x1 + margin && maxX > k.x0 - margin && minZ < k.z1 + margin && maxZ > k.z0 - margin) {
      return true;
    }
  }
  return false;
}

export function pointInBuilding(ctx, x, z, margin = 0) {
  for (const b of ctx.buildings) {
    if (x > b.x0 - margin && x < b.x1 + margin && z > b.z0 - margin && z < b.z1 + margin) return true;
  }
  return false;
}

export function rectHitsBuilding(ctx, minX, maxX, minZ, maxZ, gap = 1.0) {
  for (const b of ctx.buildings) {
    if (minX < b.x1 + gap && maxX > b.x0 - gap && minZ < b.z1 + gap && maxZ > b.z0 - gap) return true;
  }
  return false;
}

export function addBuilding(ctx, isl, info) {
  const b = { island: isl.id, ...info };
  ctx.buildings.push(b);
  if (info.collider !== false) {
    ctx.colliders.push({
      minX: b.x0, maxX: b.x1,
      minY: info.minY ?? 0.5, maxY: b.top,
      minZ: b.z0, maxZ: b.z1,
      tag: b.tag || b.kind || 'building',
    });
  }
  if (info.landmark) {
    ctx.counts.landmarks += 1;
    ctx.landmarks.push(b);
  }
  return b;
}

export function addCollider(ctx, minX, maxX, minY, maxY, minZ, maxZ, tag) {
  ctx.colliders.push({ minX, maxX, minY, maxY, minZ, maxZ, tag });
}

// ---------------------------------------------------------------------------
// Height caps from CONTRACT.md
// ---------------------------------------------------------------------------
export function heightCap(ctx, isl, cx, cz, halfDiag) {
  if (isl.id !== 'main') {
    // satellite islands / islet: regular buildings <= 30 (antenna 33); one landmark may reach 35
    return { top: 30, antenna: 33, landmark: 35 };
  }
  const rMax = Math.hypot(cx, cz) + halfDiag;
  if (rMax < 15.8) return { top: 88, antenna: 88, landmark: 88 };
  if (rMax < 60) return { top: 40, antenna: 43, landmark: 43 };
  if (rMax <= 90) return { top: 30, antenna: 33, landmark: 33 };
  return { top: 30, antenna: 33, landmark: 33 };
}

// ---------------------------------------------------------------------------
// Placement predicates
// ---------------------------------------------------------------------------
/** All ground cells whose centres fall inside the rectangle must be grass. */
export function rectGroundIsGrass(ctx, isl, minX, maxX, minZ, maxZ) {
  const map = ctx.groundMaps.get(isl.id);
  if (!map) return false;
  const ix0 = Math.ceil(minX - 1e-6);
  const ix1 = Math.floor(maxX + 1e-6);
  const iz0 = Math.ceil(minZ - 1e-6);
  const iz1 = Math.floor(maxZ + 1e-6);
  for (let iz = iz0; iz <= iz1; iz++) {
    for (let ix = ix0; ix <= ix1; ix++) {
      if (map.get(ckey(ix, iz)) !== T_GRASS) return false;
    }
  }
  return true;
}

/** Footprint sanity: on the island with margin and clear of rail reserve / keepouts / buildings. */
export function canPlaceBuilding(ctx, isl, cx, cz, hw, hd, opts = {}) {
  const gap = opts.gap ?? 1.0;
  const extra = opts.reserveExtra ?? 1.25;
  const edgeInset = opts.edgeInset ?? 2.35;
  const minX = cx - hw, maxX = cx + hw, minZ = cz - hd, maxZ = cz + hd;
  // island silhouette: check footprint boundary + interior samples
  const xs = [minX, cx, maxX];
  const zs = [minZ, cz, maxZ];
  for (const x of xs) for (const z of zs) {
    if (!isInIsland(isl, x, z, -edgeInset)) return false;
  }
  if (!rectReserveOk(ctx, isl, minX, maxX, minZ, maxZ, extra)) return false;
  if (rectHitsKeepout(ctx, minX, maxX, minZ, maxZ, opts.keepoutMargin ?? 0.7)) return false;
  if (opts.ignoreBuildings !== true && rectHitsBuilding(ctx, minX, maxX, minZ, maxZ, gap)) return false;
  if (opts.requireGrass !== false) {
    const gx0 = cx - hw + 0.35, gx1 = cx + hw - 0.35, gz0 = cz - hd + 0.35, gz1 = cz + hd - 0.35;
    if (!rectGroundIsGrass(ctx, isl, gx0, gx1, gz0, gz1)) return false;
  }
  return true;
}

/** Free spot for props / trees / people. */
export function isPropSpotFree(ctx, isl, x, z, radius, opts = {}) {
  const inset = opts.islandInset ?? 1.4;
  if (!isInIsland(isl, x, z, -inset)) return false;
  if (reserveMargin(ctx, isl, x, z) < radius + (opts.reserveExtra ?? 0.8)) return false;
  if (pointInKeepout(ctx, x, z, opts.keepoutMargin ?? radius * 0.55)) return false;
  if (pointInBuilding(ctx, x, z, opts.buildingMargin ?? radius * 0.6)) return false;
  if (opts.allowedCells) {
    const t = worldCellType(ctx, isl, x, z);
    if (!opts.allowedCells.includes(t)) return false;
  }
  return true;
}

// ---------------------------------------------------------------------------
// Color utilities (hex in, hex out)
// ---------------------------------------------------------------------------
export function jitter(hex, h, amount = 0.08) {
  return shadeHex(hex, 1 - amount + amount * 2 * h);
}

export function mix3(a, b, c, t) {
  // t in [0,1]: a->b for t<0.5, b->c for t>0.5
  return t < 0.5 ? mixHex(a, b, t * 2) : mixHex(b, c, (t - 0.5) * 2);
}

/** Position on one of a box's four facades. side: 0=+z(south) 1=-z(north) 2=+x(east) 3=-x(west). */
export function facadePos(cx, cz, w, d, side, along, out) {
  if (side === 0) return [cx + along, cz + d * 0.5 + out];
  if (side === 1) return [cx + along, cz - d * 0.5 - out];
  if (side === 2) return [cx + w * 0.5 + out, cz + along];
  return [cx - w * 0.5 - out, cz + along];
}

/** Add a box attached to a facade; along = offset along the wall, out = distance outward. */
export function addFacadeBox(ctx, batchName, cx, cz, w, d, side, along, yCenter, out, boxAlong, boxH, boxOut, color, yaw = 0, k = 1) {
  const [x, z] = facadePos(cx, cz, w, d, side, along, out);
  const sx = side < 2 ? boxAlong : boxOut;
  const sz = side < 2 ? boxOut : boxAlong;
  ctx.batches[batchName].add(x, yCenter, z, sx, boxH, sz, color, yaw, k);
}

export const COLORS = {
  warmWalls: [PALETTE.cream, PALETTE.limestone, PALETTE.sandstone, PALETTE.terracotta, PALETTE.coral, PALETTE.blush, PALETTE.ochre, PALETTE.cream, PALETTE.limestone],
  coolWalls: [PALETTE.teal, PALETTE.turquoise, PALETTE.navy, PALETTE.cobalt, PALETTE.slate],
  roofs: [PALETTE.roofRed, PALETTE.roofBlue, PALETTE.roofGreen, PALETTE.copperVerdigris, PALETTE.teal, PALETTE.terracotta, PALETTE.slate],
  trims: [PALETTE.cream, PALETTE.limestone, PALETTE.charcoal, PALETTE.navy, PALETTE.gold],
  awnings: [
    [PALETTE.coral, PALETTE.cream],
    [PALETTE.teal, PALETTE.cream],
    [PALETTE.gold, PALETTE.terracotta],
    [PALETTE.blush, PALETTE.cream],
    [PALETTE.roofBlue, PALETTE.cream],
    [PALETTE.roofGreen, PALETTE.gold],
  ],
  glowWarm: [PALETTE.windowLit, PALETTE.windowWarm, 0xffe3a0],
  glowCool: [PALETTE.windowCool, 0xc8f0ff],
  neon: [PALETTE.neonPink, PALETTE.neonCyan, PALETTE.neonLime, PALETTE.gold],
  glass: [0x2c3e58, 0x35506b, 0x24344a],
  clothes: [PALETTE.coral, PALETTE.teal, PALETTE.gold, PALETTE.navy, PALETTE.blush, PALETTE.cream, PALETTE.foliage, PALETTE.roofBlue, PALETTE.neonPink, 0x8a63c9],
  skins: [0xf2c9a0, 0xe0a878, 0xc98b62, 0x8c5a3c, 0xf7dcc0],
};
