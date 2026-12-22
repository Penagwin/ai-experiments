import * as THREE from 'three';
import { mulberry32, clamp, palette, buildInstancedBoxes, stdMaterial } from './utils.js';
import { STATIONS, EDGES, stationById } from './railLayout.js';

// ---------------------------------------------------------------------------
// Island / district definitions
// Island tops are flat platforms (surfaceHeight returns topY inside radius);
// rock cones taper below the top disc. All y values are the top surface.
// ---------------------------------------------------------------------------
const ISLAND_DEFS = [
  { id: 'main', name: 'Main Island', x: 0, y: 0, z: 0, radius: 55 },
  { id: 'east', name: 'East Shipyard', x: 95, y: -6, z: 20, radius: 34 },
  { id: 'west', name: 'West Trainyard', x: -95, y: -4, z: -10, radius: 32 },
  { id: 'sat1', name: 'Satellite Depot', x: 16, y: -6, z: 62, radius: 12 },
  { id: 'sat2', name: 'Southwest Satellite', x: -55, y: -8, z: 45, radius: 11 },
  { id: 'sat3', name: 'Northeast Satellite', x: 68, y: -10, z: -38, radius: 11 },
  { id: 'sat4', name: 'Northwest Satellite', x: -68, y: -9, z: -48, radius: 12 },
];

const DISTRICT_DEFS = [
  { id: 'central', name: 'Central Spire', x: 0, y: 0, z: 0, radius: 9, role: 'central', island: 'main' },
  { id: 'residential', name: 'Residential Quarter', x: 10, y: 0, z: -20, radius: 16, role: 'residential', island: 'main' },
  { id: 'gearworks', name: 'Gearworks', x: 24, y: 0, z: 30, radius: 16, role: 'factory', island: 'main' },
  { id: 'textile', name: 'Textile Works', x: -24, y: 0, z: 30, radius: 16, role: 'textile', island: 'main' },
  { id: 'market', name: 'Relic Market', x: -24, y: 0, z: -6, radius: 13, role: 'market', island: 'main' },
  { id: 'dockside', name: 'Dockside', x: 24, y: 0, z: 10, radius: 12, role: 'dockside', island: 'main' },
  { id: 'shipyard', name: 'Shipyard', x: 95, y: -6, z: 20, radius: 30, role: 'shipyard', island: 'east' },
  { id: 'trainyard', name: 'Trainyard', x: -95, y: -4, z: -10, radius: 27, role: 'trainyard', island: 'west' },
];

const WALL_COLORS = {
  residential: [palette.cream, palette.creamDark, palette.stone, 0xd8c8a8],
  factory: [palette.slate, palette.iron, palette.rust, palette.creamDark],
  textile: [palette.creamDark, palette.teal, palette.wood, palette.rust],
  market: [palette.brass, palette.cream, palette.copper, palette.teal],
  dockside: [palette.slate, palette.wood, palette.rust, palette.creamDark],
  shipyard: [palette.iron, palette.slate, palette.copper, palette.rust],
  trainyard: [palette.iron, palette.stone, palette.slate, palette.wood],
  central: [palette.brass, palette.cream, palette.stone],
};
const ROOF_COLORS = [palette.roof, palette.roofBlue, palette.iron, palette.copperDark, palette.slateDark];

function makeSoftCircleTexture() {
  if (typeof document === 'undefined') return null;
  try {
    const c = document.createElement('canvas'); c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255,255,255,0.9)');
    grad.addColorStop(0.55, 'rgba(255,255,255,0.45)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  } catch { return null; }
}

export function buildWorld(scene, state) {
  const rng = mulberry32(13371337);
  const target = (scene && scene.isScene) ? scene : (scene && scene.scene ? scene.scene : scene);
  const group = new THREE.Group();
  group.name = 'world';
  if (target && typeof target.add === 'function') target.add(group);

  // --- Rail clearance -------------------------------------------------------
  // Safety margins (kept): a building footprint must stay >=3.0 from every
  // station position and >=2.6 from every rail edge line. Distances are
  // measured from the whole axis-aligned footprint rectangle to the station
  // point / edge segment, not just from centre/corners: the old point-only
  // test with 5.0 / 3.2 thresholds rejected most of the ring districts even
  // when the footprint itself was well clear of the corridor.
  const stationPoints = STATIONS.map((s) => new THREE.Vector3(s.pos[0], s.pos[1], s.pos[2]));
  const edgeSegments = [];
  for (const [a, b] of EDGES) {
    edgeSegments.push([stationById[a].vec, stationById[b].vec]);
  }
  const distToSegment2d = (px, pz, a, b) => {
    const dx = b.x - a.x, dz = b.z - a.z;
    const len2 = dx * dx + dz * dz;
    let t = len2 === 0 ? 0 : ((px - a.x) * dx + (pz - a.z) * dz) / len2;
    t = clamp(t, 0, 1);
    return Math.hypot(px - (a.x + dx * t), pz - (a.z + dz * t));
  };
  const pointInRect = (px, pz, x, z, w, d) => Math.abs(px - x) <= w / 2 && Math.abs(pz - z) <= d / 2;
  const distPointToRect = (px, pz, x, z, w, d) =>
    Math.hypot(Math.max(Math.abs(px - x) - w / 2, 0), Math.max(Math.abs(pz - z) - d / 2, 0));
  const orient2d = (ax, az, bx, bz, cx, cz) => Math.sign((bx - ax) * (cz - az) - (bz - az) * (cx - ax));
  const onSeg2d = (ax, az, bx, bz, cx, cz) =>
    Math.min(ax, cx) <= bx && bx <= Math.max(ax, cx) && Math.min(az, cz) <= bz && bz <= Math.max(az, cz);
  const segmentsCross2d = (ax, az, bx, bz, cx, cz, dx, dz) => {
    const o1 = orient2d(ax, az, bx, bz, cx, cz), o2 = orient2d(ax, az, bx, bz, dx, dz);
    const o3 = orient2d(cx, cz, dx, dz, ax, az), o4 = orient2d(cx, cz, dx, dz, bx, bz);
    if (o1 !== o2 && o3 !== o4) return true;
    return (o1 === 0 && onSeg2d(ax, az, cx, cz, bx, bz)) || (o2 === 0 && onSeg2d(ax, az, dx, dz, bx, bz)) ||
      (o3 === 0 && onSeg2d(cx, cz, ax, az, dx, dz)) || (o4 === 0 && onSeg2d(cx, cz, bx, bz, dx, dz));
  };
  const distSegmentToRect = (a, b, x, z, w, d) => {
    const corners = [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]];
    if (pointInRect(a.x, a.z, x, z, w, d) || pointInRect(b.x, b.z, x, z, w, d)) return 0;
    for (let i = 0; i < 4; i++) {
      const [cx, cz] = corners[i], [nx, nz] = corners[(i + 1) % 4];
      if (segmentsCross2d(a.x, a.z, b.x, b.z, cx, cz, nx, nz)) return 0;
    }
    let best = Math.min(distPointToRect(a.x, a.z, x, z, w, d), distPointToRect(b.x, b.z, x, z, w, d));
    for (const [cx, cz] of corners) best = Math.min(best, distToSegment2d(cx, cz, a, b));
    return best;
  };
  const railClear = (x, z, w, d) =>
    stationPoints.every((s) => distPointToRect(s.x, s.z, x, z, w, d) >= 3.0) &&
    edgeSegments.every(([a, b]) => distSegmentToRect(a, b, x, z, w, d) >= 2.6);
  // Pools are circles: the rim itself must keep the same margins.
  const railClearCircle = (x, z, r) =>
    stationPoints.every((s) => Math.hypot(x - s.x, z - s.z) >= r + 3.0) &&
    edgeSegments.every(([a, b]) => distToSegment2d(x, z, a, b) >= r + 2.6);
  const islandById = Object.fromEntries(ISLAND_DEFS.map((d) => [d.id, d]));
  const insideIsland = (def, x, z, w, d) =>
    Math.hypot(x - def.x, z - def.z) + Math.hypot(w / 2, d / 2) + 0.75 < def.radius;

  const islands = ISLAND_DEFS.map((d) => {
    const center = new THREE.Vector3(d.x, d.y, d.z);
    return { id: d.id, name: d.name, center, position: center.clone(), radius: d.radius, topY: d.y, y: d.y };
  });
  const districts = DISTRICT_DEFS.map((d) => ({
    id: d.id, name: d.name, center: new THREE.Vector3(d.x, d.y, d.z),
    radius: d.radius, role: d.role, island: d.island,
  }));
  const districtById = Object.fromEntries(districts.map((d) => [d.id, d]));

  function surfaceHeight(x, z) {
    for (const d of ISLAND_DEFS) {
      if (Math.hypot(x - d.x, z - d.z) <= d.radius) return d.y;
    }
    return -999;
  }
  function findNearestDistrict(pos) {
    if (!pos) return null;
    const px = Array.isArray(pos) ? pos[0] : pos.x;
    const pz = Array.isArray(pos) ? pos[2] : pos.z;
    if (!Number.isFinite(px) || !Number.isFinite(pz)) return null;
    let best = null, bestDist = Infinity;
    for (const d of districts) {
      const dist = Math.hypot(px - d.center.x, pz - d.center.z);
      if (dist < bestDist) { bestDist = dist; best = d; }
    }
    return best;
  }

  // --- Landmarks placement (pools / clock tower) -----------------------------
  const poolCandidates = [
    { x: 12, z: -18, r: 4.5, island: 'main' },
    { x: -20, z: 24, r: 4, island: 'main' },
    { x: 97, z: -6, r: 4.5, island: 'east' },
    { x: -95, z: -32, r: 4, island: 'west' },
  ];
  const pools = [];
  for (const p of poolCandidates) {
    const def = islandById[p.island];
    if (Math.hypot(p.x - def.x, p.z - def.z) + p.r + 0.5 < def.radius && railClearCircle(p.x, p.z, p.r)) pools.push({ ...p, topY: def.y });
  }
  const clockCandidates = [[-14, 14], [14, -14], [-14, -18], [18, 14], [-18, 20], [16, 18]];
  let clockPos = null;
  for (const [cx, cz] of clockCandidates) {
    if (railClear(cx, cz, 5, 5) && insideIsland(islandById.main, cx, cz, 5, 5)) { clockPos = { x: cx, z: cz }; break; }
  }
  if (!clockPos) clockPos = { x: -14, z: 14 };

  const hullDefs = [
    { x: 95, z: -8, ry: 0.4, topY: -6 },
    { x: 114, z: 8, ry: -0.3, topY: -6 },
    { x: 84, z: -4, ry: 0.9, topY: -6 },
  ];

  // Reserved circles (landmarks) — buildings keep clear of these.
  const reserved = [
    { x: 0, z: 0, r: 9 },                              // central spire
    { x: clockPos.x, z: clockPos.z, r: 5.5 },          // clock tower
    { x: 95, z: 28, r: 5 },                            // shipyard crane
    ...pools.map((p) => ({ x: p.x, z: p.z, r: p.r + 1 })),
    ...hullDefs.map((h) => ({ x: h.x, z: h.z, r: 6 })),
  ];
  const reservedClear = (x, z, w, d) => {
    const ext = Math.hypot(w / 2, d / 2);
    return reserved.every((r) => Math.hypot(x - r.x, z - r.z) > r.r + ext);
  };

  // --- Building placement ----------------------------------------------------
  const buildings = [];   // {x,z,w,d,h,topY,districtId,role,chimney,color,trimColor,roofColor}
  const placed = [];      // footprint overlap guard
  // Footprint overlap guard: keep a 0.4 alley between buildings (was 0.9,
  // which on a 4.4 grid rejected most neighbours of 4-5 wide buildings).
  const overlapsPlaced = (x, z, w, d) =>
    placed.some((p) => Math.abs(x - p.x) < (w + p.w) / 2 + 0.4 && Math.abs(z - p.z) < (d + p.d) / 2 + 0.4);
  const tryPlace = (cand) => {
    const def = islandById[cand.island];
    if (!def || !insideIsland(def, cand.x, cand.z, cand.w, cand.d)) return false;
    if (!railClear(cand.x, cand.z, cand.w, cand.d)) return false;
    if (!reservedClear(cand.x, cand.z, cand.w, cand.d)) return false;
    if (overlapsPlaced(cand.x, cand.z, cand.w, cand.d)) return false;
    const colors = WALL_COLORS[cand.role] || WALL_COLORS.residential;
    const b = {
      x: cand.x, z: cand.z, w: cand.w, d: cand.d, h: cand.h, topY: def.y,
      districtId: cand.districtId, role: cand.role, chimney: !!cand.chimney,
      color: colors[Math.floor(rng() * colors.length)],
      trimColor: rng() < 0.5 ? palette.brass : palette.copper,
      roofColor: ROOF_COLORS[Math.floor(rng() * ROOF_COLORS.length)],
    };
    buildings.push(b); placed.push({ x: b.x, z: b.z, w: b.w, d: b.d });
    return b;
  };

  const record = (kind, b, extra = {}) => {
    const center = new THREE.Vector3(b.x, b.topY, b.z);
    return {
      id: extra.id || `${kind}-${buildings.indexOf(b)}`, name: extra.name || kind,
      kind, type: extra.type || kind, district: b.districtId, districtId: b.districtId,
      pos: center, center: center.clone(), position: center.clone(),
      x: b.x, z: b.z, w: b.w, d: b.d, width: b.w, depth: b.d, height: b.h, ...extra,
    };
  };

  // Special buildings first (warehouses / factories / shipyards / trainyard).
  const warehouses = [], factories = [], shipyards = [], trainyardSheds = [];
  let marketHall = null;
  const specials = [
    { type: 'factory', kind: 'factory', name: 'Gearworks Foundry', island: 'main', districtId: 'gearworks', role: 'factory', x: 20, z: 20, w: 6, d: 5, h: 6, chimney: true },
    { type: 'factory', kind: 'factory', name: 'Gearworks Annex', island: 'main', districtId: 'gearworks', role: 'factory', x: 13, z: 26, w: 5, d: 4, h: 5, chimney: true },
    { type: 'factory', kind: 'factory', name: 'Copper Works', island: 'main', districtId: 'gearworks', role: 'factory', x: 17, z: 12, w: 5, d: 5, h: 5, chimney: true },
    { type: 'factory', kind: 'factory', name: 'Textile Mill A', island: 'main', districtId: 'textile', role: 'textile', x: -22, z: 19, w: 6, d: 5, h: 5, chimney: true },
    { type: 'factory', kind: 'factory', name: 'Textile Mill B', island: 'main', districtId: 'textile', role: 'textile', x: -13, z: 26, w: 5, d: 4, h: 5, chimney: true },
    { type: 'factory', kind: 'factory', name: 'Foundry', island: 'main', districtId: 'gearworks', role: 'factory', x: 12, z: 20, w: 5, d: 4, h: 5, chimney: true },
    { type: 'warehouse', kind: 'warehouse', name: 'Dockside Warehouse', island: 'main', districtId: 'dockside', role: 'dockside', x: 26, z: 11, w: 6, d: 4, h: 4 },
    { type: 'warehouse', kind: 'warehouse', name: 'East Stores', island: 'east', districtId: 'shipyard', role: 'shipyard', x: 106, z: 30, w: 7, d: 5, h: 5 },
    { type: 'warehouse', kind: 'warehouse', name: 'West Stores', island: 'west', districtId: 'trainyard', role: 'trainyard', x: -95, z: 6, w: 7, d: 5, h: 5 },
    { type: 'warehouse', kind: 'warehouse', name: 'East Cargo Shed', island: 'east', districtId: 'shipyard', role: 'shipyard', x: 87, z: 33, w: 6, d: 4, h: 4 },
    { type: 'warehouse', kind: 'warehouse', name: 'Satellite Depot', island: 'sat1', districtId: 'dockside', role: 'dockside', x: 22, z: 56, w: 4, d: 3, h: 4 },
    { type: 'shipyard', kind: 'shipyard', name: 'Drydock Shed A', island: 'east', districtId: 'shipyard', role: 'shipyard', x: 104, z: 16, w: 8, d: 4, h: 4 },
    { type: 'shipyard', kind: 'shipyard', name: 'Drydock Shed B', island: 'east', districtId: 'shipyard', role: 'shipyard', x: 92, z: 6, w: 7, d: 4, h: 4 },
    { type: 'shipyard', kind: 'shipyard', name: 'Rigging Loft', island: 'east', districtId: 'shipyard', role: 'shipyard', x: 110, z: 24, w: 7, d: 4, h: 4 },
    { type: 'trainyard', kind: 'trainyard', name: 'Engine Shed A', island: 'west', districtId: 'trainyard', role: 'trainyard', x: -95, z: -21, w: 7, d: 5, h: 4 },
    { type: 'trainyard', kind: 'trainyard', name: 'Engine Shed B', island: 'west', districtId: 'trainyard', role: 'trainyard', x: -108, z: -6, w: 7, d: 4, h: 4 },
    { type: 'trainyard', kind: 'trainyard', name: 'Coal Shed', island: 'west', districtId: 'trainyard', role: 'trainyard', x: -88, z: 12, w: 6, d: 4, h: 4 },
    { type: 'market', kind: 'market', name: 'Market Hall', island: 'main', districtId: 'market', role: 'market', x: -24, z: -6, w: 6, d: 5, h: 4 },
  ];
  for (const s of specials) {
    const b = tryPlace(s);
    if (!b) continue;
    if (s.type === 'warehouse') warehouses.push(record('warehouse', b, s));
    else if (s.type === 'factory') factories.push(record('factory', b, s));
    else if (s.type === 'shipyard') shipyards.push(record('shipyard', b, s));
    else if (s.type === 'trainyard') trainyardSheds.push(record('trainyard', b, s));
    else if (s.type === 'market') marketHall = b;
  }

  // Random district buildings on a jittered grid.
  // Footprints capped at 4 wide: a 5-wide building needs 5.4+ centre
  // spacing against neighbours, which a 3.9 grid can rarely supply.
  // Height (free in packing terms) carries the voxel richness instead.
  const sizeFor = (role) => {
    switch (role) {
      case 'residential': return { w: 3 + Math.floor(rng() * 2), d: 3 + Math.floor(rng() * 2), h: 4 + Math.floor(rng() * 3) };
      case 'factory': return { w: 4, d: 3 + Math.floor(rng() * 2), h: 6 + Math.floor(rng() * 3) };
      case 'textile': return { w: 4, d: 3 + Math.floor(rng() * 2), h: 5 + Math.floor(rng() * 3) };
      // Small rail-bisected discs: 3x3 footprints pack where 4-wide ones
      // block the whole usable area; height carries the voxel richness.
      case 'market': return { w: 3, d: 3, h: 5 + Math.floor(rng() * 3) };
      case 'dockside': return { w: 3, d: 3, h: 5 + Math.floor(rng() * 3) };
      default: return { w: 3 + Math.floor(rng() * 2), d: 3 + Math.floor(rng() * 2), h: 5 + Math.floor(rng() * 3) };
    }
  };
  for (const d of DISTRICT_DEFS) {
    if (d.role === 'central') continue;
    const step = d.id === 'shipyard' || d.id === 'trainyard' ? 4.2 : 3.7;
    const x0 = d.x - d.radius + step / 2, x1 = d.x + d.radius;
    const z0 = d.z - d.radius + step / 2, z1 = d.z + d.radius;
    for (let gx = x0; gx < x1; gx += step) {
      for (let gz = z0; gz < z1; gz += step) {
        if (Math.hypot(gx - d.x, gz - d.z) > d.radius - 1.5) continue;
        // Retry the cell with fresh jitter / size instead of wasting it on
        // the first rail/overlap rejection.
        for (let retry = 0; retry < 4; retry++) {
          const x = gx + (rng() - 0.5) * (step - 1.2), z = gz + (rng() - 0.5) * (step - 1.2);
          if (Math.hypot(x - d.x, z - d.z) > d.radius - 1.2) continue;
          const sz = sizeFor(d.role);
          const chimney = (d.role === 'factory' || d.role === 'textile') && rng() < 0.5;
          if (tryPlace({ island: d.island, districtId: d.id, role: d.role, x, z, ...sz, chimney })) break;
        }
      }
    }
  }
  // Second, offset pass with smaller houses/shops to fill the gaps the first
  // pass left between larger buildings (still through the same guards).
  for (const d of DISTRICT_DEFS) {
    if (d.role === 'central') continue;
    const step = d.id === 'shipyard' || d.id === 'trainyard' ? 3.9 : 3.6;
    const x0 = d.x - d.radius + step, x1 = d.x + d.radius;
    const z0 = d.z - d.radius + step, z1 = d.z + d.radius;
    for (let gx = x0; gx < x1; gx += step) {
      for (let gz = z0; gz < z1; gz += step) {
        if (Math.hypot(gx - d.x, gz - d.z) > d.radius - 1.5) continue;
        for (let retry = 0; retry < 3; retry++) {
          const x = gx + (rng() - 0.5) * (step - 1.4), z = gz + (rng() - 0.5) * (step - 1.4);
          if (Math.hypot(x - d.x, z - d.z) > d.radius - 1.2) continue;
          const chimney = (d.role === 'factory' || d.role === 'textile') && rng() < 0.3;
          if (tryPlace({
            island: d.island, districtId: d.id, role: d.role, x, z,
            w: 3, d: 3, h: 4 + Math.floor(rng() * 3), chimney,
          })) break;
        }
      }
    }
  }
  // Third, half-offset pass: 3x3 houses/shops in the last gaps the two
  // aligned passes missed (same guards, same small footprint).
  for (const d of DISTRICT_DEFS) {
    if (d.role === 'central') continue;
    const step = d.id === 'shipyard' || d.id === 'trainyard' ? 3.9 : 3.6;
    const x0 = d.x - d.radius + step * 1.5, x1 = d.x + d.radius;
    const z0 = d.z - d.radius + step * 1.5, z1 = d.z + d.radius;
    for (let gx = x0; gx < x1; gx += step) {
      for (let gz = z0; gz < z1; gz += step) {
        if (Math.hypot(gx - d.x, gz - d.z) > d.radius - 1.5) continue;
        for (let retry = 0; retry < 2; retry++) {
          const x = gx + (rng() - 0.5) * (step - 1.6), z = gz + (rng() - 0.5) * (step - 1.6);
          if (Math.hypot(x - d.x, z - d.z) > d.radius - 1.2) continue;
          const chimney = (d.role === 'factory' || d.role === 'textile') && rng() < 0.25;
          if (tryPlace({
            island: d.island, districtId: d.id, role: d.role, x, z,
            w: 3, d: 3, h: 4 + Math.floor(rng() * 3), chimney,
          })) break;
        }
      }
    }
  }
  // Satellite islands: small houses / stores.
  for (const def of ISLAND_DEFS.slice(3)) {
    const districtId = def.id === 'sat1' ? 'dockside' : 'residential';
    for (let gx = def.x - def.radius + 3; gx < def.x + def.radius - 1; gx += 4.0) {
      for (let gz = def.z - def.radius + 3; gz < def.z + def.radius - 1; gz += 4.0) {
        const x = gx + (rng() - 0.5) * 2, z = gz + (rng() - 0.5) * 2;
        tryPlace({
          island: def.id, districtId, role: districtId === 'dockside' ? 'dockside' : 'residential',
          x, z, w: 3 + Math.floor(rng() * 2), d: 3 + Math.floor(rng() * 2), h: 3 + Math.floor(rng() * 3), chimney: false,
        });
      }
    }
  }
  // Satellite offset pass: small 3x3 houses in the gaps of the first pass.
  for (const def of ISLAND_DEFS.slice(3)) {
    const districtId = def.id === 'sat1' ? 'dockside' : 'residential';
    for (let gx = def.x - def.radius + 5; gx < def.x + def.radius - 1; gx += 4.0) {
      for (let gz = def.z - def.radius + 5; gz < def.z + def.radius - 1; gz += 4.0) {
        const x = gx + (rng() - 0.5) * 2, z = gz + (rng() - 0.5) * 2;
        tryPlace({
          island: def.id, districtId, role: districtId === 'dockside' ? 'dockside' : 'residential',
          x, z, w: 3, d: 3, h: 3 + Math.floor(rng() * 2), chimney: false,
        });
      }
    }
  }
  // Random infill for the ring districts the grids starve (rail corridors
  // cut through residential / market / dockside / gearworks). Smaller
  // houses, warehouse blocks and chimney workshops; same guards apply.
  const infillPlan = [
    { id: 'residential', attempts: 390, w: () => 3 + Math.floor(rng() * 2), d: () => 3 + Math.floor(rng() * 2), h: () => 4 + Math.floor(rng() * 3), chimney: () => false },
    { id: 'market', attempts: 310, w: () => 3, d: () => 3, h: () => 5 + Math.floor(rng() * 3), chimney: () => rng() < 0.15 },
    { id: 'dockside', attempts: 310, w: () => 3, d: () => 3, h: () => 5 + Math.floor(rng() * 3), chimney: () => rng() < 0.2 },
    { id: 'gearworks', attempts: 360, w: () => 3 + Math.floor(rng() * 2), d: () => 3 + Math.floor(rng() * 2), h: () => 6 + Math.floor(rng() * 3), chimney: () => rng() < 0.55 },
  ];
  for (const plan of infillPlan) {
    const d = DISTRICT_DEFS.find((x) => x.id === plan.id);
    for (let attempt = 0; attempt < plan.attempts; attempt++) {
      const a = rng() * Math.PI * 2;
      const r = Math.sqrt(rng()) * Math.max(2, d.radius - 2.2);
      tryPlace({
        island: d.island, districtId: d.id, role: d.role,
        x: d.x + Math.cos(a) * r, z: d.z + Math.sin(a) * r,
        w: plan.w(), d: plan.d(), h: plan.h(), chimney: plan.chimney(),
      });
    }
  }
  // Factories also include random factory / textile buildings with chimneys.
  for (const b of buildings) {
    if ((b.role === 'factory' || b.role === 'textile') && b.chimney && !factories.some((f) => f.pos.x === b.x && f.pos.z === b.z)) {
      factories.push(record('factory', b, { name: b.role === 'factory' ? 'Gearworks Workshop' : 'Textile Workshop', type: 'factory' }));
    }
  }

  // --- Instanced voxel meshes --------------------------------------------------
  // ONE walls mesh, ONE emissive windows mesh, ONE roofs/trim mesh.
  const wallEntries = [], trimEntries = [];
  const smokeEmitters = [];
  for (const b of buildings) {
    for (let layer = 0; layer < b.h; layer++) {
      const y = b.topY + 0.5 + layer;
      const col = layer === b.h - 1 ? b.trimColor : b.color;
      // One 1-unit wall voxel per perimeter cell.
      for (let i = 0; i < b.w; i++) {
        const wx = b.x - b.w / 2 + 0.5 + i;
        wallEntries.push({ x: wx, y, z: b.z - (b.d / 2 - 0.5), sx: 1, sy: 1, sz: 1, color: col });
        wallEntries.push({ x: wx, y, z: b.z + (b.d / 2 - 0.5), sx: 1, sy: 1, sz: 1, color: col });
      }
      for (let i = 0; i < Math.max(0, b.d - 2); i++) {
        const wz = b.z - (b.d - 2) / 2 + 0.5 + i;
        wallEntries.push({ x: b.x - (b.w / 2 - 0.5), y, z: wz, sx: 1, sy: 1, sz: 1, color: col });
        wallEntries.push({ x: b.x + (b.w / 2 - 0.5), y, z: wz, sx: 1, sy: 1, sz: 1, color: col });
      }
    }
    trimEntries.push({ x: b.x, y: b.topY + b.h + 0.4, z: b.z, sx: b.w + 0.8, sy: 0.8, sz: b.d + 0.8, color: b.roofColor });
    // Stepped instanced domes on a share of market / dockside / yard / house
    // roofs (the 4 low-poly SphereGeometry domes below stay as specials and
    // skip buildings already given a stepped dome via b.dome).
    const steppedDome =
      (b.role === 'market' && rng() < 0.55) ||
      (b.role === 'dockside' && b.w >= 5 && rng() < 0.4) ||
      ((b.role === 'shipyard' || b.role === 'trainyard') && b.w >= 6 && rng() < 0.3) ||
      (b.role === 'residential' && b.w >= 4 && rng() < 0.22) ||
      (b.role === 'factory' && rng() < 0.18);
    if (steppedDome) {
      b.dome = true;
      const base = clamp(Math.min(b.w, b.d) * 0.5, 1.2, 2.6);
      for (let layer = 0; layer < 3; layer++) {
        const s = base * [1, 0.7, 0.4][layer];
        trimEntries.push({
          x: b.x, y: b.topY + b.h + 0.8 + layer * 0.65, z: b.z,
          sx: s, sy: 0.65, sz: s, color: layer === 2 ? palette.brass : palette.copper,
        });
      }
    }
    // Door on the front face.
    trimEntries.push({ x: b.x, y: b.topY + 0.9, z: b.z - (b.d / 2 + 0.15), sx: 1, sy: 1.8, sz: 0.3, color: palette.iron });
    // Shop awning on the front face (market / dockside / residential).
    if ((b.role === 'market' || b.role === 'dockside' || b.role === 'residential') && rng() < 0.5) {
      trimEntries.push({ x: b.x, y: b.topY + 2.2, z: b.z - (b.d / 2 + 0.35), sx: Math.min(b.w, 3), sy: 0.4, sz: 0.6, color: b.trimColor });
    }
    // Roof vent stack on chimney-less buildings.
    if (!b.chimney && rng() < 0.3) {
      trimEntries.push({ x: b.x - b.w / 4, y: b.topY + b.h + 1.2, z: b.z + b.d / 4, sx: 0.8, sy: 1.6, sz: 0.8, color: palette.stoneDark });
    }
    for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      trimEntries.push({
        x: b.x + cx * (b.w / 2 + 0.1), y: b.topY + b.h + 1.1, z: b.z + cz * (b.d / 2 + 0.1),
        sx: 0.6, sy: 1.2, sz: 0.6, color: b.trimColor,
      });
    }
    if (b.chimney) {
      const cx = b.x + (b.w / 2 - 1), cz = b.z - (b.d / 2 - 1);
      trimEntries.push({ x: cx, y: b.topY + b.h + 3, z: cz, sx: 1.2, sy: 6, sz: 1.2, color: palette.stoneDark });
      trimEntries.push({ x: cx, y: b.topY + b.h + 6.1, z: cz, sx: 1.7, sy: 0.4, sz: 1.7, color: palette.iron });
      if (smokeEmitters.length < 24) smokeEmitters.push(new THREE.Vector3(cx, b.topY + b.h + 6.3, cz));
    }
  }
  // Island rim voxels.
  for (const def of ISLAND_DEFS) {
    const count = Math.max(8, Math.floor((2 * Math.PI * def.radius) / 2));
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      trimEntries.push({
        x: def.x + Math.cos(a) * (def.radius - 0.5), y: def.y + 0.25, z: def.z + Math.sin(a) * (def.radius - 0.5),
        ry: -(a + Math.PI / 2), sx: 2, sy: 0.5, sz: 1, color: i % 3 === 0 ? palette.slate : palette.stone,
      });
    }
  }
  // Crate stacks near docks / warehouses.
  let crateStacks = 0;
  const crateAnchors = buildings.filter((b) => b.role === 'dockside' || b.role === 'shipyard' || b.role === 'market');
  for (let attempt = 0; attempt < 420 && crateStacks < 140; attempt++) {
    const anchorBuilding = crateAnchors.length ? crateAnchors[Math.floor(rng() * crateAnchors.length)] : null;
    const anchor = warehouses.length && rng() < 0.5
      ? warehouses[Math.floor(rng() * warehouses.length)].pos
      : anchorBuilding
        ? new THREE.Vector3(anchorBuilding.x, 0, anchorBuilding.z)
        : new THREE.Vector3(26, 0, 11);
    const x = anchor.x + (rng() - 0.5) * 18, z = anchor.z + (rng() - 0.5) * 18;
    if (!railClear(x, z, 2, 2) || overlapsPlaced(x, z, 2, 2)) continue;
    const def = ISLAND_DEFS.find((d) => Math.hypot(x - d.x, z - d.z) < d.radius - 1);
    if (!def) continue;
    const stack = 2 + Math.floor(rng() * 3);
    for (let s = 0; s < stack; s++) {
      trimEntries.push({
        x: x + (rng() - 0.5) * 0.8, y: def.y + 0.65 + s * 1.3, z: z + (rng() - 0.5) * 0.8,
        ry: (rng() - 0.5) * 0.3, sx: 1.25, sy: 1.25, sz: 1.25, color: rng() < 0.5 ? palette.wood : 0x8a6a42,
      });
    }
    crateStacks++;
  }

  // Windows: generate every candidate, then keep an evenly-strided subset so
  // the total stays inside the 25k-45k voxel budget (target 34k).
  const windowCandidates = [];
  for (const b of buildings) {
    for (let layer = 0; layer < b.h; layer++) {
      const y = b.topY + layer + 0.5;
      // One window per wall voxel column (edge columns included; the old
      // floor((w-1)/2) range dropped both edge columns on even footprints).
      for (let wx = -b.w / 2 + 0.5; wx < b.w / 2; wx += 1) {
        windowCandidates.push({ x: b.x + wx, y, z: b.z - (b.d / 2 + 0.18), sx: 0.55, sy: 0.6, sz: 0.3, color: palette.windowGlow });
        windowCandidates.push({ x: b.x + wx, y, z: b.z + (b.d / 2 + 0.18), sx: 0.55, sy: 0.6, sz: 0.3, color: palette.windowGlow });
      }
      for (let wz = -b.d / 2 + 0.5; wz < b.d / 2; wz += 1) {
        windowCandidates.push({ x: b.x - (b.w / 2 + 0.18), y, z: b.z + wz, sx: 0.3, sy: 0.6, sz: 0.55, color: palette.windowGlow });
        windowCandidates.push({ x: b.x + (b.w / 2 + 0.18), y, z: b.z + wz, sx: 0.3, sy: 0.6, sz: 0.55, color: palette.windowGlow });
      }
    }
  }
  const baseCount = wallEntries.length + trimEntries.length;
  const windowBudget = clamp(34000 - baseCount, 0, windowCandidates.length);
  const windowEntries = [];
  if (windowBudget >= windowCandidates.length) {
    windowEntries.push(...windowCandidates);
  } else {
    for (let i = 0; i < windowBudget; i++) {
      windowEntries.push(windowCandidates[Math.floor((i + 0.5) * windowCandidates.length / windowBudget)]);
    }
  }
  // Paving filler only if the budget target was unreachable.
  if (wallEntries.length + trimEntries.length + windowEntries.length < 32000) {
    for (const step of [2.5, 2, 1.6]) {
      for (const def of ISLAND_DEFS) {
        for (let gx = def.x - def.radius + 1; gx < def.x + def.radius - 1; gx += step) {
          for (let gz = def.z - def.radius + 1; gz < def.z + def.radius - 1; gz += step) {
            if (wallEntries.length + trimEntries.length + windowEntries.length >= 32000) break;
            if (Math.hypot(gx - def.x, gz - def.z) > def.radius - 1.2) continue;
            if (placed.some((p) => Math.abs(gx - p.x) < (p.w / 2 + 0.6) && Math.abs(gz - p.z) < (p.d / 2 + 0.6))) continue;
            if (!reservedClear(gx, gz, 1.5, 1.5)) continue;
            if (stationPoints.some((s) => Math.hypot(gx - s.x, gz - s.z) < 5.5)) continue;
            if (edgeSegments.some(([a, b]) => distToSegment2d(gx, gz, a, b) < 3.4)) continue;
            trimEntries.push({ x: gx, y: def.y + 0.1, z: gz, sx: 1.5, sy: 0.2, sz: 1.5, color: ((Math.floor(gx) + Math.floor(gz)) % 2 === 0) ? palette.stone : palette.stoneDark });
          }
          if (wallEntries.length + trimEntries.length + windowEntries.length >= 32000) break;
        }
        if (wallEntries.length + trimEntries.length + windowEntries.length >= 32000) break;
      }
      if (wallEntries.length + trimEntries.length + windowEntries.length >= 32000) break;
    }
  }
  // Lamp posts near buildings: instanced only — pole in the trim mesh,
  // emissive head appended directly to the windows mesh (past the budget
  // stride so street lamps are never dropped). Same rail / overlap guards.
  let lampPosts = 0;
  for (let attempt = 0; attempt < 260 && lampPosts < 90; attempt++) {
    const b = buildings[Math.floor(rng() * buildings.length)];
    if (!b) break;
    const x = b.x + (rng() - 0.5) * (b.w + 4), z = b.z + (rng() - 0.5) * (b.d + 4);
    if (!railClear(x, z, 1, 1) || overlapsPlaced(x, z, 1, 1) || !reservedClear(x, z, 1, 1)) continue;
    const def = ISLAND_DEFS.find((d) => Math.hypot(x - d.x, z - d.z) < d.radius - 1);
    if (!def) continue;
    trimEntries.push({ x, y: def.y + 1.2, z, sx: 0.22, sy: 2.4, sz: 0.22, color: palette.iron });
    windowEntries.push({ x, y: def.y + 2.6, z, sx: 0.5, sy: 0.5, sz: 0.5, color: palette.glow });
    lampPosts++;
  }
  const voxelCount = wallEntries.length + trimEntries.length + windowEntries.length;

  const wallsMesh = buildInstancedBoxes(wallEntries, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0.05 }));
  const windowsMesh = buildInstancedBoxes(windowEntries, new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 0.4, metalness: 0.1, emissive: palette.glow, emissiveIntensity: 0.9,
  }));
  const trimMesh = buildInstancedBoxes(trimEntries, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, metalness: 0.25 }));
  wallsMesh.name = 'voxel-walls'; windowsMesh.name = 'voxel-windows'; trimMesh.name = 'voxel-roofs-trim';
  group.add(wallsMesh, windowsMesh, trimMesh);

  // --- Islands: top discs + rock underside cones ------------------------------
  const topMat = stdMaterial(palette.stone, { roughness: 0.95 });
  const rockMat = stdMaterial(palette.rock, { roughness: 1 });
  const rockDarkMat = stdMaterial(palette.rockDark, { roughness: 1 });
  for (const def of ISLAND_DEFS) {
    const top = new THREE.Mesh(new THREE.CylinderGeometry(def.radius, def.radius * 0.96, 1.2, 28), topMat);
    top.position.set(def.x, def.y - 0.6, def.z);
    top.receiveShadow = true;
    group.add(top);
    const depth = 16 + (def.radius / 55) * 10;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(def.radius * 0.92, depth, 20, 3), rockMat);
    cone.rotation.x = Math.PI;
    cone.position.set(def.x, def.y - 1 - depth / 2, def.z);
    group.add(cone);
    const cone2 = new THREE.Mesh(new THREE.ConeGeometry(def.radius * 0.55, depth * 0.7, 16, 2), rockDarkMat);
    cone2.rotation.x = Math.PI;
    cone2.position.set(def.x, def.y - 1 - depth * 0.35, def.z);
    group.add(cone2);
  }

  // --- Gears -------------------------------------------------------------------
  const rotating = []; // {obj, speed} — obj rotates on its local z axis
  function makeGear(radius, mat) {
    const inner = new THREE.Group();
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.35, radius * 0.35, 0.4, 12), mat);
    hub.rotation.x = Math.PI / 2;
    inner.add(hub);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.8, radius * 0.12, 6, 20), mat);
    inner.add(rim);
    const teeth = Math.max(6, Math.floor(radius * 2.4));
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * Math.PI * 2;
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.28, radius * 0.28, 0.4), mat);
      tooth.position.set(Math.cos(a) * radius * 0.92, Math.sin(a) * radius * 0.92, 0);
      tooth.rotation.z = a;
      inner.add(tooth);
    }
    return inner;
  }
  function addGear(x, y, z, radius, ry, mat, speed) {
    const wrap = new THREE.Group();
    wrap.position.set(x, y, z); wrap.rotation.y = ry;
    const gear = makeGear(radius, mat);
    wrap.add(gear); group.add(wrap);
    rotating.push({ obj: gear, speed });
    return gear;
  }
  const brassMat = stdMaterial(palette.brass, { roughness: 0.45, metalness: 0.7 });
  const ironMat = stdMaterial(palette.iron, { roughness: 0.6, metalness: 0.6 });
  const copperMat = stdMaterial(palette.copper, { roughness: 0.5, metalness: 0.7 });
  const creamMat = stdMaterial(palette.cream, { roughness: 0.85 });
  const tealMat = stdMaterial(palette.water, { roughness: 0.25, metalness: 0.1 });

  // --- Central spire (~55 tall) --------------------------------------------------
  const spire = new THREE.Group(); spire.name = 'central-spire';
  const tiers = [
    { s: 8, h: 6, mat: ironMat }, { s: 6, h: 8, mat: creamMat },
    { s: 4.5, h: 10, mat: ironMat }, { s: 3, h: 12, mat: brassMat }, { s: 2, h: 10, mat: copperMat },
  ];
  let tierY = 0;
  for (const t of tiers) {
    const box = new THREE.Mesh(new THREE.BoxGeometry(t.s, t.h, t.s), t.mat);
    box.position.y = tierY + t.h / 2; box.castShadow = true;
    spire.add(box);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(t.s + 0.5, 0.5, t.s + 0.5), brassMat);
    trim.position.y = tierY + t.h; spire.add(trim);
    tierY += t.h;
  }
  const observatory = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.4, 4, 14), ironMat);
  observatory.position.y = tierY + 2; observatory.castShadow = true; spire.add(observatory);
  const spireDome = new THREE.Mesh(new THREE.SphereGeometry(2.3, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), brassMat);
  spireDome.position.y = tierY + 4; spire.add(spireDome);
  const beaconGroup = new THREE.Group();
  beaconGroup.position.y = tierY + 6.2;
  const beaconMat = new THREE.MeshStandardMaterial({ color: 0xfff2c0, emissive: palette.glow, emissiveIntensity: 1.6, roughness: 0.3 });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.7, 12, 8), beaconMat);
  beaconGroup.add(beacon);
  for (let i = 0; i < 4; i++) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 0.12), brassMat);
    arm.rotation.y = (i / 4) * Math.PI; beaconGroup.add(arm);
  }
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3, 6), ironMat);
  antenna.position.y = 1.6; beaconGroup.add(antenna);
  spire.add(beaconGroup);
  const beaconLight = new THREE.PointLight(palette.glow, 18, 34, 1.6);
  beaconLight.position.y = tierY + 6.2; spire.add(beaconLight);
  group.add(spire);
  addGear(4.6, 12, 0, 2.2, Math.PI / 2, brassMat, 0.9);
  addGear(-2.8, 24, 0, 1.6, Math.PI / 2, copperMat, -1.3);
  addGear(0, 33, 2.4, 1.9, 0, ironMat, 0.7);

  // --- Clock tower ----------------------------------------------------------------
  const clock = new THREE.Group(); clock.position.set(clockPos.x, 0, clockPos.z); clock.name = 'clock-tower';
  const clockBase = new THREE.Mesh(new THREE.BoxGeometry(5, 14, 5), creamMat);
  clockBase.position.y = 7; clockBase.castShadow = true; clock.add(clockBase);
  const clockCap = new THREE.Mesh(new THREE.BoxGeometry(6, 1.2, 6), brassMat);
  clockCap.position.y = 14.6; clock.add(clockCap);
  const clockRoof = new THREE.Mesh(new THREE.ConeGeometry(3.8, 4, 4), ironMat);
  clockRoof.position.y = 17.2; clockRoof.rotation.y = Math.PI / 4; clockRoof.castShadow = true; clock.add(clockRoof);
  const face = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 2.2, 0.4, 20),
    new THREE.MeshStandardMaterial({ color: palette.cream, emissive: 0xffeeaa, emissiveIntensity: 0.25, roughness: 0.6 }),
  );
  face.rotation.x = Math.PI / 2; face.position.set(0, 12.5, 2.7); clock.add(face);
  const faceRim = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.18, 8, 28), brassMat);
  faceRim.position.set(0, 12.5, 2.92); clock.add(faceRim);
  const hourHand = new THREE.Group(); hourHand.position.set(0, 12.5, 3.02);
  const hourBox = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.1, 0.08), ironMat); hourBox.position.y = 0.5; hourHand.add(hourBox);
  const minuteHand = new THREE.Group(); minuteHand.position.set(0, 12.5, 3.08);
  const minuteBox = new THREE.Mesh(new THREE.BoxGeometry(0.13, 1.75, 0.08), ironMat); minuteBox.position.y = 0.85; minuteHand.add(minuteBox);
  clock.add(hourHand, minuteHand);
  group.add(clock);

  // --- Water pools, domes, gear decorations ----------------------------------------
  const waterPools = [];
  for (const p of pools) {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r, 0.5, 22), tealMat);
    disc.position.set(p.x, p.topY + 0.15, p.z); disc.receiveShadow = true; group.add(disc);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(p.r, 0.28, 6, 26), brassMat);
    rim.rotation.x = Math.PI / 2; rim.position.set(p.x, p.topY + 0.4, p.z); group.add(rim);
    waterPools.push({ mesh: disc, phase: p.x * 0.37 + p.z * 0.19 });
  }
  const domeTargets = [];
  if (marketHall && !marketHall.dome) domeTargets.push(marketHall);
  const firstFactory = buildings.find((b) => b.role === 'factory' && b.w >= 5 && !b.dome);
  if (firstFactory) domeTargets.push(firstFactory);
  const firstHouse = buildings.find((b) => b.role === 'residential' && b.w >= 4 && !b.dome);
  if (firstHouse) domeTargets.push(firstHouse);
  const firstShed = shipyards[0] ? buildings.find((b) => b.x === shipyards[0].pos.x && b.z === shipyards[0].pos.z && !b.dome) : null;
  if (firstShed) domeTargets.push(firstShed);
  for (const b of domeTargets) {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(Math.min(b.w, b.d) * 0.42 + 0.4, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), copperMat);
    dome.position.set(b.x, b.topY + b.h + 0.4, b.z); dome.castShadow = true; group.add(dome);
  }
  // Large exterior gears on factory / trainyard buildings.
  let gearDecor = 0;
  for (const b of buildings) {
    if (gearDecor >= 5) break;
    if (b.role === 'factory' && b.h >= 4) { addGear(b.x + b.w / 2 + 0.25, b.topY + 2.4, b.z, 1.5, Math.PI / 2, brassMat, 0.8 + gearDecor * 0.2); gearDecor++; }
  }

  // --- Ship hulls (drydock exhibits on the east island) ------------------------------
  for (const h of hullDefs) {
    const hullGroup = new THREE.Group(); hullGroup.position.set(h.x, h.topY, h.z); hullGroup.rotation.y = h.ry;
    const hull = new THREE.Mesh(new THREE.BoxGeometry(11, 1.6, 3.2), copperMat);
    hull.position.y = 1.1; hull.castShadow = true; hullGroup.add(hull);
    const prow = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3.2, 4), ironMat);
    prow.rotation.z = -Math.PI / 2; prow.rotation.y = Math.PI / 4; prow.position.set(7, 1.1, 0); hullGroup.add(prow);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 7, 6), ironMat);
    mast.position.set(-1, 4.6, 0); hullGroup.add(mast);
    group.add(hullGroup);
  }
  // Shipyard crane: rotating jib.
  const crane = new THREE.Group(); crane.position.set(95, -6, 28);
  const craneTower = new THREE.Mesh(new THREE.BoxGeometry(1.4, 12, 1.4), ironMat);
  craneTower.position.y = 6; craneTower.castShadow = true; crane.add(craneTower);
  const craneArm = new THREE.Group(); craneArm.position.y = 12.2;
  const jib = new THREE.Mesh(new THREE.BoxGeometry(11, 0.5, 0.6), brassMat);
  jib.position.x = 4.5; craneArm.add(jib);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.2, 1.4), rustMatFallback());
  counter.position.x = -2; craneArm.add(counter);
  crane.add(craneArm); group.add(crane);
  function rustMatFallback() { return stdMaterial(palette.rust, { roughness: 0.7, metalness: 0.3 }); }

  // --- Bridges ---------------------------------------------------------------------
  function islandEdge(from, to) {
    const dx = to.x - from.x, dz = to.z - from.z;
    const len = Math.hypot(dx, dz);
    return {
      start: new THREE.Vector3(from.x + (dx / len) * (from.radius - 1), from.y, from.z + (dz / len) * (from.radius - 1)),
      end: new THREE.Vector3(to.x - (dx / len) * (to.radius - 1), to.y, to.z - (dz / len) * (to.radius - 1)),
    };
  }
  const deckMat = stdMaterial(palette.wood, { roughness: 0.9 });
  const bridgeIron = stdMaterial(palette.iron, { roughness: 0.55, metalness: 0.6 });
  const deckSegment = (from, to, sag) => {
    const dist = from.distanceTo(to);
    const n = Math.max(2, Math.ceil(dist / 4));
    const out = new THREE.Group();
    for (let i = 0; i < n; i++) {
      const u0 = i / n, u1 = (i + 1) / n, u = (u0 + u1) / 2;
      const pos = new THREE.Vector3().lerpVectors(from, to, u);
      pos.y = from.y + (to.y - from.y) * u - Math.sin(Math.PI * u) * sag;
      const seg = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.5, 2.6), deckMat);
      seg.position.copy(pos);
      seg.rotation.y = -Math.atan2(to.z - from.z, to.x - from.x);
      seg.castShadow = true; seg.receiveShadow = true;
      out.add(seg);
    }
    return out;
  };
  function buildSuspensionBridge(fromDef, toDef) {
    const { start, end } = islandEdge(fromDef, toDef);
    const g = new THREE.Group();
    g.add(deckSegment(start, end, 1.6));
    const dir = new THREE.Vector3().subVectors(end, start);
    const perp = new THREE.Vector3(-dir.z, 0, dir.x).normalize();
    const towers = [];
    for (const u of [0.28, 0.72]) {
      const p = new THREE.Vector3().lerpVectors(start, end, u);
      p.y = start.y + (end.y - start.y) * u;
      for (const s of [-1.4, 1.4]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.7, 9, 0.7), bridgeIron);
        leg.position.set(p.x + perp.x * s, p.y + 4.2, p.z + perp.z * s); leg.castShadow = true; g.add(leg);
      }
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 4), bridgeIron);
      beam.position.set(p.x, p.y + 8.6, p.z);
      beam.rotation.y = -Math.atan2(dir.z, dir.x) + Math.PI / 2;
      g.add(beam);
      towers.push(p);
    }
    const cableY = (u) => start.y + (end.y - start.y) * u + 8.6 - Math.sin(Math.PI * u) * 3.2;
    for (const s of [-1.4, 1.4]) {
      const pts = [];
      for (let i = 0; i <= 12; i++) {
        const u = i / 12;
        const p = new THREE.Vector3().lerpVectors(start, end, u);
        pts.push(new THREE.Vector3(p.x + perp.x * s, cableY(u), p.z + perp.z * s));
      }
      const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.11, 6), bridgeIron);
      g.add(cable);
      for (let i = 2; i < 12; i += 2) {
        const u = i / 12;
        const deckP = new THREE.Vector3().lerpVectors(start, end, u);
        deckP.y = start.y + (end.y - start.y) * u - Math.sin(Math.PI * u) * 1.6;
        const topY = cableY(u);
        const drop = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, Math.max(0.4, topY - deckP.y), 5), bridgeIron);
        drop.position.set(deckP.x + perp.x * s, (topY + deckP.y) / 2, deckP.z + perp.z * s);
        g.add(drop);
      }
    }
    g.userData.kind = 'suspension';
    group.add(g); return g;
  }
  function buildBeamBridge(fromDef, toDef) {
    const { start, end } = islandEdge(fromDef, toDef);
    const g = new THREE.Group();
    g.add(deckSegment(start, end, 0));
    const dir = new THREE.Vector3().subVectors(end, start);
    const perp = new THREE.Vector3(-dir.z, 0, dir.x).normalize();
    const dist = start.distanceTo(end);
    const n = Math.max(2, Math.ceil(dist / 4));
    for (let i = 0; i <= n; i++) {
      const p = new THREE.Vector3().lerpVectors(start, end, i / n);
      for (const s of [-1.5, 1.5]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.4, 0.35), bridgeIron);
        post.position.set(p.x + perp.x * s, p.y + 1.3, p.z + perp.z * s);
        g.add(post);
      }
    }
    for (const s of [-1.5, 1.5]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(dist + 2, 0.35, 0.35), brassMat);
      const mid = new THREE.Vector3().lerpVectors(start, end, 0.5);
      rail.position.set(mid.x + perp.x * s, mid.y + 2.6, mid.z + perp.z * s);
      rail.rotation.y = -Math.atan2(dir.z, dir.x);
      g.add(rail);
    }
    g.userData.kind = 'beam';
    group.add(g); return g;
  }
  buildSuspensionBridge(islandById.main, islandById.east);
  buildBeamBridge(islandById.main, islandById.west);
  buildBeamBridge(islandById.main, islandById.sat1);
  buildBeamBridge(islandById.east, islandById.sat3);

  // --- Floating debris rocks ----------------------------------------------------------
  const debris = [];
  const rockGeo = new THREE.IcosahedronGeometry(1, 0);
  for (let i = 0; i < 26; i++) {
    const home = ISLAND_DEFS[i % 3];
    const a = rng() * Math.PI * 2;
    const r = home.radius + 6 + rng() * 14;
    const mesh = new THREE.Mesh(rockGeo, rockDarkMat);
    mesh.position.set(home.x + Math.cos(a) * r, home.y - 8 - rng() * 12, home.z + Math.sin(a) * r);
    mesh.scale.setScalar(0.8 + rng() * 1.4);
    mesh.rotation.set(rng() * Math.PI, rng() * Math.PI, rng() * Math.PI);
    group.add(mesh);
    debris.push({ mesh, baseY: mesh.position.y, phase: rng() * Math.PI * 2, spin: 0.1 + rng() * 0.25 });
  }

  // --- Smoke pool (reused sprites, no per-frame allocation) ------------------------------
  const smokeParticles = [];
  if (smokeEmitters.length > 0) {
    const smokeTex = makeSoftCircleTexture();
    const count = 72;
    for (let i = 0; i < count; i++) {
      const emitter = smokeEmitters[i % smokeEmitters.length];
      const mat = new THREE.SpriteMaterial({
        color: 0xcfd4d6, transparent: true, opacity: 0.35, depthWrite: false,
        ...(smokeTex ? { map: smokeTex } : {}),
      });
      const sprite = new THREE.Sprite(mat);
      const maxLife = 4 + (i % 5);
      sprite.position.copy(emitter);
      sprite.scale.setScalar(2);
      group.add(sprite);
      smokeParticles.push({
        sprite, emitter, age: (i / count) * maxLife, maxLife,
        vx: ((i * 37 % 11) - 5) * 0.06, vy: 1.1 + (i % 4) * 0.18, vz: ((i * 53 % 11) - 5) * 0.06,
      });
    }
  }
  let smokeTick = 1337; // deterministic LCG state for life jitter

  // --- District highlight ring -------------------------------------------------------------
  const highlightMesh = new THREE.Mesh(
    new THREE.RingGeometry(0.92, 1.0, 48),
    new THREE.MeshBasicMaterial({ color: palette.gold, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }),
  );
  highlightMesh.rotation.x = -Math.PI / 2;
  highlightMesh.visible = false;
  group.add(highlightMesh);
  let highlightRadius = 0;

  function setHighlight(id) {
    const d = districts.find((x) => x.id === id);
    if (!d) { highlightMesh.visible = false; highlightRadius = 0; return; }
    highlightMesh.visible = true;
    highlightRadius = d.radius;
    highlightMesh.position.set(d.center.x, d.center.y + 0.35, d.center.z);
    highlightMesh.scale.setScalar(d.radius);
  }

  // --- Animation (no per-frame allocation) ----------------------------------------------------
  function animate(dt, t) {
    if (!Number.isFinite(t)) return;
    // Absolute-time animations are safe even when dt === 0.
    for (const r of rotating) r.obj.rotation.z = t * r.speed;
    beaconGroup.rotation.y = t * 1.2;
    beaconMat.emissiveIntensity = 1.2 + Math.sin(t * 3) * 0.6;
    beaconLight.intensity = 14 + Math.sin(t * 3) * 6;
    hourHand.rotation.z = -((t / 3600) % 1) * Math.PI * 2;
    minuteHand.rotation.z = -((t / 60) % 1) * Math.PI * 2;
    for (const p of waterPools) {
      const s = 1 + Math.sin(t * 1.3 + p.phase) * 0.02;
      p.mesh.scale.set(s, 1, s);
    }
    craneArm.rotation.y = t * 0.12;
    if (highlightMesh.visible && highlightRadius > 0) {
      highlightMesh.scale.setScalar(highlightRadius * (1 + Math.sin(t * 2) * 0.015));
    }
    if (!dt || dt <= 0) return; // dt-driven accumulation only
    for (const d of debris) {
      d.mesh.rotation.y += dt * d.spin;
      d.mesh.position.y = d.baseY + Math.sin(t * 0.5 + d.phase) * 0.8;
    }
    for (const p of smokeParticles) {
      p.age += dt;
      if (p.age >= p.maxLife) {
        p.age = 0;
        smokeTick = (Math.imul(smokeTick, 1664525) + 1013904223) >>> 0;
        p.maxLife = 4 + ((smokeTick >>> 8) % 5);
      }
      const lifeT = p.age / p.maxLife;
      p.sprite.position.set(
        p.emitter.x + p.vx * p.age + Math.sin(t * 0.4 + p.age) * 0.4,
        p.emitter.y + p.vy * p.age,
        p.emitter.z + p.vz * p.age,
      );
      p.sprite.scale.setScalar(1.4 + p.age * 2.1);
      p.sprite.material.opacity = 0.38 * (1 - lifeT);
    }
  }

  return {
    group, districts, islands, surfaceHeight, findNearestDistrict,
    animate, setHighlight, voxelCount, warehouses, shipyards, factories,
    trainyardSheds, pools, buildings,
  };
}
export default buildWorld;
