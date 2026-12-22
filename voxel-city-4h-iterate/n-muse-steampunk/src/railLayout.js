import * as THREE from 'three';
// Shared rail network definition. rails.js renders/drives it, world.js
// keeps buildings out of corridors, logistics.js routes shipments on it.
export const STATIONS = [
  { id: 'hub',       name: 'Central Hub',     pos: [8, 0, 8],        island: 'main' },
  { id: 'north',     name: 'North Gate',      pos: [0, 0, -38],      island: 'main' },
  { id: 'northeast', name: 'Copper Exchange', pos: [27, 0, -27],     island: 'main' },
  { id: 'east',      name: 'East Dock',       pos: [38, 0, 0],       island: 'main' },
  { id: 'southeast', name: 'Gearworks',       pos: [27, 0, 27],      island: 'main' },
  { id: 'south',     name: 'Foundry Yard',    pos: [0, 0, 38],       island: 'main' },
  { id: 'southwest', name: 'Textile Works',   pos: [-27, 0, 27],     island: 'main' },
  { id: 'west',      name: 'West Junction',   pos: [-38, 0, 0],      island: 'main' },
  { id: 'northwest', name: 'Relic Market',    pos: [-27, 0, -27],    island: 'main' },
  { id: 'westyard',  name: 'West Trainyard',  pos: [-80, -4, -10],   island: 'west' },
  { id: 'eastdock',  name: 'Shipyard Dock',   pos: [78, -6, 20],     island: 'east' },
  { id: 'satsouth',  name: 'Satellite Depot', pos: [16, -6, 62],     island: 'sat1' },
];
export const EDGES = [
  ['north', 'northeast'], ['northeast', 'east'], ['east', 'southeast'],
  ['southeast', 'south'], ['south', 'southwest'], ['southwest', 'west'],
  ['west', 'northwest'], ['northwest', 'north'],
  ['hub', 'north'], ['hub', 'east'], ['hub', 'south'], ['hub', 'west'],
  ['west', 'westyard'], ['east', 'eastdock'], ['south', 'satsouth'],
];
export const stationById = Object.fromEntries(
  STATIONS.map(s => [s.id, { ...s, vec: new THREE.Vector3(...s.pos) }]));
export const EDGES_BY_ID = Object.fromEntries(STATIONS.map(s => [s.id, []]));
for (const [a, b] of EDGES) { EDGES_BY_ID[a].push(b); EDGES_BY_ID[b].push(a); }
// Build segments as Catmull-Rom curves with a gentle arc (no sharp corners).
export function edgeCurve(aId, bId) {
  const a = stationById[aId].vec, b = stationById[bId].vec;
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const dist = a.distanceTo(b);
  // Lift bridges over cloud gap and curve the ring slightly outward.
  const lift = dist > 45 ? 2.2 : 0.4;
  const out = mid.clone().sub(new THREE.Vector3(0, 0, 0)).setY(0).normalize();
  const p1 = a.clone().lerp(mid, 0.33).addScaledVector(out, dist * 0.04).setY(a.y + lift * 0.6);
  const p2 = a.clone().lerp(mid, 0.66).addScaledVector(out, dist * 0.04).setY(b.y + lift * 0.6);
  mid.y = Math.max(a.y, b.y) + lift;
  return new THREE.CatmullRomCurve3([a.clone().setY(a.y), p1, p2, b.clone().setY(b.y)], false, 'catmullrom', 0.1);
}
export const RAIL_LAYOUT = { stations: STATIONS, edges: EDGES, stationById, EDGES_BY_ID, edgeCurve };
export default RAIL_LAYOUT;
