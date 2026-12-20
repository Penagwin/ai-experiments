// Single source of truth for world coordinates, transit routes, and reserved zones.
// All scene modules import from here so independently written systems do not collide.
//
// Coordinate conventions:
//   +X = east, +Z = south, +Y = up. One unit is roughly one metre.
//   Box positions are given as [x, y, z] with y meaning the BOTTOM of the object
//   unless the field name says otherwise (e.g. hubY, topY, trackY).

/** Normalized direction from the world toward the sun (west-southwest, low golden hour). */
export const SUN_DIRECTION = [-0.7884, 0.5341, 0.3052];

/** Height of the continuous cloud sea surface. Voxel cloud cubes stay below -32.2. */
export const CLOUD_SEA_Y = -36.5;

export const PALETTE = {
  sun: '#ffb55f',
  skyTop: '#101646',
  skyMid: '#5c3597',
  skyHorizon: '#ff6f55',
  fog: '#b56f8d',

  ink: '#171a33',
  stone: '#3a3f5e',
  slate: '#4b5378',
  mauve: '#6d5c86',
  plum: '#463553',
  sand: '#b98a7a',
  cream: '#f2d8b8',
  brick: '#9c5348',
  rust: '#c96c4d',

  neonCyan: '#5fe6ff',
  neonPink: '#ff5fa2',
  neonAmber: '#ffb347',
  neonLime: '#8dffb0',
  neonViolet: '#a47bff',

  windowWarm: '#ffd27a',
  windowCool: '#9fe8ff',
  windowDark: '#232846',

  grass: '#4e8a6d',
  moss: '#3d6d63',
  leaf: '#63a876',
  pine: '#35675c',
  blossom: '#f09ab0',

  cloudLit: '#ffecd8',
  cloudShade: '#8272c2',
};

/**
 * Floating islands. `center` is [x, topY, z] where topY is the walkable surface height.
 * `half` is the [halfX, halfZ] extent of the top plateau. Building footprints on
 * satellites must stay at least 1.2m inside this rectangle.
 * `lowestY` is the lowest point any rock geometry may reach.
 */
export const ISLANDS = [
  {
    id: 'central',
    name: 'Aurelia',
    center: [0, 0, 0],
    top: 0,
    half: [44, 44],
    lowestY: -30.2,
    archetype: 'capital',
  },
  {
    id: 'east',
    name: 'Solstice',
    center: [98, 2, 8],
    top: 2,
    half: [17, 22],
    lowestY: -18,
    archetype: 'neon',
  },
  {
    id: 'south',
    name: 'Harbor',
    center: [10, 1, 98],
    top: 1,
    half: [21, 16],
    lowestY: -18,
    archetype: 'harbor',
  },
  {
    id: 'west',
    name: 'Verdant',
    center: [-94, 4, -24],
    top: 4,
    half: [17, 20],
    lowestY: -19,
    archetype: 'garden',
  },
];

export const ISLAND_BY_ID = Object.fromEntries(ISLANDS.map((island) => [island.id, island]));

/**
 * Central island zoning. All radii are horizontal distances from the world origin.
 *
 *  - Spire / plaza:        r < 11.5              (no buildings)
 *  - Inner city buildings: every footprint corner between r 13.0 and r 22.8
 *  - Metro corridor:       r 23.2 .. 32.1        (no buildings or props above ground)
 *  - Ring road:            r 32.6 .. 37.0        (Life owns the surface; City only builds the plateau below)
 *  - Outer city buildings: every footprint corner r >= 38.2, inside |x|,|z| <= 43.0
 *
 * The top plateau is a square |x|,|z| <= 44 whose walkable surface is y = 0.
 */
export const CENTRAL = {
  top: 0,
  groundY: 0,
  half: 44,
  spireReservedRadius: 11.5,
  innerBuildings: { minCornerR: 13.0, maxCornerR: 22.8 },
  metroCorridorR: [23.2, 32.1],
  ringRoad: {
    centerRadius: 34.8,
    width: 4.4,
    innerR: 32.6,
    outerR: 37.0,
    innerLaneR: 33.8,
    outerLaneR: 35.8,
    surfaceY: 0.14,
  },
  outerBuildings: { minCornerR: 38.2, maxAbsXZ: 43.0 },
  /** Ground-level props (trees, lamps) are allowed only inside r < 31.8 or outside r > 37.6. */
  propBandsR: [
    [0, 31.8],
    [37.6, 43.2],
  ],
};

/**
 * World-space rectangles that no City building, rock, or ground prop may intersect
 * (with an additional clearance of at least 0.8m). Life and Transit own the objects inside.
 */
export const RESERVED_RECTS = [
  { id: 'station-northgate', owner: 'cloudline', minX: -18, maxX: 6, minZ: -55, maxZ: -42 },
  { id: 'station-solstice', owner: 'cloudline', minX: 91, maxX: 105, minZ: -4, maxZ: 20 },
  { id: 'station-harbor', owner: 'cloudline', minX: -2, maxX: 22, minZ: 91, maxZ: 105 },
  { id: 'station-verdant', owner: 'cloudline', minX: -101, maxX: -87, minZ: -36, maxZ: -12 },
  { id: 'ferris-wheel', owner: 'life', minX: -14, maxX: 8, minZ: 104, maxZ: 113 },
  { id: 'pool-west', owner: 'city', minX: -111.6, maxX: -106.4, minZ: -37.6, maxZ: -31.4 },
  { id: 'pool-east', owner: 'city', minX: 111.4, maxX: 115.6, minZ: 16.4, maxZ: 21.6 },
  { id: 'pool-south', owner: 'city', minX: 19, maxX: 25, minZ: 110.4, maxZ: 114.6 },
];

/** Decorative sky turbines on private floating rocks, owned by Life. */
export const SKY_TURBINES = [
  { id: 'turbine-north', x: -50, z: -96, topY: 22, towerHeight: 9, bladeRadius: 5.4, phase: 0.4, reserveRadius: 13 },
  { id: 'turbine-east', x: 138, z: 56, topY: 20, towerHeight: 8.5, bladeRadius: 5.0, phase: 1.3, reserveRadius: 12 },
];

/**
 * Two closed rail circuits, ordered in direction of travel.
 *
 * cloudline: 4-car express trains on a floating sky viaduct. 3 trains.
 * meridian:  3-car metro on a circular elevated loop around the spire. 2 trains.
 *
 * Track geometry is built from the CatmullRomCurve3 through `points` (closed).
 * Stations are the exact world positions `stop.position`; `pointIndex` is the control
 * point they coincide with (use nearest arc sample for robustness).
 */
export const RAIL_LINES = [
  {
    id: 'cloudline',
    name: 'Cloudline',
    shortName: 'CL',
    kind: 'sky',
    color: '#ff7559',
    glowColor: '#ffb38f',
    points: [
      [-6, 16.0, -48.0],
      [-30, 17.0, -62.5],
      [-62, 18.2, -69.0],
      [-88, 19.0, -55.5],
      [-94, 19.0, -24.0],
      [-102.5, 18.6, 8.0],
      [-92.0, 18.1, 40.0],
      [-66.0, 17.6, 68.0],
      [-36.0, 17.2, 85.0],
      [-12.0, 17.0, 94.0],
      [10.0, 17.0, 98.0],
      [40.0, 17.2, 103.0],
      [72.0, 17.4, 92.0],
      [97.0, 17.4, 68.0],
      [110.0, 17.3, 40.0],
      [98.0, 17.0, 8.0],
      [83.0, 16.7, -17.0],
      [58.0, 16.4, -38.0],
      [28.0, 16.2, -50.0],
    ],
    stops: [
      { id: 'northgate', name: 'Northgate', pointIndex: 0, position: [-6, 16, -48] },
      { id: 'verdant', name: 'Verdant West', pointIndex: 4, position: [-94, 19, -24] },
      { id: 'harbor', name: 'Harbor South', pointIndex: 10, position: [10, 17, 98] },
      { id: 'solstice', name: 'Solstice East', pointIndex: 15, position: [98, 17, 8] },
    ],
    cruiseSpeed: 15.5,
    accel: 3.6,
    brake: 4.8,
    dwell: 2.8,
    carCount: 4,
    carLength: 4.6,
    carGap: 0.42,
    carWidth: 2.5,
    carHeight: 2.8,
    trainCount: 3,
    blockCount: 8,
    startOffsets: [0.025, 0.36, 0.685],
    dwellOffsets: [0.0, 0.6, 1.4],
    trackGauge: 2.0,
    labelOffset: [0, 8.4, 0],
  },
  {
    id: 'meridian',
    name: 'Meridian Loop',
    shortName: 'ML',
    kind: 'metro',
    color: '#52dcff',
    glowColor: '#b9f2ff',
    radius: 28.0,
    trackY: 10.4,
    points: Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2;
      return [Math.cos(a) * 28, 10.4, Math.sin(a) * 28];
    }),
    stops: [
      { id: 'meridian', name: 'Meridian', pointIndex: 0, position: [28, 10.4, 0] },
      { id: 'harborview', name: 'Harborview', pointIndex: 4, position: [0, 10.4, 28] },
      { id: 'aurora', name: 'Aurora', pointIndex: 8, position: [-28, 10.4, 0] },
      { id: 'highgarden', name: 'Highgarden', pointIndex: 12, position: [0, 10.4, -28] },
    ],
    cruiseSpeed: 8.6,
    accel: 3.0,
    brake: 3.8,
    dwell: 1.9,
    carCount: 3,
    carLength: 4.2,
    carGap: 0.4,
    carWidth: 2.3,
    carHeight: 2.55,
    trainCount: 2,
    blockCount: 8,
    startOffsets: [0.055, 0.555],
    dwellOffsets: [0.0, 0.9],
    trackGauge: 1.8,
    labelOffset: [0, 7.2, 0],
  },
];

export const RAIL_BY_ID = Object.fromEntries(RAIL_LINES.map((line) => [line.id, line]));

/**
 * Life-owned attractions and traffic lanes. All radii are around the world origin.
 * Ring road lanes use the road surface height from CENTRAL.ringRoad.surfaceY.
 * Cars: bottom of wheels at y = 0.14. Air lanes are on rings at fixed altitude.
 */
export const ATTRACTIONS = {
  ferrisWheel: {
    x: -3,
    z: 108.5,
    groundY: 1,
    hubY: 12.2,
    radius: 8.5,
    depth: 1.7,
    /** Plane rotation about Y: 0 faces +Z (south), positive turns the plane toward +X. */
    rotY: 0.3,
    spokeCount: 12,
  },
  skyTurbines: SKY_TURBINES,
  groundTraffic: {
    lanes: [
      { id: 'inner', radius: CENTRAL.ringRoad.innerLaneR, dir: -1, count: 7, speedMin: 5.2, speedMax: 6.8, phase: 0.2 },
      { id: 'outer', radius: CENTRAL.ringRoad.outerLaneR, dir: 1, count: 6, speedMin: 6.0, speedMax: 7.8, phase: 1.1 },
    ],
    y: CENTRAL.ringRoad.surfaceY,
  },
  airTraffic: [
    { id: 'sky-taxi-lower', radius: 54, y: 30, dir: -1, count: 5, phase: 0.4, speedMin: 12, speedMax: 15 },
    { id: 'sky-taxi-upper', radius: 66, y: 36, dir: 1, count: 5, phase: 2.2, speedMin: 14, speedMax: 17 },
  ],
  /** Drones circle the spire's upper section, above the inner skyline (max roof top 42). */
  droneOrbit: { radius: 18, yMin: 52, yMax: 66, count: 14 },
};

/**
 * Waterfalls spilling off satellite rims. `x,z` is the rim point; `edge` is the outward
 * direction. City builds a small basin inset 2m from this rim point. Environment emits
 * falling particles from just outside the rim down to the cloud sea.
 */
export const WATERFALLS = [
  { id: 'west-fall', edge: 'west', x: -111.3, z: -34.5, topY: 4.1, width: 2.8, splashY: -33.5 },
  { id: 'east-fall', edge: 'east', x: 115.3, z: 19.0, topY: 2.1, width: 2.6, splashY: -33.5 },
  { id: 'south-fall', edge: 'south', x: 22.0, z: 114.3, topY: 1.1, width: 2.6, splashY: -33.5 },
];

/** Camera and cinematic constraints. */
export const CAMERA = {
  fov: 44,
  near: 0.5,
  far: 2400,
  heroPosition: [140, 78, 140],
  heroTarget: [-6, 13, 14],
  orbitTarget: [-4, 14, 6],
  cinematics: {
    /** Radius, height, and look-at height of the continuous establishing orbit. */
    radius: 198,
    height: 78,
    targetY: 13,
    /** Seconds for one full smooth revolution. */
    period: 96,
    /** Start angle in radians (atan2(z, x) convention); the hero sits at PI/4. */
    startAngle: Math.PI / 4,
    angleSpan: 0.72,
    verticalSwing: 5,
    radiusSwing: 7,
  },
  /** Environment dynamics keep airships beyond this radius; balloons stay in 128..155. */
  airshipMinRadius: 220,
  balloonRadiusBand: [128, 155],
};

/** Convenience: true when [minX,maxX]x[minZ,maxZ] overlaps a reserved rect (plus margin). */
export function rectHitsReserved(minX, maxX, minZ, maxZ, margin = 0.8) {
  for (const rect of RESERVED_RECTS) {
    if (
      minX < rect.maxX + margin &&
      maxX > rect.minX - margin &&
      minZ < rect.maxZ + margin &&
      maxZ > rect.minZ - margin
    ) {
      return rect;
    }
  }
  return null;
}

export function rectHitsRect(a, b, margin = 0) {
  return (
    a.minX < b.maxX + margin &&
    a.maxX > b.minX - margin &&
    a.minZ < b.maxZ + margin &&
    a.maxZ > b.minZ - margin
  );
}

/** Returns the island descriptor if [cx,cz,w,d] fits inside a satellite without hitting a reserved rect. */
export function satelliteFootprintAllowed(islandId, cx, cz, w, d, inset = 1.2, margin = 0.8) {
  const island = ISLAND_BY_ID[islandId];
  if (!island || island.id === 'central') return null;
  const minX = cx - w / 2;
  const maxX = cx + w / 2;
  const minZ = cz - d / 2;
  const maxZ = cz + d / 2;
  if (
    minX < island.center[0] - island.half[0] + inset ||
    maxX > island.center[0] + island.half[0] - inset ||
    minZ < island.center[2] - island.half[1] + inset ||
    maxZ > island.center[2] + island.half[1] - inset
  ) {
    return null;
  }
  if (rectHitsReserved(minX, maxX, minZ, maxZ, margin)) return null;
  return island;
}
