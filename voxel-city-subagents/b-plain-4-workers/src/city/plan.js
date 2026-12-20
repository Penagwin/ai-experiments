// Deterministic city layout for AURELIA.
//
// Pure data + validation (no THREE, no DOM) so the placement constraints can be
// checked in Node before the geometry builder runs. Every building footprint,
// detail envelope, prop and basin is derived/validated against src/core/layout.js.

import {
  ISLAND_BY_ID,
  CENTRAL,
  RESERVED_RECTS,
  WATERFALLS,
  rectHitsReserved,
} from '../core/layout.js';
import { hash } from '../core/utils.js';

/** Max distance architectural detail (piers, belt courses, awnings, windows) protrudes. */
export const DETAIL_PAD = 0.4;

const SATELLITE_CAP_Y = 12.2;
const INNER_CAP_Y = 42;
const OUTER_CAP_Y = 24;

const DEG = Math.PI / 180;

function rad(deg) {
  return deg * DEG;
}

export function rectFromCenter(cx, cz, w, d) {
  return { minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2 };
}

export function expandRect(rect, pad) {
  return {
    minX: rect.minX - pad,
    maxX: rect.maxX + pad,
    minZ: rect.minZ - pad,
    maxZ: rect.maxZ + pad,
  };
}

export function rectCornerRadii(rect) {
  const pts = [
    [rect.minX, rect.minZ],
    [rect.maxX, rect.minZ],
    [rect.maxX, rect.maxZ],
    [rect.minX, rect.maxZ],
  ];
  return pts.map(([x, z]) => Math.hypot(x, z));
}

/** Closest distance from the origin to any point of an AABB. */
export function rectMinRadius(rect) {
  const dx = rect.minX > 0 ? rect.minX : rect.maxX < 0 ? -rect.maxX : 0;
  const dz = rect.minZ > 0 ? rect.minZ : rect.maxZ < 0 ? -rect.maxZ : 0;
  return Math.hypot(dx, dz);
}

export function rectMaxRadius(rect) {
  return Math.max(...rectCornerRadii(rect));
}

export function rectsOverlap(a, b, margin = 0) {
  return (
    a.minX < b.maxX + margin &&
    a.maxX > b.minX - margin &&
    a.minZ < b.maxZ + margin &&
    a.maxZ > b.minZ - margin
  );
}

function insideRect(inner, outer) {
  return (
    inner.minX >= outer.minX &&
    inner.maxX <= outer.maxX &&
    inner.minZ >= outer.minZ &&
    inner.maxZ <= outer.maxZ
  );
}

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeBuilding(plan, def) {
  const island = ISLAND_BY_ID[def.island];
  if (!island) throw new Error(`unknown island ${def.island}`);
  const [icx, topY, icz] = island.center;
  const footprint = rectFromCenter(def.cx, def.cz, def.w, def.d);
  const env = expandRect(footprint, DETAIL_PAD);
  const capTop =
    def.capTop ?? (def.island === 'central' ? (def.district === 'inner' ? INNER_CAP_Y : OUTER_CAP_Y) : SATELLITE_CAP_Y);
  const building = {
    ...def,
    islandTop: topY,
    islandCenterX: icx,
    islandCenterZ: icz,
    baseY: topY,
    seed: def.seed ?? (hashString(def.id) % 100000) + 11,
    footprint,
    env,
    capTop,
  };
  plan.buildings.push(building);
  return building;
}

function addCentralInner(plan) {
  // Two concentric rings of 12 towers each. All body corners sit in r 13.0..22.8;
  // detail envelopes stay clear of the metro corridor (r 23.2).
  const ring1 = [
    // [angleDeg, rc, w, d, h, style]
    [0, 16.4, 4.4, 4.2, 33.5, 'setback'],
    [30, 16.4, 4.0, 4.2, 39.2, 'crown'],
    [60, 16.4, 4.2, 4.0, 25.8, 'grid'],
    [90, 16.4, 4.2, 4.4, 36.4, 'setback'],
    [120, 16.4, 4.2, 4.0, 21.6, 'ribbon'],
    [150, 16.4, 4.0, 4.2, 29.8, 'crown'],
    [180, 16.4, 4.4, 4.2, 40.6, 'setback'],
    [210, 16.4, 4.0, 4.2, 34.8, 'crown'],
    [240, 16.4, 4.2, 4.0, 23.5, 'grid'],
    [270, 16.4, 4.2, 4.4, 37.8, 'setback'],
    [300, 16.4, 4.2, 4.0, 27.2, 'ribbon'],
    [330, 16.4, 4.0, 4.2, 31.4, 'crown'],
  ];
  ring1.forEach(([angleDeg, rc, w, d, h, style], i) => {
    const a = rad(angleDeg);
    makeBuilding(plan, {
      id: `inner-a-${i + 1}`,
      island: 'central',
      district: 'inner',
      cx: Math.cos(a) * rc,
      cz: Math.sin(a) * rc,
      w,
      d,
      h,
      style,
      seed: 1100 + i * 37,
    });
  });

  const ring2Heights = [24.5, 30.2, 20.8, 27.6, 18.4, 25.4, 22.0, 29.0, 19.6, 26.2, 23.2, 28.2];
  const ring2Styles = ['grid', 'crown', 'ribbon', 'setback', 'grid', 'crown', 'ribbon', 'setback', 'grid', 'crown', 'ribbon', 'setback'];
  for (let i = 0; i < 12; i++) {
    const angleDeg = 15 + i * 30;
    const a = rad(angleDeg);
    const rc = 19.8;
    const diagonal = angleDeg % 90 === 45;
    const w = diagonal ? 3.6 : 4.0;
    const d = diagonal ? 3.6 : 3.8;
    makeBuilding(plan, {
      id: `inner-b-${i + 1}`,
      island: 'central',
      district: 'inner',
      cx: Math.cos(a) * rc,
      cz: Math.sin(a) * rc,
      w,
      d,
      h: ring2Heights[i],
      style: ring2Styles[i],
      seed: 1500 + i * 41,
    });
  }
}

function addCentralOuter(plan) {
  // Four corner quadrants, three towers each (diagonal + two arms).
  const cornerDefs = [
    // [sx, sz, diagH, diagStyle, armXH, armXStyle, armZH, armZStyle]
    [1, 1, 22.8, 'crown', 18.6, 'grid', 16.8, 'ribbon'],
    [-1, 1, 21.4, 'setback', 17.2, 'ribbon', 19.0, 'grid'],
    [-1, -1, 22.0, 'crown', 19.4, 'setback', 17.6, 'grid'],
    [1, -1, 20.4, 'setback', 16.4, 'grid', 18.2, 'setback'],
  ];
  cornerDefs.forEach(([sx, sz, dh, ds, axh, axs, azh, azs], k) => {
    makeBuilding(plan, {
      id: `outer-diag-${k + 1}`,
      island: 'central',
      district: 'outer',
      cx: 40.1 * sx,
      cz: 40.1 * sz,
      w: 4.2,
      d: 4.2,
      h: dh,
      style: ds,
      seed: 2100 + k * 53,
    });
    makeBuilding(plan, {
      id: `outer-armx-${k + 1}`,
      island: 'central',
      district: 'outer',
      cx: 40.3 * sx,
      cz: 34.2 * sz,
      w: 4.4,
      d: 4.8,
      h: axh,
      style: axs,
      seed: 2200 + k * 53,
    });
    makeBuilding(plan, {
      id: `outer-armz-${k + 1}`,
      island: 'central',
      district: 'outer',
      cx: 34.2 * sx,
      cz: 40.3 * sz,
      w: 4.8,
      d: 4.4,
      h: azh,
      style: azs,
      seed: 2300 + k * 53,
    });
  });
}

const SOLSTICE_BUILDINGS = [
  { id: 'sol-w1', cx: 86.1, cz: -8.4, w: 5.4, d: 6.2, h: 8.0, style: 'neonTower', sign: { text: 'SOLSTICE', color: '#5fe6ff', accent: '#ff5fa2' } },
  { id: 'sol-w2', cx: 86.1, cz: -0.6, w: 5.4, d: 6.2, h: 6.4, style: 'shopNeon' },
  { id: 'sol-w3', cx: 86.1, cz: 7.2, w: 5.4, d: 6.2, h: 7.6, style: 'neonTower', sign: { text: 'NEON', color: '#ff5fa2', accent: '#5fe6ff' } },
  { id: 'sol-w4', cx: 86.1, cz: 15.0, w: 5.4, d: 6.2, h: 5.8, style: 'shopNeon' },
  { id: 'sol-w5', cx: 86.1, cz: 23.4, w: 5.4, d: 6.2, h: 6.8, style: 'neonTower' },
  { id: 'sol-n1', cx: 95.0, cz: -8.6, w: 7.2, d: 5.6, h: 7.0, style: 'shopNeon' },
  { id: 'sol-n2', cx: 103.8, cz: -8.6, w: 7.2, d: 5.6, h: 8.4, style: 'neonTower', sign: { text: 'ARCADE', color: '#ffb347', accent: '#a47bff' } },
  { id: 'sol-n3', cx: 111.2, cz: -8.8, w: 4.2, d: 5.2, h: 6.2, style: 'shopNeon' },
  { id: 'sol-e1', cx: 109.8, cz: 0.2, w: 5.6, d: 7.4, h: 7.8, style: 'neonTower' },
  { id: 'sol-e2', cx: 109.8, cz: 9.4, w: 5.6, d: 7.2, h: 6.0, style: 'shopNeon' },
  { id: 'sol-s1', cx: 96.4, cz: 24.8, w: 9.0, d: 6.0, h: 6.8, style: 'neonTower', sign: { text: 'NOVA', color: '#8dffb0', accent: '#ff5fa2' } },
  { id: 'sol-s2', cx: 105.7, cz: 24.8, w: 7.4, d: 6.0, h: 7.6, style: 'neonTower' },
];

const HARBOR_BUILDINGS = [
  { id: 'har-h1', cx: -5.8, cz: 86.5, w: 4.8, d: 4.8, h: 7.6, style: 'clock' },
  { id: 'har-h2', cx: 0.6, cz: 86.5, w: 5.6, d: 5.2, h: 5.8, style: 'warehouse' },
  { id: 'har-h3', cx: 7.6, cz: 86.5, w: 5.4, d: 5.2, h: 6.4, style: 'warehouse', sign: { text: 'HARBOR', color: '#ffd27a', accent: '#c96c4d' } },
  { id: 'har-h4', cx: 14.6, cz: 86.5, w: 5.8, d: 5.2, h: 5.6, style: 'warehouse' },
  { id: 'har-h5', cx: 21.4, cz: 86.5, w: 5.4, d: 5.2, h: 6.2, style: 'warehouse' },
  { id: 'har-h6', cx: 27.4, cz: 86.6, w: 3.2, d: 3.6, h: 7.8, style: 'lighthouse' },
  { id: 'har-w1', cx: -6.4, cz: 92.7, w: 5.2, d: 4.2, h: 5.4, style: 'warehouse' },
  { id: 'har-w2', cx: -6.4, cz: 98.6, w: 5.2, d: 5.4, h: 6.6, style: 'warehouse' },
  { id: 'har-e1', cx: 26.3, cz: 93.4, w: 5.2, d: 5.6, h: 5.8, style: 'warehouse' },
  { id: 'har-e2', cx: 26.3, cz: 100.4, w: 5.2, d: 5.8, h: 6.8, style: 'warehouse', sign: { text: 'TIDE', color: '#9fe8ff', accent: '#f2d8b8' } },
  { id: 'har-e3', cx: 26.6, cz: 106.6, w: 4.6, d: 4.0, h: 5.2, style: 'warehouse' },
  { id: 'har-s1', cx: 13.4, cz: 109.4, w: 7.4, d: 5.4, h: 5.6, style: 'warehouse' },
];

const VERDANT_BUILDINGS = [
  { id: 'ver-e1', cx: -82.3, cz: -38.2, w: 6.2, d: 5.6, h: 5.6, style: 'terrace' },
  { id: 'ver-e2', cx: -82.3, cz: -30.0, w: 6.2, d: 6.0, h: 5.2, style: 'terrace' },
  { id: 'ver-e4', cx: -82.3, cz: -13.6, w: 6.2, d: 5.6, h: 5.0, style: 'greenhouse' },
  { id: 'ver-n1', cx: -97.2, cz: -39.9, w: 8.0, d: 4.6, h: 5.4, style: 'terrace' },
  { id: 'ver-n2', cx: -89.2, cz: -39.9, w: 5.2, d: 4.6, h: 4.8, style: 'greenhouse', sign: { text: 'VERDANT', color: '#8dffb0', accent: '#f09ab0' } },
  { id: 'ver-s1', cx: -97.6, cz: -8.0, w: 6.2, d: 4.4, h: 5.0, style: 'greenhouse' },
  { id: 'ver-s2', cx: -90.2, cz: -8.0, w: 6.0, d: 4.4, h: 5.8, style: 'terrace' },
  { id: 'ver-w1', cx: -105.8, cz: -27.6, w: 6.4, d: 4.6, h: 5.2, style: 'terrace' },
  { id: 'ver-w2', cx: -105.8, cz: -21.0, w: 6.4, d: 5.4, h: 6.0, style: 'terrace' },
  { id: 'ver-w3', cx: -105.8, cz: -14.2, w: 6.4, d: 5.4, h: 4.8, style: 'greenhouse' },
];

function addSatelliteBuildings(plan) {
  const add = (islandId, district, defs) => {
    defs.forEach((def, i) => {
      makeBuilding(plan, {
        ...def,
        island: islandId,
        district,
        seed: 3100 + hashString(def.id) % 7000 + i * 17,
      });
    });
  };
  add('east', 'neon', SOLSTICE_BUILDINGS);
  add('south', 'harbor', HARBOR_BUILDINGS);
  add('west', 'garden', VERDANT_BUILDINGS);
}

function addCentralProps(plan) {
  // Four diagonal plaza pockets (r 8.8..11.2): tree, lamp and bench each.
  const pocketAngles = [45, 135, 225, 315];
  pocketAngles.forEach((angleDeg, idx) => {
    const a = rad(angleDeg);
    const treeA = rad(angleDeg);
    const lampA = rad(angleDeg + 11);
    const benchA = rad(angleDeg - 11);
    addProp(plan, {
      id: `plaza-tree-${idx + 1}`,
      type: 'tree',
      island: 'central',
      x: Math.cos(treeA) * 10.0,
      z: Math.sin(treeA) * 10.0,
      radius: 0.7,
      height: 3.1,
      variant: idx % 2 === 0 ? 'round' : 'blossom',
      rot: a,
    });
    addProp(plan, {
      id: `plaza-lamp-${idx + 1}`,
      type: 'lamp',
      island: 'central',
      x: Math.cos(lampA) * 10.4,
      z: Math.sin(lampA) * 10.4,
      radius: 0.35,
      height: 3.4,
      variant: 'plaza',
      rot: lampA,
    });
    addProp(plan, {
      id: `plaza-bench-${idx + 1}`,
      type: 'bench',
      island: 'central',
      x: Math.cos(benchA) * 10.3,
      z: Math.sin(benchA) * 10.3,
      radius: 0.5,
      height: 0.8,
      variant: 'bench',
      rot: benchA,
    });
  });

  // Plaza paving tiles within the spire/plaza zone (r < 11.5), flat and low.
  // (Added as decorative plan entries; not footprint props.)
  plan.plazaTiles = [
    { x: 0, z: 0, r: 10.6, color: 'warm' },
  ];

  // Rim park ring: trees, planters and lamps along the outer plateau edge,
  // inside r 37.7..43.2 and clear of the outer corner towers and Northgate strip.
  const rimItems = [
    [-11.2, 'tree'],
    [-7.6, 'planter'],
    [-3.9, 'tree'],
    [-0.2, 'lamp'],
    [3.5, 'tree'],
    [7.2, 'planter'],
    [10.3, 'tree'],
    [11.8, 'lamp'],
  ];
  const rimSides = [
    { id: 'east', fixedAxis: 'x', fixed: 40.6, sign: 1 },
    { id: 'west', fixedAxis: 'x', fixed: -40.6, sign: -1 },
    { id: 'south', fixedAxis: 'z', fixed: 40.6, sign: 1 },
    { id: 'north', fixedAxis: 'z', fixed: -39.9, sign: -1 },
  ];
  let serial = 0;
  rimSides.forEach((side, si) => {
    rimItems.forEach(([off, type], ii) => {
      serial++;
      const isTree = type === 'tree';
      const isLamp = type === 'lamp';
      const x = side.fixedAxis === 'x' ? side.fixed : off * side.sign;
      const z = side.fixedAxis === 'z' ? side.fixed : off * side.sign;
      // The north edge keeps a wider margin from the reserved Northgate strip.
      const variant = isTree
        ? (serial % 3 === 0 ? 'blossom' : 'round')
        : isLamp
          ? 'street'
          : 'planter';
      addProp(plan, {
        id: `rim-${side.id}-${type}-${ii + 1}`,
        island: 'central',
        type: isTree ? 'tree' : isLamp ? 'lamp' : 'planter',
        x,
        z,
        radius: isTree ? 0.7 : isLamp ? 0.35 : 0.44,
        height: isTree ? 3.2 : isLamp ? 3.4 : 1.1,
        variant,
        rot: (hash(serial, 77) * 4) | 0,
      });
    });
  });
}

function addProp(plan, def) {
  const r = def.radius;
  const prop = {
    ...def,
    seed: (hashString(def.id) % 100000) + 7,
    rect: { minX: def.x - r, maxX: def.x + r, minZ: def.z - r, maxZ: def.z + r },
  };
  plan.props.push(prop);
  return prop;
}

/**
 * Deterministically scatter small props (trees, lamps, crates, planters) on a
 * satellite plateau. Candidates are scanned on a fixed grid and greedily
 * picked with farthest-point sampling so the result is valid and evenly spread.
 */
function scatterSatelliteProps(plan, islandId, buildingEnvs, demand, seed) {
  const island = ISLAND_BY_ID[islandId];
  const [icx, , icz] = island.center;
  const [hx, hz] = island.half;
  const plateau = {
    minX: icx - hx + 1.35,
    maxX: icx + hx - 1.35,
    minZ: icz - hz + 1.35,
    maxZ: icz + hz - 1.35,
  };

  const existing = plan.props.filter((p) => p.island === islandId);
  const specs = {
    tree: { radius: 0.68, height: 3.2, variants: islandId === 'west' ? ['blossom', 'spruce', 'round'] : ['round', 'spruce'] },
    blossom: { radius: 0.68, height: 3.0, variants: ['blossom'] },
    lamp: { radius: 0.34, height: 3.3, variants: islandId === 'east' ? ['neon'] : ['street'] },
    crate: { radius: 0.42, height: 0.9, variants: ['crate'] },
    planter: { radius: 0.44, height: 1.1, variants: islandId === 'west' ? ['mossPlanter'] : ['planter'] },
  };

  const fits = (x, z, r, placed, minGap) => {
    const rect = { minX: x - r, maxX: x + r, minZ: z - r, maxZ: z + r };
    if (!insideRect(rect, plateau)) return false;
    if (rectHitsReserved(rect.minX, rect.maxX, rect.minZ, rect.maxZ, 0.8)) return false;
    for (const env of buildingEnvs) {
      if (rectsOverlap(rect, env, 0.15)) return false;
    }
    for (const p of placed) {
      if (rectsOverlap(rect, p.rect, minGap + 0.01)) return false;
    }
    return true;
  };

  const order = ['tree', 'planter', 'crate', 'blossom', 'lamp'];
  const placed = [...existing];
  let serial = 0;
  for (const type of order) {
    const want = demand[type] ?? 0;
    if (!want) continue;
    const spec = specs[type];
    const candidates = [];
    for (let z = plateau.minZ + spec.radius; z <= plateau.maxZ - spec.radius + 1e-6; z += 0.8) {
      for (let x = plateau.minX + spec.radius; x <= plateau.maxX - spec.radius + 1e-6; x += 0.8) {
        if (!fits(x, z, spec.radius, placed, 0.35)) continue;
        const edgeBias = Math.min(
          x - plateau.minX,
          plateau.maxX - x,
          z - plateau.minZ,
          plateau.maxZ - z,
        );
        candidates.push({
          x,
          z,
          score: hash(serial++, seed) * 0.6 + Math.min(edgeBias, 4) * 0.05,
        });
      }
    }
    if (!candidates.length) continue;
    let chosen = 0;
    while (chosen < want && candidates.length) {
      let bestIdx = 0;
      let bestVal = -Infinity;
      for (let i = 0; i < candidates.length; i++) {
        const c = candidates[i];
        let minDist = 99;
        for (const p of placed) {
          if (p.island !== islandId) continue;
          const d = Math.hypot(c.x - p.x, c.z - p.z);
          if (d < minDist) minDist = d;
        }
        const val = Math.min(minDist, 5) * 1.4 + c.score;
        if (val > bestVal) {
          bestVal = val;
          bestIdx = i;
        }
      }
      const pick = candidates.splice(bestIdx, 1)[0];
      if (!fits(pick.x, pick.z, spec.radius, placed, 0.3)) continue;
      const variant = spec.variants[(chosen + serial) % spec.variants.length];
      const prop = addProp(plan, {
        id: `${islandId}-${type}-${placed.length + 1}`,
        island: islandId,
        type,
        x: pick.x,
        z: pick.z,
        radius: spec.radius,
        height: spec.height,
        variant,
        rot: Math.floor(hash(serial + chosen, seed) * 4) * (Math.PI / 2),
      });
      placed.push(prop);
      chosen++;
      // Keep spacing: drop candidates that are too close to the new prop.
      for (let i = candidates.length - 1; i >= 0; i--) {
        const c = candidates[i];
        if (Math.hypot(c.x - pick.x, c.z - pick.z) < (spec.radius + spec.radius + 0.5)) {
          candidates.splice(i, 1);
        }
      }
    }
  }
}

function addSatelliteProps(plan) {
  const envsByIsland = { east: [], south: [], west: [] };
  for (const b of plan.buildings) {
    if (b.island !== 'central') envsByIsland[b.island].push(b.env);
  }
  scatterSatelliteProps(plan, 'east', envsByIsland.east, { tree: 2, planter: 3, lamp: 6 }, 4401);
  scatterSatelliteProps(plan, 'south', envsByIsland.south, { tree: 2, crate: 6, lamp: 5, planter: 2 }, 4402);
  scatterSatelliteProps(plan, 'west', envsByIsland.west, { tree: 7, blossom: 5, planter: 4, lamp: 5 }, 4403);
}

function addBasins(plan) {
  const poolIds = { 'west-fall': 'pool-west', 'east-fall': 'pool-east', 'south-fall': 'pool-south' };
  for (const wf of WATERFALLS) {
    const pool = RESERVED_RECTS.find((r) => r.id === poolIds[wf.id]);
    if (!pool) continue;
    const rect = {
      minX: pool.minX + 0.25,
      maxX: pool.maxX - 0.25,
      minZ: pool.minZ + 0.25,
      maxZ: pool.maxZ - 0.25,
    };
    plan.basins.push({
      id: wf.id,
      waterfall: wf,
      poolId: pool.id,
      poolRect: { minX: pool.minX, maxX: pool.maxX, minZ: pool.minZ, maxZ: pool.maxZ },
      rect,
      waterY: wf.topY - 0.05,
    });
  }
}

export function createCityPlan() {
  const plan = {
    buildings: [],
    props: [],
    basins: [],
    plazaTiles: [],
  };
  addCentralInner(plan);
  addCentralOuter(plan);
  addSatelliteBuildings(plan);
  addCentralProps(plan);
  addSatelliteProps(plan);
  addBasins(plan);
  return plan;
}

/**
 * Strict deterministic placement validation. Returns an array of human-readable
 * violations; empty means the plan respects every contract constraint.
 */
export function validateCityPlan(plan) {
  const v = [];
  const fail = (msg) => v.push(msg);

  // 1. Building footprint / envelope rules.
  for (const b of plan.buildings) {
    const f = b.footprint;
    const env = b.env;
    const cornerRadii = rectCornerRadii(f);
    const minCorner = Math.min(...cornerRadii);
    const maxCorner = Math.max(...cornerRadii);

    if (b.island === 'central') {
      if (b.district === 'inner') {
        if (minCorner < CENTRAL.innerBuildings.minCornerR || maxCorner > CENTRAL.innerBuildings.maxCornerR) {
          fail(`${b.id}: inner footprint corner radii ${minCorner.toFixed(2)}..${maxCorner.toFixed(2)} outside 13.0..22.8`);
        }
        const envMax = rectMaxRadius(env);
        if (envMax > CENTRAL.metroCorridorR[0] - 0.2) {
          fail(`${b.id}: inner detail envelope reaches r ${envMax.toFixed(2)} into metro corridor (23.2)`);
        }
        if (rectMinRadius(env) < CENTRAL.spireReservedRadius) {
          fail(`${b.id}: inner envelope intrudes into spire/plaza r ${rectMinRadius(env).toFixed(2)}`);
        }
      } else if (b.district === 'outer') {
        if (minCorner < CENTRAL.outerBuildings.minCornerR) {
          fail(`${b.id}: outer footprint corner radius ${minCorner.toFixed(2)} < 38.2`);
        }
        if (Math.max(Math.abs(f.minX), Math.abs(f.maxX), Math.abs(f.minZ), Math.abs(f.maxZ)) > CENTRAL.outerBuildings.maxAbsXZ) {
          fail(`${b.id}: outer footprint extends past |x|,|z| <= 43.0`);
        }
        if (Math.max(Math.abs(env.minX), Math.abs(env.maxX), Math.abs(env.minZ), Math.abs(env.maxZ)) > CENTRAL.outerBuildings.maxAbsXZ) {
          fail(`${b.id}: outer detail envelope extends past |x|,|z| <= 43.0`);
        }
        if (rectMinRadius(env) <= CENTRAL.ringRoad.outerR) {
          fail(`${b.id}: outer envelope intrudes into ring road`);
        }
        if (b.capTop > OUTER_CAP_Y) fail(`${b.id}: outer cap ${b.capTop} > 24`);
      }
      if (b.baseY + b.h > b.capTop) {
        fail(`${b.id}: body top ${(b.baseY + b.h).toFixed(2)} exceeds cap ${b.capTop}`);
      }
      if (b.district === 'inner' && b.capTop > INNER_CAP_Y) fail(`${b.id}: inner cap > 42`);
    } else {
      const island = ISLAND_BY_ID[b.island];
      const [icx, topY, icz] = island.center;
      const [hx, hz] = island.half;
      const plateau = { minX: icx - hx, maxX: icx + hx, minZ: icz - hz, maxZ: icz + hz };
      const inner = expandRect(plateau, -1.2);
      if (!insideRect(f, inner)) {
        fail(`${b.id}: footprint not 1.2m inside ${b.island} plateau`);
      }
      if (!insideRect(env, inner)) {
        fail(`${b.id}: detail envelope not 1.2m inside ${b.island} plateau`);
      }
      if (rectHitsReserved(env.minX, env.maxX, env.minZ, env.maxZ, 0.8)) {
        const hit = rectHitsReserved(env.minX, env.maxX, env.minZ, env.maxZ, 0.8);
        fail(`${b.id}: detail envelope overlaps reserved ${hit.id} (+0.8m)`);
      }
      if (b.capTop > SATELLITE_CAP_Y) fail(`${b.id}: satellite cap ${b.capTop} > 12.2`);
      if (b.baseY + b.h > SATELLITE_CAP_Y) fail(`${b.id}: body top > 12.2`);
      if (Math.abs(b.baseY - topY) > 1e-9) fail(`${b.id}: baseY ${b.baseY} != island.top ${topY}`);
    }
    // Top cap present for all buildings.
    if (b.baseY + b.h > b.capTop + 1e-6) fail(`${b.id}: body top exceeds cap`);
  }

  // Central buildings must avoid every reserved rectangle (+0.8m).
  for (const b of plan.buildings) {
    if (b.island !== 'central') continue;
    const hit = rectHitsReserved(b.env.minX, b.env.maxX, b.env.minZ, b.env.maxZ, 0.8);
    if (hit) fail(`${b.id}: envelope overlaps reserved ${hit.id} (+0.8m)`);
    if (b.district === 'inner' || b.district === 'outer') {
      // make sure central buildings don't sit in metro corridor or ring road
      const rMin = rectMinRadius(b.env);
      if (b.district === 'inner') {
        if (rMin < CENTRAL.spireReservedRadius) fail(`${b.id}: envelope inside spire zone`);
      }
      if (b.district === 'outer' && rMin <= CENTRAL.ringRoad.outerR) {
        fail(`${b.id}: outer envelope inside ring road`);
      }
    }
  }

  // 2. Building-building non-overlap (use detail envelopes so protrusions never collide).
  for (let i = 0; i < plan.buildings.length; i++) {
    for (let j = i + 1; j < plan.buildings.length; j++) {
      const a = plan.buildings[i];
      const b = plan.buildings[j];
      if (a.island !== b.island) continue;
      if (rectsOverlap(a.env, b.env, 0)) {
        fail(`buildings overlap: ${a.id} and ${b.id}`);
      }
    }
  }

  // 3. Props.
  for (const p of plan.props) {
    const r = p.rect;
    if (p.island === 'central') {
      const dist = Math.hypot(p.x, p.z);
      const near = Math.max(Math.abs(r.minX), Math.abs(r.maxX), Math.abs(r.minZ), Math.abs(r.maxZ));
      const allowedBand =
        (dist <= 22.9 && near <= 22.9) || (dist >= 37.7 && dist <= 43.2 && near <= 43.2);
      if (!allowedBand) fail(`${p.id}: central prop at r ${dist.toFixed(2)} outside allowed prop bands`);
      if (dist < CENTRAL.spireReservedRadius) {
        // Plaza props are allowed inside the plaza, but only in the diagonal pockets r 8.8..11.2.
        const cornerMin = Math.min(...rectCornerRadii(r));
        if (dist < 8.8 || rectMaxRadius(r) > 11.2 || cornerMin < 8.8) {
          fail(`${p.id}: plaza prop outside diagonal pocket r 8.8..11.2`);
        }
      }
      // Keep props out of the metro corridor and ring road explicitly.
      if (rectMinRadius(r) >= CENTRAL.metroCorridorR[0] && rectMaxRadius(r) <= CENTRAL.metroCorridorR[1]) {
        // unless in outer band; we already check bands
      }
      if (rectMinRadius(r) < CENTRAL.metroCorridorR[1] && rectMaxRadius(r) > CENTRAL.metroCorridorR[0]) {
        fail(`${p.id}: prop intersects metro corridor r 23.2..32.1`);
      }
      if (rectMinRadius(r) < CENTRAL.ringRoad.outerR && rectMaxRadius(r) > CENTRAL.ringRoad.innerR) {
        fail(`${p.id}: prop intersects ring road r 32.6..37.0`);
      }
    } else {
      const island = ISLAND_BY_ID[p.island];
      const [icx, , icz] = island.center;
      const [hx, hz] = island.half;
      const inner = { minX: icx - hx + 1.2, maxX: icx + hx - 1.2, minZ: icz - hz + 1.2, maxZ: icz + hz - 1.2 };
      if (!insideRect(r, inner)) fail(`${p.id}: prop not 1.2m inside ${p.island} plateau`);
    }
    if (rectHitsReserved(r.minX, r.maxX, r.minZ, r.maxZ, 0.8)) {
      const hit = rectHitsReserved(r.minX, r.maxX, r.minZ, r.maxZ, 0.8);
      fail(`${p.id}: prop overlaps reserved ${hit.id} (+0.8m)`);
    }
    for (const b of plan.buildings) {
      if (b.island !== p.island) continue;
      if (rectsOverlap(r, b.env, 0.1)) fail(`${p.id}: prop overlaps building ${b.id}`);
    }
    if (p.type === 'tree' || p.type === 'blossom') {
      if (p.island === 'central' && p.z < -30 && p.z > -42) {
        // Northgate side check is handled by reserved rect; keep explicit.
      }
    }
  }

  // Prop-prop overlap.
  for (let i = 0; i < plan.props.length; i++) {
    for (let j = i + 1; j < plan.props.length; j++) {
      const a = plan.props[i];
      const b = plan.props[j];
      if (a.island !== b.island) continue;
      if (rectsOverlap(a.rect, b.rect, 0.05)) fail(`props overlap: ${a.id} and ${b.id}`);
    }
  }

  // 4. Basins inside pool rects and matching waterfalls.
  for (const basin of plan.basins) {
    if (!insideRect(basin.rect, basin.poolRect)) {
      fail(`basin ${basin.id}: surface rect not inside ${basin.poolId}`);
    }
    if (basin.waterY > basin.waterfall.topY) fail(`basin ${basin.id}: water above topY`);
    if (basin.waterY < basin.waterfall.topY - 0.2) fail(`basin ${basin.id}: water too low`);
  }
  if (plan.basins.length !== WATERFALLS.length) fail('basin count does not match WATERFALLS');

  // 5. Spire/plaza ground geometry stays within r < 11.5 (checked in builder too).
  return v;
}

export const CITY_LIMITS = {
  DETAIL_PAD,
  SATELLITE_CAP_Y,
  INNER_CAP_Y,
  OUTER_CAP_Y,
};
