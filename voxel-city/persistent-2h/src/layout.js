import * as THREE from 'three';
import { fbm } from './utils.js';

/** Floating island definitions. `top` is the flat surface height. */
export const ISLANDS = [
  { id: 'main', name: 'Aurelia', x: 0, z: 0, rx: 34, rz: 31, top: 0, depth: 34, seed: 11, biome: 'city' },
  { id: 'se', name: 'Depot', x: 48, z: 28, rx: 15.5, rz: 13.5, top: 3, depth: 22, seed: 23, biome: 'depot' },
  { id: 'ne', name: 'Observatory', x: 33, z: -44, rx: 13, rz: 12, top: 17, depth: 20, seed: 37, biome: 'observatory' },
  { id: 'nw', name: 'Temple', x: -46, z: -34, rx: 14.5, rz: 13.5, top: 14, depth: 23, seed: 41, biome: 'temple' },
  { id: 'sw', name: 'Gardens', x: -43, z: 34, rx: 14.5, rz: 13.5, top: -2, depth: 21, seed: 53, biome: 'garden' },
];

export const ISLAND_BY_ID = Object.fromEntries(ISLANDS.map((i) => [i.id, i]));

/** Organic edge radius: 1.0 is the nominal ellipse, noise pushes coasts in and out. */
export function islandEdge(x, z, island) {
  const dx = (x - island.x) / island.rx;
  const dz = (z - island.z) / island.rz;
  const r = Math.hypot(dx, dz);
  const wobble = (fbm(x * 0.11 + 7.3, z * 0.11 - 2.1, island.seed, 2) - 0.5) * 0.2;
  return { r: r + wobble, dx, dz };
}

export function islandContains(x, z, island, limit = 0.985) {
  return islandEdge(x, z, island).r < limit;
}

/** Top surface at (x,z), or null when there is no solid ground below. */
export function groundAt(x, z) {
  let best = null;
  for (const island of ISLANDS) {
    const { r } = islandEdge(x, z, island);
    if (r < 0.985) {
      const edge = 0.985 - r;
      const y = island.top - (edge < 0.035 ? 0.55 : 0);
      if (!best || y > best.y) best = { island, y, edge };
    }
  }
  return best;
}

/**
 * Closed Cloudline Express loop. Points are [x, y, z] ordered roughly clockwise
 * around the archipelago, with long sky-bridges between the floating islands.
 */
const TRACK_POINTS = [
  [-2.0, 8.4, 25.5],
  [8.0, 8.8, 25.8],
  [18.0, 9.2, 25.4],
  [29.0, 9.8, 24.2],
  [38.5, 10.4, 23.4],
  [48.5, 11.0, 20.8],
  [57.5, 11.6, 24.5],
  [58.8, 12.0, 33.5],
  [52.5, 12.4, 39.2],
  [42.5, 12.8, 38.2],
  [37.6, 13.6, 31.5],
  [36.6, 15.2, 21.0],
  [39.8, 17.0, 7.5],
  [41.2, 19.4, -10.0],
  [40.2, 21.6, -27.5],
  [40.5, 23.6, -37.0],
  [34.0, 24.8, -42.5],
  [25.5, 24.4, -41.0],
  [19.5, 23.0, -35.0],
  [11.5, 21.2, -29.2],
  [-3.5, 19.8, -27.0],
  [-15.5, 18.8, -26.6],
  [-29.5, 19.2, -25.4],
  [-43.5, 20.2, -22.2],
  [-53.5, 20.4, -25.0],
  [-60.5, 18.5, -16.0],
  [-62.5, 15.6, -5.0],
  [-60.0, 13.0, 7.5],
  [-54.0, 10.5, 20.0],
  [-48.0, 8.8, 29.0],
  [-40.0, 8.0, 35.0],
  [-30.5, 8.3, 35.8],
  [-22.0, 8.8, 31.0],
  [-12.0, 8.6, 27.4],
];

export const TRACK_CURVE = new THREE.CatmullRomCurve3(
  TRACK_POINTS.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
  true,
  'centripetal',
  0.5
);
TRACK_CURVE.arcLengthDivisions = 5000;
TRACK_CURVE.updateArcLengths();
export const TRACK_LENGTH = TRACK_CURVE.getLength();

// Dense arc-length samples used for corridor tests, bridges and proximity.
const SAMPLE_COUNT = 900;
const trackSamples = [];
for (let i = 0; i < SAMPLE_COUNT; i++) {
  const p = TRACK_CURVE.getPointAt(i / SAMPLE_COUNT);
  trackSamples.push({ x: p.x, y: p.y, z: p.z, u: i / SAMPLE_COUNT });
}

/** 2D distance from (x,z) to the rail loop centerline. */
export function distanceToTrack(x, z) {
  let best = 1e9;
  for (let i = 0; i < SAMPLE_COUNT; i += 2) {
    const s = trackSamples[i];
    const dx = x - s.x;
    const dz = z - s.z;
    const d = dx * dx + dz * dz;
    if (d < best) best = d;
  }
  return Math.sqrt(best);
}

/** Exact-ish arc-length parameter for the station straight on the south side. */
export function findU(predicate) {
  let bestU = 0;
  let bestD = Infinity;
  for (let i = 0; i < 2000; i++) {
    const u = i / 2000;
    const p = TRACK_CURVE.getPointAt(u);
    const d = predicate(p, u);
    if (d < bestD) {
      bestD = d;
      bestU = u;
    }
  }
  return bestU;
}

export const STATION_U = findU((p) => Math.hypot(p.x - 5.5, p.z - 25.65));

/**
 * Finds contiguous stretches of the loop that have no ground underneath.
 * Returns [{u0,u1}] in normalized arc-length coordinates.
 */
export function findGapSpans(step = 0.0015) {
  const spans = [];
  let start = null;
  const n = Math.round(1 / step);
  for (let i = 0; i < n; i++) {
    const u = i / n;
    const p = TRACK_CURVE.getPointAt(u);
    const grounded = !!groundAt(p.x, p.z);
    if (!grounded && start === null) start = u;
    if (grounded && start !== null) {
      spans.push({ u0: start, u1: u });
      start = null;
    }
  }
  if (start !== null) spans.push({ u0: start, u1: 1 });
  // merge wrap-around span
  if (spans.length > 1 && spans[0].u0 === 0 && spans[spans.length - 1].u1 === 1) {
    const last = spans.pop();
    spans[0].u0 = last.u0 - 1;
  }
  // drop tiny spans
  return spans.filter((s) => s.u1 - s.u0 > 0.006);
}

export const GAP_SPANS = findGapSpans();
