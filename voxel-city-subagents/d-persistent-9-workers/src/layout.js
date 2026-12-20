// Aurelia — shared world layout contract.
// Every subsystem (city, sky, rail, air traffic, camera, UI) builds against this file.
// Pure deterministic geometry: no randomness, no side effects outside module caches.

import * as THREE from 'three';

export const TRACK_Y = 13;          // top of track ties / wheel contact plane
export const GROUND_Y = 0.5;        // top surface of top-layer ground voxels (voxel centers at y = 0)
export const CLOUD_SEA_Y = -27;
export const WORLD = {
  minX: -170, maxX: 170, minZ: -125, maxZ: 125,
  minY: -52, maxY: 92,
  center: [0, 16, 0],
};

// ---------------------------------------------------------------------------
// Islands. Voxel columns are one unit wide; the top ground layer has its
// voxel centers at y = 0 (surface at y = 0.5). Islands taper underneath toward
// `bottom`. `isInIsland` is the single source of truth for land vs. open cloud.
// ---------------------------------------------------------------------------
export const ISLANDS = [
  {
    id: 'main', name: 'Aurelia', cx: 0, cz: 0, rx: 84, rz: 70,
    wobble: 0.05, phase: 0.6, bottom: -36, top: 0, capital: true,
  },
  {
    id: 'aerie', name: 'Aerie Heights', cx: 120, cz: 0, rx: 33, rz: 32,
    wobble: 0.07, phase: 1.9, bottom: -29, top: 0, capital: false,
  },
  {
    id: 'blossom', name: 'Blossom Isle', cx: -120, cz: 0, rx: 31, rz: 31,
    wobble: 0.075, phase: 3.1, bottom: -27, top: 0, capital: false,
  },
  {
    id: 'lantern', name: 'Lantern Islet', cx: 54, cz: 93, rx: 16, rz: 14,
    wobble: 0.08, phase: 4.2, bottom: -20, top: 0, capital: false, islet: true,
  },
];

/** Normalized shape function; values <= 1 are land. */
export function islandShape(island, x, z, margin = 0) {
  const rx = island.rx + margin;
  const rz = island.rz + margin;
  const nx = (x - island.cx) / rx;
  const nz = (z - island.cz) / rz;
  const rho = Math.hypot(nx, nz);
  const a = Math.atan2(nz, nx);
  const wob = island.wobble * (
    0.55 * Math.sin(3 * a + island.phase) +
    0.28 * Math.sin(5 * a + island.phase * 1.7 + 0.8) +
    0.17 * Math.sin(8 * a - island.phase * 0.6 + 1.9)
  );
  return rho / (1 + wob);
}

export function isInIsland(island, x, z, margin = 0) {
  return islandShape(island, x, z, margin) <= 1;
}

export function islandAt(x, z, margin = 0) {
  for (const island of ISLANDS) {
    if (isInIsland(island, x, z, margin)) return island;
  }
  return null;
}

/** Top surface Y if (x,z) is over land, otherwise null. */
export function groundAt(x, z) {
  return islandAt(x, z) ? GROUND_Y : null;
}

// ---------------------------------------------------------------------------
// Rail routes. Closed loops, 14 control points each, Catmull-Rom centripetal.
// All track sits at TRACK_Y. `u` is normalized arc length [0, 1).
// ---------------------------------------------------------------------------
export const ROUTE_DEFS = {
  orbital: {
    id: 'orbital',
    name: 'Orbital Line',
    short: 'ORB',
    color: '#ffc857',
    glow: 0xffb23e,
    points: [
      [52, TRACK_Y, 0], [45, TRACK_Y, 22], [28, TRACK_Y, 36], [0, TRACK_Y, 41],
      [-28, TRACK_Y, 36], [-45, TRACK_Y, 22], [-52, TRACK_Y, 0], [-45, TRACK_Y, -22],
      [-28, TRACK_Y, -36], [0, TRACK_Y, -41], [28, TRACK_Y, -36], [45, TRACK_Y, -22],
    ],
  },
  meridian: {
    id: 'meridian',
    name: 'Meridian Skyway',
    short: 'MER',
    color: '#59dcff',
    glow: 0x3fc8ff,
    points: [
      [-120, TRACK_Y, 0], [-102, TRACK_Y, 15], [-72, TRACK_Y, 25], [-28, TRACK_Y, 25],
      [24, TRACK_Y, 25], [64, TRACK_Y, 25], [96, TRACK_Y, 16], [120, TRACK_Y, 0],
      [98, TRACK_Y, -16], [64, TRACK_Y, -25], [24, TRACK_Y, -25], [-28, TRACK_Y, -25],
      [-72, TRACK_Y, -25], [-102, TRACK_Y, -15],
    ],
  },
};

export const ROUTE_IDS = Object.keys(ROUTE_DEFS);

const curveCache = new Map();
export function getRouteCurve(routeId) {
  let curve = curveCache.get(routeId);
  if (!curve) {
    const def = ROUTE_DEFS[routeId];
    curve = new THREE.CatmullRomCurve3(
      def.points.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
      true,
      'centripetal',
    );
    curve.arcLengthDivisions = 1600;
    curve.updateArcLengths();
    curveCache.set(routeId, curve);
  }
  return curve;
}

const sampleCache = new Map();
export function getRouteSamples(routeId, count = 400) {
  const key = `${routeId}:${count}`;
  let samples = sampleCache.get(key);
  if (!samples) {
    const curve = getRouteCurve(routeId);
    samples = curve.getSpacedPoints(count); // count + 1 points, last === first on closed curves
    sampleCache.set(key, samples);
  }
  return samples;
}

export function routePoint(routeId, u, target = new THREE.Vector3()) {
  return getRouteCurve(routeId).getPointAt(((u % 1) + 1) % 1, target);
}

export function routeTangent(routeId, u, target = new THREE.Vector3()) {
  return getRouteCurve(routeId).getTangentAt(((u % 1) + 1) % 1, target);
}

// ---------------------------------------------------------------------------
// Stations. u values sit on the smooth track centerline. City generation keeps
// a clear plaza of radius STATION_CLEAR_RADIUS around every station; the rail
// module builds the platforms, canopies and access towers inside that circle.
// ---------------------------------------------------------------------------
export const STATION_CLEAR_RADIUS = 11.5;

export const STATIONS = [
  // Orbital Line — four cardinal stations.
  { id: 'lumen', routeId: 'orbital', name: 'Lumen Gate', u: 0.0, accent: 0xffc857 },
  { id: 'solstice', routeId: 'orbital', name: 'Solstice Central', u: 0.25, accent: 0xffc857 },
  { id: 'market', routeId: 'orbital', name: 'Market Row', u: 0.5, accent: 0xffb347 },
  { id: 'observatory', routeId: 'orbital', name: 'Observatory', u: 0.75, accent: 0xffd98a },

  // Meridian Skyway — five stations, including both island terminals.
  { id: 'blossom', routeId: 'meridian', name: 'Blossom Terminal', u: 0.0, accent: 0x67e0ff },
  { id: 'clover', routeId: 'meridian', name: 'Clover Halt', u: 0.11, accent: 0x59dcff },
  { id: 'mercat', routeId: 'meridian', name: 'Mercat Skyway', u: 0.2975, accent: 0x59dcff },
  { id: 'aerie', routeId: 'meridian', name: 'Aerie Terminal', u: 0.5, accent: 0x7de6ff },
  { id: 'glassworks', routeId: 'meridian', name: 'Glassworks', u: 0.7725, accent: 0x59dcff },
];

const stationVecCache = new Map();
export function stationPosition(stationId) {
  let v = stationVecCache.get(stationId);
  if (!v) {
    const st = STATIONS.find((s) => s.id === stationId);
    if (!st) throw new Error(`Unknown station: ${stationId}`);
    v = routePoint(st.routeId, st.u);
    stationVecCache.set(stationId, v);
  }
  return v;
}

export function stationsForRoute(routeId) {
  return STATIONS.filter((s) => s.routeId === routeId).sort((a, b) => a.u - b.u);
}

// ---------------------------------------------------------------------------
// Track crossings. Computed once from the two centerlines. At every crossing
// the rail module builds a diamond junction and the traffic controller enforces
// mutual exclusion (only one train may occupy a crossing zone at a time).
// ---------------------------------------------------------------------------
function computeCrossings() {
  const a = getRouteSamples('orbital', 900);
  const b = getRouteSamples('meridian', 1400);
  const found = [];
  const nA = a.length - 1;
  const nB = b.length - 1;
  for (let i = 0; i < nA; i++) {
    const ax = a[i].x, az = a[i].z, bx = a[i + 1].x, bz = a[i + 1].z;
    for (let j = 0; j < nB; j++) {
      const cx = b[j].x, cz = b[j].z, dx = b[j + 1].x, dz = b[j + 1].z;
      const den = (bx - ax) * (dz - cz) - (bz - az) * (dx - cx);
      if (Math.abs(den) < 1e-9) continue;
      const t = ((cx - ax) * (dz - cz) - (cz - az) * (dx - cx)) / den;
      const s = ((cx - ax) * (bz - az) - (cz - az) * (bx - ax)) / den;
      if (t < 0 || t > 1 || s < 0 || s > 1) continue;
      const x = ax + t * (bx - ax);
      const z = az + t * (bz - az);
      if (found.some((h) => Math.hypot(h.x - x, h.z - z) < 6)) continue;
      found.push({
        x, z, y: TRACK_Y,
        orbitalU: (i + t) / nA,
        meridianU: (j + s) / nB,
      });
    }
  }
  found.sort((p, q) => p.orbitalU - q.orbitalU);
  return found.map((c, idx) => ({
    ...c,
    id: `junction-${idx + 1}`,
    // half-length of the mutually-excluded zone along each route, in world units
    zonePad: 4.6,
  }));
}

export const CROSSINGS = computeCrossings();

/** Extra track-side clearance (excluding station circles) the city must keep free. */
export const TRACK_CLEAR_RADIUS = 8.2;

/**
 * Distance from an XZ point to the nearest track centerline of either route.
 * Returns { dist, routeId, u, x, z, index } for the closest sample.
 */
const corridorSamples = [
  ...getRouteSamples('orbital', 420).slice(0, -1).map((p, index) => ({ p, routeId: 'orbital', index, n: 420 })),
  ...getRouteSamples('meridian', 720).slice(0, -1).map((p, index) => ({ p, routeId: 'meridian', index, n: 720 })),
];
export function nearestTrack(x, z) {
  let best = Infinity;
  let bestHit = null;
  for (const s of corridorSamples) {
    const dx = s.p.x - x;
    const dz = s.p.z - z;
    const d2 = dx * dx + dz * dz;
    if (d2 < best) {
      best = d2;
      bestHit = s;
    }
  }
  return {
    dist: Math.sqrt(best),
    routeId: bestHit.routeId,
    u: bestHit.index / bestHit.n,
    x: bestHit.p.x,
    z: bestHit.p.z,
    lift: TRACK_Y,
  };
}

/** True if an XZ point is inside any rail corridor or station plaza. */
export function inTrackReserve(x, z, extra = 0) {
  if (nearestTrack(x, z).dist < TRACK_CLEAR_RADIUS + extra) return true;
  for (const st of STATIONS) {
    const p = stationPosition(st.id);
    if (Math.hypot(p.x - x, p.z - z) < STATION_CLEAR_RADIUS + extra) return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Design palette (hex numbers for three.js, CSS strings for UI).
// ---------------------------------------------------------------------------
export const PALETTE = {
  // sky / atmosphere
  skyTopDay: 0x2f7fd6,
  skyHorizonDay: 0xbfe6ff,
  skyTopGolden: 0x27356f,
  skyHorizonGolden: 0xffb068,
  skyTopDusk: 0x161a45,
  skyHorizonDusk: 0xf06b6d,
  skyTopNight: 0x050916,
  skyHorizonNight: 0x14264d,
  // landmarks & districts
  cream: 0xf1e3c8, limestone: 0xe4d3b2, sandstone: 0xd8b88a, terracotta: 0xd2734c,
  brick: 0xb9583f, coral: 0xe98562, blush: 0xf2b4b0, ochre: 0xf2c14e, gold: 0xffcf5a,
  teal: 0x2a9d9a, turquoise: 0x4fc8c0, navy: 0x24406b, cobalt: 0x3565b8, slate: 0x4a5c7a,
  plaza: 0xd9cdb8, stone: 0x9c9488, charcoal: 0x343a4a, roofRed: 0xb6453a, roofBlue: 0x315a8c,
  roofGreen: 0x3d7a66, copperVerdigris: 0x58a896, foliage: 0x3f8f5a, foliageDark: 0x2c6b4a,
  foliageLight: 0x74b860, blossom: 0xffb7d0, blossomDeep: 0xf58bb4, pine: 0x2f6d59,
  grass: 0x6fae5c, grassLight: 0x8bc46b, grassDry: 0xc8b36a, soil: 0x8a5a3c,
  rock: 0x877a72, rockDark: 0x655b5c, rockWarm: 0xa38a76, cliffMoss: 0x5f7f5b,
  water: 0x42a9d8, waterDeep: 0x2378b5, waterfall: 0x9fe4ff,
  windowLit: 0xffd27a, windowWarm: 0xffb45e, windowCool: 0x9fe1ff,
  neonPink: 0xff5fa2, neonCyan: 0x47e6ff, neonLime: 0xa9ff6b,
  cloud: 0xfff6ea, cloudShade: 0xd8d9ee,
};

export default {
  TRACK_Y, GROUND_Y, CLOUD_SEA_Y, WORLD, ISLANDS, ROUTE_DEFS, ROUTE_IDS,
  STATIONS, CROSSINGS, PALETTE, TRACK_CLEAR_RADIUS, STATION_CLEAR_RADIUS,
};
