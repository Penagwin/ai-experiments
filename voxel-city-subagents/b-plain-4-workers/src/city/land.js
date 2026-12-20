// Landmass, rock strata, water basins and ground props for AURELIA.
// All geometry is emitted into batches owned by the city context.

import { glow, mixColor } from '../core/voxel.js';
import {
  ISLANDS,
  ISLAND_BY_ID,
  PALETTE,
  WATERFALLS,
  rectHitsReserved,
} from '../core/layout.js';
import { hash, hash3, RNG } from '../core/utils.js';

const ROCK_STRATA = [
  PALETTE.stone,
  mixColor(PALETTE.stone, PALETTE.mauve, 0.45),
  mixColor(PALETTE.slate, PALETTE.plum, 0.42),
  PALETTE.mauve,
  mixColor(PALETTE.sand, PALETTE.brick, 0.42),
  mixColor(PALETTE.rust, PALETTE.brick, 0.45),
  mixColor(PALETTE.plum, PALETTE.ink, 0.35),
  mixColor(PALETTE.slate, PALETTE.ink, 0.3),
  mixColor(PALETTE.ink, PALETTE.plum, 0.4),
];

const ISLAND_TOP_COLORS = {
  central: mixColor(PALETTE.sand, PALETTE.stone, 0.38),
  east: mixColor(PALETTE.plum, PALETTE.slate, 0.48),
  south: mixColor(PALETTE.sand, PALETTE.cream, 0.32),
  west: mixColor(PALETTE.grass, PALETTE.moss, 0.45),
};

const MOIST_RIM_COLORS = {
  central: mixColor(PALETTE.grass, PALETTE.stone, 0.5),
  east: mixColor(PALETTE.plum, PALETTE.stone, 0.4),
  south: mixColor(PALETTE.moss, PALETTE.sand, 0.4),
  west: mixColor(PALETTE.grass, PALETTE.moss, 0.3),
};

const LAYER_WEIGHTS = [1.2, 1.8, 2.6, 3.4, 4.0, 4.4, 4.2, 3.6, 2.8, 2.2];
const LAYER_FRACTIONS = [1.0, 0.985, 0.94, 0.87, 0.77, 0.65, 0.52, 0.39, 0.26, 0.14];
const BASE_DEPTH = LAYER_WEIGHTS.reduce((a, b) => a + b, 0); // 30.2

const CRYSTAL_GLOWS = [
  glow(PALETTE.neonCyan, 1.25),
  glow(PALETTE.neonPink, 1.15),
  glow(PALETTE.neonViolet, 1.1),
  glow(PALETTE.neonAmber, 1.2),
];

const WATER_COLORS = {
  deep: '#1c5f7a',
  mid: '#2a8ca6',
  light: '#44b4c4',
  gleam: '#7fe0e6',
  foam: glow('#b8fbff', 1.15),
};

const LEAF_COLORS = [PALETTE.leaf, PALETTE.grass, PALETTE.pine, PALETTE.moss];
const BLOSSOM_COLORS = [PALETTE.blossom, mixColor(PALETTE.blossom, PALETTE.cream, 0.4), mixColor(PALETTE.blossom, PALETTE.mauve, 0.35)];

function addRock(ctx, island, x, y, z, w, h, d, color, opts = {}) {
  const low = island.lowestY;
  const top = island.center[1];
  let y0 = y;
  let y1 = y + h;
  if (y1 > top + 1e-6) y1 = top;
  if (y0 < low) y0 = low;
  const hh = y1 - y0;
  if (hh <= 0.02) return;
  ctx.rock.addBox(x, y0, z, w, hh, d, color, opts);
}

function nearWaterfall(islandId, x, z, margin) {
  if (islandId === 'central') return false;
  const island = ISLAND_BY_ID[islandId];
  for (const wf of WATERFALLS) {
    // Match the waterfall to the satellite by horizontal rim proximity.
    if (Math.hypot(wf.x - island.center[0], wf.z - island.center[2]) > 40) continue;
    if (Math.hypot(wf.x - x, wf.z - z) < margin) return true;
  }
  return false;
}

function buildIsland(ctx, island, index) {
  const [cx, top, cz] = island.center;
  const [hx, hz] = island.half;
  const depth = top - island.lowestY;
  const scale = depth / BASE_DEPTH;
  const topColor = ISLAND_TOP_COLORS[island.id];
  let yCursor = top;

  for (let i = 0; i < LAYER_WEIGHTS.length; i++) {
    const lh = LAYER_WEIGHTS[i] * scale;
    const y0 = yCursor - lh;
    const frac = LAYER_FRACTIONS[i];
    const w = hx * 2 * frac;
    const d = hz * 2 * frac;
    let ox = 0;
    let oz = 0;
    if (i > 1) {
      const prev = LAYER_FRACTIONS[i - 1];
      const slack = Math.max(0, hx * (prev - frac));
      const slackZ = Math.max(0, hz * (prev - frac));
      ox = (hash3(index + 7, i, 3, 11) * 2 - 1) * Math.min(slack * 0.45, 2.2);
      oz = (hash3(index + 7, i, 5, 13) * 2 - 1) * Math.min(slackZ * 0.45, 2.2);
    }
    const stratum = ROCK_STRATA[(i + index * 3 + Math.floor(hash(index, i) * 3)) % ROCK_STRATA.length];
    const color = i === 0 ? mixColor(PALETTE.stone, PALETTE.slate, 0.35) : stratum;
    ctx.rock.addBox(cx + ox, y0, cz + oz, w, lh, d, color, {
      jitter: 0.09,
      seed: index * 101 + i * 13,
      topColor: i === 0 ? topColor : undefined,
    });

    // Strata band at the layer join for a readable layered cliff.
    if (i > 0) {
      const bandColor = ROCK_STRATA[(i * 2 + index + 4) % ROCK_STRATA.length];
      ctx.rock.addBox(cx + ox, y0 + 0.05, cz + oz, w + 0.14, Math.min(0.34, lh * 0.35), d + 0.14, bandColor, {
        jitter: 0.05,
        seed: index * 101 + i * 13 + 5,
      });
    }

    // Chunky cliff facets along the perimeter (kept inside the plateau footprint).
    if (i >= 1 && i <= 6) {
      const faceX = cx + ox;
      const faceZ = cz + oz;
      const sides = [
        { axis: 'x', sign: 1, len: d, edge: faceX + w / 2, half: w / 2 },
        { axis: 'x', sign: -1, len: d, edge: faceX - w / 2, half: w / 2 },
        { axis: 'z', sign: 1, len: w, edge: faceZ + d / 2, half: d / 2 },
        { axis: 'z', sign: -1, len: w, edge: faceZ - d / 2, half: d / 2 },
      ];
      for (let s = 0; s < 4; s++) {
        const side = sides[s];
        const count = 2;
        for (let k = 0; k < count; k++) {
          const h1 = hash3(index * 31 + i, s * 7 + k, 19, 23);
          const h2 = hash3(index * 31 + i, s * 7 + k, 29, 31);
          if (h1 < 0.22) continue;
          const alongLen = 1.6 + h2 * 2.6;
          const alongSpan = Math.max(0.5, side.len / 2 - alongLen / 2 - 1.4);
          const along = ((s * 2 + k + index) % 3 - 1) * 0.5 * alongSpan + (h1 - 0.5) * alongSpan * 0.6;
          const protrude = 0.28 + h2 * 0.5;
          const fh = lh * (0.45 + h1 * 0.4);
          const fy = y0 + lh * 0.08 + (1 - h1) * lh * 0.25;
          const fc = ROCK_STRATA[(i + s + k + index) % ROCK_STRATA.length];
          if (side.axis === 'x') {
            const px = side.edge + side.sign * (protrude / 2 - 0.05);
            const xBound = cx + side.sign * hx;
            // Clamp so facets never cross the plateau rim.
            const cxBox = side.sign > 0 ? Math.min(px, xBound - 0.35 - 0.1) : Math.max(px, xBound + 0.35 + 0.1);
            ctx.rock.addBox(cxBox, fy, faceZ + along, protrude, fh, alongLen, fc, {
              jitter: 0.08,
              seed: index * 997 + i * 37 + s * 7 + k,
            });
          } else {
            const pz = side.edge + side.sign * (protrude / 2 - 0.05);
            const zBound = cz + side.sign * hz;
            const czBox = side.sign > 0 ? Math.min(pz, zBound - 0.35 - 0.1) : Math.max(pz, zBound + 0.35 + 0.1);
            ctx.rock.addBox(faceX + along, fy, czBox, alongLen, fh, protrude, fc, {
              jitter: 0.08,
              seed: index * 997 + i * 37 + s * 7 + k,
            });
          }
        }
      }
    }

    yCursor = y0;
  }

  // Ensure the tip reaches exactly the lowest allowed point.
  const tipColor = ROCK_STRATA[7];
  ctx.rock.addBox(cx, island.lowestY, cz, hx * 0.16, 0.7, hz * 0.16, tipColor, {
    jitter: 0.06,
    seed: index * 131 + 5,
  });

  // Mossy rim band just under the top edge (segmented for a chunky read).
  const rimColor = MOIST_RIM_COLORS[island.id];
  const rimY = top - 0.62;
  const rimH = 0.55;
  const segs = 6;
  for (let s = 0; s < 4; s++) {
    for (let k = 0; k < segs; k++) {
      if (hash3(index + 3, s, k, 41) < 0.3) continue;
      const f = (k + 0.5) / segs;
      const len = (s < 2 ? hz : hx) * 2 / segs;
      const middle = (f - 0.5) * (s < 2 ? hz : hx) * 2;
      let x;
      let z;
      let w;
      let d;
      if (s === 0) {
        x = cx + hx + 0.06;
        z = cz + middle;
        w = 0.22;
        d = len - 0.5;
      } else if (s === 1) {
        x = cx - hx - 0.06;
        z = cz + middle;
        w = 0.22;
        d = len - 0.5;
      } else if (s === 2) {
        x = cx + middle;
        z = cz + hz + 0.06;
        w = len - 0.5;
        d = 0.22;
      } else {
        x = cx + middle;
        z = cz - hz - 0.06;
        w = len - 0.5;
        d = 0.22;
      }
      const rect = { minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 };
      if (rectHitsReserved(rect.minX, rect.maxX, rect.minZ, rect.maxZ, 0.8)) continue;
      if (nearWaterfall(island.id, x, z, 3.2)) continue;
      ctx.rock.addBox(x, rimY, z, w, rimH, d, rimColor, {
        jitter: 0.1,
        seed: index * 211 + s * 17 + k,
      });
    }
  }

  // Attached rim rock shelves below top - 6, reaching inward into the cliff so
  // they read as chunky overhangs rather than floating debris. Protrusion stays
  // within 5m of the plateau edge.
  const chunkSeed = 9100 + index * 97;
  const inwardBase = Math.max(3.4, Math.max(hx, hz) * 0.18 + 1.2);
  for (let s = 0; s < 4; s++) {
    const slots = [-0.62, -0.3, 0.0, 0.3, 0.62];
    for (let k = 0; k < slots.length; k++) {
      const h = hash3(chunkSeed, s, k, 7);
      if (h < 0.48) continue;
      const frac = slots[k];
      const outward = 1.35 + hash3(chunkSeed, s + 3, k, 9) * 1.15; // beyond rim, max ~2.5
      const depthIn = inwardBase * (0.82 + hash3(chunkSeed, s + 9, k, 11) * 0.36);
      const span = depthIn + outward;
      const alongW = 2.6 + h * 1.9;
      const thick = 2.5 + hash3(chunkSeed, s + 17, k, 13) * 1.5;
      const yTop = top - 6.3;
      const along = (s < 2 ? hz : hx) - 2.6;
      const alongMid = frac * along;
      let x;
      let z;
      let w;
      let d;
      if (s === 0) {
        x = cx + hx + outward - span / 2;
        z = cz + alongMid;
        w = span;
        d = alongW;
      } else if (s === 1) {
        x = cx - hx - outward + span / 2;
        z = cz + alongMid;
        w = span;
        d = alongW;
      } else if (s === 2) {
        x = cx + alongMid;
        z = cz + hz + outward - span / 2;
        w = alongW;
        d = span;
      } else {
        x = cx + alongMid;
        z = cz - hz - outward + span / 2;
        w = alongW;
        d = span;
      }
      const rect = { minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 };
      if (rectHitsReserved(rect.minX, rect.maxX, rect.minZ, rect.maxZ, 0.8)) continue;
      const cxOut = s === 0 ? cx + hx + outward : s === 1 ? cx - hx - outward : null;
      const czOut = s === 2 ? cz + hz + outward : s === 3 ? cz - hz - outward : null;
      if (s < 2 && Math.abs(cxOut - cx) - hx > 4.3) continue;
      if (s >= 2 && Math.abs(czOut - cz) - hz > 4.3) continue;
      const edgeMid = s < 2 ? cx + (s === 0 ? hx : -hx) : cz + (s === 2 ? hz : -hz);
      if (nearWaterfall(island.id, s === 2 ? x : edgeMid, s < 2 ? edgeMid : z, 5.5)) continue;
      const baseColor = ROCK_STRATA[(s * 2 + k + index) % ROCK_STRATA.length];
      const topColor = h > 0.72 ? MOIST_RIM_COLORS[island.id] : undefined;
      ctx.rock.addBox(x, yTop - thick, z, w, thick, d, baseColor, {
        jitter: 0.1,
        seed: chunkSeed + s * 13 + k,
        topColor,
      });
      // Secondary lower shelf, pulled inward so it overlaps the tapered underbelly.
      const lowerIn = depthIn + Math.max(hx, hz) * 0.12 + 0.8;
      const lowerOut = outward * 0.62;
      const lowerSpan = lowerIn + lowerOut;
      const lowerH = thick * 0.72;
      const lowerAlongW = alongW * 0.74;
      const lowerY = yTop - thick - lowerH + 0.5;
      let lx;
      let lz;
      let lw;
      let ld;
      if (s === 0) {
        lx = cx + hx + lowerOut - lowerSpan / 2;
        lz = cz + alongMid + 0.25;
        lw = lowerSpan;
        ld = lowerAlongW;
      } else if (s === 1) {
        lx = cx - hx - lowerOut + lowerSpan / 2;
        lz = cz + alongMid - 0.25;
        lw = lowerSpan;
        ld = lowerAlongW;
      } else if (s === 2) {
        lx = cx + alongMid - 0.25;
        lz = cz + hz + lowerOut - lowerSpan / 2;
        lw = lowerAlongW;
        ld = lowerSpan;
      } else {
        lx = cx + alongMid + 0.25;
        lz = cz - hz - lowerOut + lowerSpan / 2;
        lw = lowerAlongW;
        ld = lowerSpan;
      }
      addRock(ctx, island, lx, lowerY, lz, lw, lowerH, ld, ROCK_STRATA[(s + k + 4) % ROCK_STRATA.length], {
        jitter: 0.1,
        seed: chunkSeed + s * 13 + k + 61,
      });
      // Small top nub on the overhang lip for silhouette break-up.
      if (h > 0.66) {
        const nubOut = outward * 0.5;
        if (s === 0) ctx.rock.addBox(cx + hx + nubOut, yTop - 1.6, cz + alongMid + 0.6, 1.8, 1.7, 1.6, ROCK_STRATA[(k + 1) % ROCK_STRATA.length], { jitter: 0.09, seed: chunkSeed + k + 200 });
        else if (s === 1) ctx.rock.addBox(cx - hx - nubOut, yTop - 1.6, cz + alongMid - 0.6, 1.8, 1.7, 1.6, ROCK_STRATA[(k + 1) % ROCK_STRATA.length], { jitter: 0.09, seed: chunkSeed + k + 201 });
        else if (s === 2) ctx.rock.addBox(cx + alongMid - 0.6, yTop - 1.6, cz + hz + nubOut, 1.6, 1.7, 1.8, ROCK_STRATA[(k + 1) % ROCK_STRATA.length], { jitter: 0.09, seed: chunkSeed + k + 202 });
        else ctx.rock.addBox(cx + alongMid + 0.6, yTop - 1.6, cz - hz - nubOut, 1.6, 1.7, 1.8, ROCK_STRATA[(k + 1) % ROCK_STRATA.length], { jitter: 0.09, seed: chunkSeed + k + 203 });
      }
    }
  }

  // Hanging greenery and glowing crystals under the rim.
  const decoSeed = 7300 + index * 53;
  for (let s = 0; s < 4; s++) {
    for (let k = 0; k < 7; k++) {
      const h = hash3(decoSeed, s, k, 3);
      if (h < 0.46) continue;
      const frac = ((k + 0.5) / 7 - 0.5) * 0.84;
      const along = s < 2 ? frac * hz * 2 : frac * hx * 2;
      let x;
      let z;
      if (s === 0) {
        x = cx + hx + 0.22;
        z = cz + along;
      } else if (s === 1) {
        x = cx - hx - 0.22;
        z = cz + along;
      } else if (s === 2) {
        x = cx + along;
        z = cz + hz + 0.22;
      } else {
        x = cx + along;
        z = cz - hz - 0.22;
      }
      const rect = { minX: x - 0.4, maxX: x + 0.4, minZ: z - 0.4, maxZ: z + 0.4 };
      if (rectHitsReserved(rect.minX, rect.maxX, rect.minZ, rect.maxZ, 0.8)) continue;
      if (nearWaterfall(island.id, x, z, 3.5)) continue;
      const kind = hash3(decoSeed, s + 9, k, 5);
      if (kind < 0.55) {
        // Hanging vine: 2-4 leaf cubes cascading down the cliff.
        const cubes = 2 + Math.floor(hash3(decoSeed, s + 17, k, 7) * 3);
        const leafColor = LEAF_COLORS[(s + k + index) % LEAF_COLORS.length];
        for (let c = 0; c < cubes; c++) {
          ctx.foliage.addBox(x, top - 0.5 - c * 0.62, z, 0.3, 0.55, 0.3, leafColor, {
            jitter: 0.12,
            seed: decoSeed + s * 29 + k * 7 + c,
          });
        }
      } else {
        // Glowing crystal cluster embedded in the cliff face.
        const cy = top - 2.4 - hash3(decoSeed, s + 29, k, 9) * 5.2;
        const glowColor = CRYSTAL_GLOWS[(s + k + index) % CRYSTAL_GLOWS.length];
        ctx.neon.addBox(x, cy, z, 0.34, 0.7, 0.34, glowColor, { seed: decoSeed + s + k });
        ctx.neon.addBox(x + (s === 0 ? -0.22 : s === 1 ? 0.22 : 0), cy - 0.35, z + (s === 2 ? -0.22 : s === 3 ? 0.22 : 0), 0.24, 0.5, 0.24, glowColor, { seed: decoSeed + s + k + 3 });
      }
    }
  }

  // A few roots/rock fingers under the bottom layers (kept above lowestY).
  const rootCount = island.id === 'central' ? 6 : 4;
  for (let r = 0; r < rootCount; r++) {
    const a = (r / rootCount) * Math.PI * 2 + index * 0.6;
    const rad = 0.22 + 0.18 * LAYER_FRACTIONS[7];
    const rx = cx + Math.cos(a) * hx * rad;
    const rz = cz + Math.sin(a) * hz * rad;
    const rootH = Math.min(3.2, depth * 0.14) * (0.6 + hash3(index, r, 4, 17) * 0.5);
    const yTop = top - depth * 0.72;
    addRock(ctx, island, rx, yTop - rootH, rz, 0.75, rootH, 0.75, ROCK_STRATA[(r + 2) % ROCK_STRATA.length], {
      jitter: 0.08,
      seed: decoSeed + r * 11,
    });
  }
}

export function buildIslands(ctx, plan) {
  ISLANDS.forEach((island, i) => buildIsland(ctx, island, i));

  // Central plaza base (spire/plaza zone r < 11.5): shallow paved dais + walkways.
  const warmTop = mixColor(PALETTE.sand, PALETTE.cream, 0.35);
  const stoneTrim = mixColor(PALETTE.stone, PALETTE.slate, 0.35);
  ctx.lit.addBox(0, 0, 0, 15.2, 0.05, 15.2, stoneTrim, { topColor: warmTop, jitter: 0.03, seed: 7001 });
  ctx.lit.addBox(0, 0.05, 0, 14.6, 0.03, 14.6, PALETTE.stone, { topColor: mixColor(PALETTE.sand, PALETTE.brick, 0.25), jitter: 0.04, seed: 7002 });
  ctx.lit.addBox(0, 0.02, 0, 20.0, 0.05, 2.2, warmTop, { topColor: warmTop, jitter: 0.04, seed: 7003 });
  ctx.lit.addBox(0, 0.02, 0, 2.2, 0.05, 20.0, warmTop, { topColor: warmTop, jitter: 0.04, seed: 7004 });
  // Inlaid accent lines leading to the four entrances (inside r 11.5).
  ctx.neon.addBox(0, 0.065, 1.2, 18.2, 0.04, 0.18, glow(PALETTE.neonCyan, 1.15), { seed: 7005 });
  ctx.neon.addBox(0, 0.065, -1.2, 18.2, 0.04, 0.18, glow(PALETTE.neonCyan, 1.15), { seed: 7006 });
  ctx.neon.addBox(1.2, 0.065, 0, 0.18, 0.04, 18.2, glow(PALETTE.neonCyan, 1.15), { seed: 7007 });
  ctx.neon.addBox(-1.2, 0.065, 0, 0.18, 0.04, 18.2, glow(PALETTE.neonCyan, 1.15), { seed: 7008 });
}

// ---------------------------------------------------------------------------
// Water basins at the waterfall rims
// ---------------------------------------------------------------------------

function addBasinBox(ctx, basin, batch, x, y, z, w, h, d, color, opts = {}) {
  const p = basin.poolRect;
  const eps = 0.01;
  if (
    x - w / 2 < p.minX - eps ||
    x + w / 2 > p.maxX + eps ||
    z - d / 2 < p.minZ - eps ||
    z + d / 2 > p.maxZ + eps
  ) {
    ctx.violations.push(`basin ${basin.id}: box outside ${basin.poolId} rect`);
  }
  batch.addBox(x, y, z, w, h, d, color, opts);
}

export function buildBasins(ctx, plan) {
  for (const basin of plan.basins) {
    const wf = basin.waterfall;
    const rect = basin.rect;
    const waterY = basin.waterY;
    const island = ISLANDS.find(
      (isl) => Math.hypot(isl.center[0] - wf.x, isl.center[2] - wf.z) < 45,
    );
    const plateauY = island ? island.center[1] : wf.topY - 0.1;
    const rimT = 0.36;
    const rimTop = waterY + 0.42;
    const rimBottom = plateauY;
    const isWest = wf.edge === 'west';
    const isEast = wf.edge === 'east';
    const isSouth = wf.edge === 'south';
    const spillHalf = wf.width / 2;

    const rimIslandId = island ? island.id : 'central';
    const stoneRim = rimIslandId === 'west'
      ? mixColor(PALETTE.stone, PALETTE.moss, 0.35)
      : rimIslandId === 'south'
        ? mixColor(PALETTE.sand, PALETTE.stone, 0.3)
        : mixColor(PALETTE.slate, PALETTE.stone, 0.4);
    const rimTrim = mixColor(PALETTE.cream, PALETTE.sand, 0.4);

    // Outer rim walls (leave the spill gap on the spill edge).
    const rx0 = rect.minX;
    const rx1 = rect.maxX;
    const rz0 = rect.minZ;
    const rz1 = rect.maxZ;
    const cxMid = (rx0 + rx1) / 2;
    const czMid = (rz0 + rz1) / 2;
    const fullW = rx1 - rx0;
    const fullD = rz1 - rz0;

    const addRimSegment = (x, z, w, d) => {
      addBasinBox(ctx, basin, ctx.lit, x, rimBottom, z, w, rimTop - rimBottom, d, stoneRim, {
        jitter: 0.06,
        seed: basin.waterfall.x * 7 + basin.waterfall.z,
        topColor: rimTrim,
      });
    };

    // North edge (z = rz0 + rimT/2) and south edge (z = rz1 - rimT/2)
    if (isSouth) {
      const gapL = wf.x - spillHalf - 0.15;
      const gapR = wf.x + spillHalf + 0.15;
      const leftW = gapL - rx0;
      const rightW = rx1 - gapR;
      if (leftW > 0.1) addRimSegment(rx0 + leftW / 2, rz1 - rimT / 2, leftW, rimT);
      if (rightW > 0.1) addRimSegment(rx1 - rightW / 2, rz1 - rimT / 2, rightW, rimT);
      addRimSegment(cxMid, rz0 + rimT / 2, fullW, rimT);
    } else {
      addRimSegment(cxMid, rz1 - rimT / 2, fullW, rimT);
      addRimSegment(cxMid, rz0 + rimT / 2, fullW, rimT);
    }
    if (isWest) {
      const gapB = wf.z - spillHalf - 0.15;
      const gapT = wf.z + spillHalf + 0.15;
      const topD = gapB - rz0;
      const bottomD = rz1 - gapT;
      if (topD > 0.1) addRimSegment(rx0 + rimT / 2, rz0 + topD / 2, rimT, topD);
      if (bottomD > 0.1) addRimSegment(rx0 + rimT / 2, rz1 - bottomD / 2, rimT, bottomD);
      addRimSegment(rx1 - rimT / 2, czMid, rimT, fullD);
    } else if (isEast) {
      const gapB = wf.z - spillHalf - 0.15;
      const gapT = wf.z + spillHalf + 0.15;
      const topD = gapB - rz0;
      const bottomD = rz1 - gapT;
      if (topD > 0.1) addRimSegment(rx1 - rimT / 2, rz0 + topD / 2, rimT, topD);
      if (bottomD > 0.1) addRimSegment(rx1 - rimT / 2, rz1 - bottomD / 2, rimT, bottomD);
      addRimSegment(rx0 + rimT / 2, czMid, rimT, fullD);
    } else {
      addRimSegment(rx0 + rimT / 2, czMid, rimT, fullD);
      addRimSegment(rx1 - rimT / 2, czMid, rimT, fullD);
    }

    // Basin interior water slab (top at waterY).
    const ix0 = rx0 + rimT;
    const ix1 = rx1 - rimT;
    const iz0 = rz0 + rimT;
    const iz1 = rz1 - rimT;
    const iw = ix1 - ix0;
    const id = iz1 - iz0;
    const icx = (ix0 + ix1) / 2;
    const icz = (iz0 + iz1) / 2;
    addBasinBox(ctx, basin, ctx.water, icx, waterY - 0.5, icz, iw, 0.48, id, WATER_COLORS.deep, {
      topColor: WATER_COLORS.mid,
      jitter: 0.05,
      seed: basin.waterfall.x * 13,
    });
    // Shimmering surface tiles (just above the main slab, still below topY).
    const surfY = waterY - 0.02;
    addBasinBox(ctx, basin, ctx.water, icx - iw * 0.18, surfY, icz + id * 0.16, iw * 0.42, 0.03, id * 0.38, WATER_COLORS.light, {
      jitter: 0.05,
      seed: basin.waterfall.x * 17,
    });
    addBasinBox(ctx, basin, ctx.water, icx + iw * 0.2, surfY, icz - id * 0.18, iw * 0.38, 0.03, id * 0.34, WATER_COLORS.mid, {
      jitter: 0.05,
      seed: basin.waterfall.x * 19,
    });
    addBasinBox(ctx, basin, ctx.water, icx + iw * 0.05, surfY + 0.02, icz + id * 0.3, iw * 0.22, 0.025, id * 0.16, WATER_COLORS.gleam, {
      jitter: 0.03,
      seed: basin.waterfall.x * 23,
    });

    // Spillway channel through the rim gap out to the rim point.
    const chanW = Math.min(wf.width * 0.82, wf.width - 0.12);
    if (isWest) {
      const x0 = rx0;
      const x1 = ix0 + 0.1;
      const xMid = (x0 + x1) / 2;
      addBasinBox(ctx, basin, ctx.water, xMid, waterY - 0.06, wf.z, x1 - x0, 0.08, chanW, WATER_COLORS.light, {
        jitter: 0.04,
        seed: 8101,
      });
      // lip walls
      addRimSegment(xMid, wf.z - chanW / 2 - 0.13, x1 - x0, 0.24);
      addRimSegment(xMid, wf.z + chanW / 2 + 0.13, x1 - x0, 0.24);
    } else if (isEast) {
      const x0 = ix1 - 0.1;
      const x1 = rx1;
      const xMid = (x0 + x1) / 2;
      addBasinBox(ctx, basin, ctx.water, xMid, waterY - 0.06, wf.z, x1 - x0, 0.08, chanW, WATER_COLORS.light, {
        jitter: 0.04,
        seed: 8102,
      });
      addRimSegment(xMid, wf.z - chanW / 2 - 0.13, x1 - x0, 0.24);
      addRimSegment(xMid, wf.z + chanW / 2 + 0.13, x1 - x0, 0.24);
    } else if (isSouth) {
      const z0 = iz1 - 0.1;
      const z1 = rz1;
      const zMid = (z0 + z1) / 2;
      addBasinBox(ctx, basin, ctx.water, wf.x, waterY - 0.06, zMid, chanW, 0.08, z1 - z0, WATER_COLORS.light, {
        jitter: 0.04,
        seed: 8103,
      });
      addRimSegment(wf.x - chanW / 2 - 0.13, zMid, 0.24, z1 - z0);
      addRimSegment(wf.x + chanW / 2 + 0.13, zMid, 0.24, z1 - z0);
    }

    // Glowing rim lip strips (inside the pool rect) to lead the eye to the falls.
    const glowColor = glow(PALETTE.neonCyan, 1.35);
    if (isWest || isEast) {
      const xLip = isWest ? rx0 + 0.1 : rx1 - 0.1;
      const segLen = (wf.z - spillHalf - 0.6) - (rz0 + 0.5);
      if (segLen > 0.4) {
        addBasinBox(ctx, basin, ctx.neon, xLip, waterY + 0.04, rz0 + 0.5 + segLen / 2, 0.14, 0.08, segLen, glowColor, { seed: 8201 });
        const segLen2 = (rz1 - 0.5) - (wf.z + spillHalf + 0.6);
        if (segLen2 > 0.4) {
          addBasinBox(ctx, basin, ctx.neon, xLip, waterY + 0.04, rz1 - 0.5 - segLen2 / 2, 0.14, 0.08, segLen2, glowColor, { seed: 8202 });
        }
      }
    } else {
      const zLip = rz1 - 0.1;
      const segLen = (wf.x - spillHalf - 0.6) - (rx0 + 0.5);
      if (segLen > 0.4) {
        addBasinBox(ctx, basin, ctx.neon, rx0 + 0.5 + segLen / 2, waterY + 0.04, zLip, segLen, 0.08, 0.14, glowColor, { seed: 8203 });
        const segLen2 = (rx1 - 0.5) - (wf.x + spillHalf + 0.6);
        if (segLen2 > 0.4) {
          addBasinBox(ctx, basin, ctx.neon, rx1 - 0.5 - segLen2 / 2, waterY + 0.04, zLip, segLen2, 0.08, 0.14, glowColor, { seed: 8204 });
        }
      }
    }

    // A little foam / splash lip at the spout (still inside the reserved rect).
    addBasinBox(ctx, basin, ctx.water, isWest ? rx0 + 0.18 : isEast ? rx1 - 0.18 : wf.x, waterY + 0.03, isSouth ? rz1 - 0.18 : wf.z, isWest || isEast ? 0.3 : chanW, 0.06, isSouth ? 0.3 : chanW, WATER_COLORS.gleam, {
      jitter: 0.04,
      seed: 8301,
    });

    // Basin-side lantern sprites at two corners (warm pops against the teal).
    const lanternGlow = glow(PALETTE.windowWarm, 2.0);
    const cornerX = isWest ? rx1 - 0.45 : rx0 + 0.45;
    const cornerZ = isSouth ? rz0 + 0.45 : rz1 - 0.45;
    addBasinBox(ctx, basin, ctx.lit, cornerX, plateauY, cornerZ, 0.26, 0.85, 0.26, mixColor(PALETTE.ink, PALETTE.stone, 0.4), { seed: 8305 });
    addBasinBox(ctx, basin, ctx.neon, cornerX, plateauY + 0.85, cornerZ, 0.3, 0.28, 0.3, lanternGlow, { seed: 8306 });
  }
}

// ---------------------------------------------------------------------------
// Ground props
// ---------------------------------------------------------------------------

function buildTree(ctx, prop) {
  const { x, z, variant, seed } = prop;
  const baseY = prop.baseY ?? prop.groundY ?? islandTop(prop.island);
  const rng = new RNG(seed * 13 + 5);
  const trunkColor = mixColor(PALETTE.plum, PALETTE.rust, 0.4);
  const leaf = variant === 'blossom' ? BLOSSOM_COLORS : LEAF_COLORS;
  ctx.lit.addBox(x, baseY, z, 0.28, 1.35, 0.28, trunkColor, { jitter: 0.08, seed: seed * 3 + 1 });
  ctx.lit.addBox(x, baseY + 1.25, z, 0.4, 0.35, 0.4, trunkColor, { jitter: 0.06, seed: seed * 3 + 2 });
  if (variant === 'spruce') {
    const greens = [PALETTE.pine, PALETTE.moss, PALETTE.pine];
    const tiers = [
      [1.28, 0.72, 1.3],
      [1.02, 0.68, 1.92],
      [0.72, 0.62, 2.5],
    ];
    tiers.forEach(([w, hh, y], i) => {
      ctx.foliage.addBox(x, baseY + y, z, w, hh, w, greens[i % greens.length], {
        jitter: 0.1,
        seed: seed * 7 + i,
      });
    });
  } else {
    const mainColor = variant === 'blossom' ? leaf[0] : LEAF_COLORS[Math.floor(rng.next() * 2)];
    const accent = variant === 'blossom' ? leaf[1 + (seed % 2)] : LEAF_COLORS[2 + (seed % 2)];
    ctx.foliage.addBox(x, baseY + 1.45, z, 1.3, 1.05, 1.3, mainColor, { jitter: 0.1, seed: seed * 7 + 1 });
    ctx.foliage.addBox(x, baseY + 2.42, z, 0.94, 0.62, 0.94, accent, { jitter: 0.1, seed: seed * 7 + 2 });
    ctx.foliage.addBox(x + 0.28, baseY + 1.86, z - 0.24, 0.55, 0.55, 0.55, accent, { jitter: 0.1, seed: seed * 7 + 3 });
    ctx.foliage.addBox(x - 0.3, baseY + 1.72, z + 0.26, 0.5, 0.5, 0.5, mainColor, { jitter: 0.1, seed: seed * 7 + 4 });
    ctx.foliage.addBox(x + 0.05, baseY + 2.98, z + 0.02, 0.42, 0.24, 0.42, accent, { jitter: 0.08, seed: seed * 7 + 5 });
  }
}

function buildLamp(ctx, prop) {
  const { x, z, variant, seed, rot } = prop;
  const baseY = prop.baseY ?? prop.groundY ?? islandTop(prop.island);
  const dark = mixColor(PALETTE.ink, PALETTE.stone, 0.35);
  const trim = mixColor(PALETTE.stone, PALETTE.sand, 0.35);
  const warm = glow(PALETTE.windowWarm, 2.15);
  ctx.lit.addBox(x, baseY, z, 0.28, 0.28, 0.28, dark, { jitter: 0.06, seed: seed * 3 });
  ctx.lit.addBox(x, baseY + 0.28, z, 0.17, 2.55, 0.17, dark, { jitter: 0.05, seed: seed * 3 + 1 });
  ctx.lit.addBox(x, baseY + 2.5, z, 0.5, 0.14, 0.5, trim, { jitter: 0.05, seed: seed * 3 + 2 });
  const col = variant === 'neon'
    ? (seed % 3 === 0 ? glow(PALETTE.neonPink, 1.9) : seed % 3 === 1 ? glow(PALETTE.neonCyan, 1.9) : glow(PALETTE.neonAmber, 1.9))
    : warm;
  if (variant === 'plaza') {
    ctx.neon.addBox(x, baseY + 2.7, z, 0.32, 0.34, 0.32, warm, { seed: seed + 5 });
    ctx.lit.addBox(x, baseY + 3.08, z, 0.42, 0.12, 0.42, dark, { jitter: 0.05, seed: seed + 6 });
    ctx.lit.addBox(x, baseY + 3.2, z, 0.14, 0.22, 0.14, trim, { jitter: 0.05, seed: seed + 7 });
  } else {
    ctx.neon.addBox(x, baseY + 2.7, z, 0.36, 0.36, 0.36, col, { seed: seed + 5 });
    ctx.lit.addBox(x, baseY + 3.08, z, 0.4, 0.14, 0.4, dark, { jitter: 0.05, seed: seed + 6 });
    if (variant === 'neon') {
      ctx.neon.addBox(x, baseY + 0.45, z, 0.2, 1.9, 0.2, glow(PALETTE.neonCyan, 1.2), { seed: seed + 8 });
    }
  }
  void rot;
}

function buildBench(ctx, prop) {
  const { x, z, seed } = prop;
  const baseY = prop.baseY ?? prop.groundY ?? islandTop(prop.island);
  const wood = mixColor(PALETTE.rust, PALETTE.brick, 0.35);
  const iron = mixColor(PALETTE.ink, PALETTE.stone, 0.3);
  ctx.lit.addBox(x, baseY, z - 0.32, 0.86, 0.42, 0.16, iron, { jitter: 0.05, seed: seed + 1 });
  ctx.lit.addBox(x, baseY, z + 0.32, 0.86, 0.42, 0.16, iron, { jitter: 0.05, seed: seed + 2 });
  ctx.lit.addBox(x, baseY + 0.42, z, 0.92, 0.12, 0.78, wood, { jitter: 0.07, seed: seed + 3 });
  ctx.lit.addBox(x, baseY + 0.54, z - 0.34, 0.92, 0.3, 0.1, wood, { jitter: 0.07, seed: seed + 4 });
}

function buildPlanter(ctx, prop) {
  const { x, z, variant, seed } = prop;
  const baseY = prop.baseY ?? prop.groundY ?? islandTop(prop.island);
  const isMoss = variant === 'mossPlanter';
  const isNeon = prop.island === 'east';
  const planterColor = isMoss
    ? mixColor(PALETTE.moss, PALETTE.stone, 0.45)
    : isNeon
      ? mixColor(PALETTE.plum, PALETTE.slate, 0.4)
      : mixColor(PALETTE.sand, PALETTE.stone, 0.35);
  ctx.lit.addBox(x, baseY, z, 0.82, 0.44, 0.82, planterColor, {
    jitter: 0.07,
    seed: seed * 3,
    topColor: mixColor(PALETTE.ink, PALETTE.plum, 0.4),
  });
  ctx.lit.addBox(x, baseY + 0.36, z, 0.88, 0.12, 0.88, planterColor, { jitter: 0.05, seed: seed * 3 + 1 });
  const leaf = isNeon ? LEAF_COLORS[seed % LEAF_COLORS.length] : BLOSSOM_COLORS[seed % BLOSSOM_COLORS.length];
  ctx.foliage.addBox(x, baseY + 0.44, z, 0.62, 0.36, 0.62, LEAF_COLORS[seed % LEAF_COLORS.length], { jitter: 0.1, seed: seed * 5 });
  ctx.foliage.addBox(x + 0.12, baseY + 0.78, z - 0.08, 0.36, 0.28, 0.36, leaf, { jitter: 0.1, seed: seed * 5 + 1 });
  if (isMoss) {
    ctx.foliage.addBox(x - 0.24, baseY + 0.66, z + 0.14, 0.26, 0.44, 0.26, PALETTE.grass, { jitter: 0.1, seed: seed * 5 + 2 });
  }
  if (isNeon) {
    ctx.neon.addBox(x, baseY + 0.42, z, 0.9, 0.08, 0.16, glow(seed % 2 ? PALETTE.neonPink : PALETTE.neonCyan, 1.7), { seed: seed * 5 + 3 });
  }
}

function buildCrate(ctx, prop) {
  const { x, z, seed } = prop;
  const baseY = prop.baseY ?? prop.groundY ?? islandTop(prop.island);
  const wood = mixColor(PALETTE.rust, PALETTE.sand, 0.4);
  const trim = mixColor(PALETTE.plum, PALETTE.rust, 0.35);
  ctx.lit.addBox(x, baseY, z, 0.74, 0.62, 0.74, wood, { jitter: 0.08, seed: seed * 3 });
  ctx.lit.addBox(x, baseY + 0.62, z, 0.8, 0.1, 0.8, trim, { jitter: 0.06, seed: seed * 3 + 1 });
  ctx.lit.addBox(x, baseY + 0.08, z, 0.78, 0.1, 0.78, trim, { jitter: 0.06, seed: seed * 3 + 2 });
  if (seed % 3 === 0) {
    ctx.lit.addBox(x + 0.06, baseY + 0.72, z - 0.04, 0.44, 0.3, 0.44, mixColor(PALETTE.sand, PALETTE.rust, 0.35), { jitter: 0.08, seed: seed * 3 + 3 });
  }
}

function islandTop(islandId) {
  const isl = ISLAND_BY_ID[islandId];
  return isl ? isl.center[1] : 0;
}

export function buildProps(ctx, plan) {
  for (const prop of plan.props) {
    const p = { ...prop, baseY: islandTop(prop.island) };
    switch (prop.type) {
      case 'tree':
      case 'blossom':
        buildTree(ctx, p);
        ctx.counts.trees++;
        break;
      case 'lamp':
        buildLamp(ctx, p);
        ctx.counts.lamps++;
        break;
      case 'bench':
        buildBench(ctx, p);
        ctx.counts.benches++;
        break;
      case 'planter':
        buildPlanter(ctx, p);
        ctx.counts.planters++;
        break;
      case 'crate':
        buildCrate(ctx, p);
        ctx.counts.crates++;
        break;
      default:
        break;
    }
  }
}
