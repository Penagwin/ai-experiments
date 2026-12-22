import * as THREE from 'three';
import {
  buildInstancedBoxes, clamp, lerp, makeLabel, mulberry32, palette,
  pick, rand, smoothstep, stdMaterial, updateLabel,
} from './utils.js';
import { EDGES_BY_ID, RAIL_LAYOUT } from './railLayout.js';
import { bus, state as defaultState } from './state.js';

// Cargo economy: factories buffer crates, shipments move them to the
// warehouse row on Main island's south side via rail or airship.
export const CRATE_TYPES = [
  { id: 'gears',    name: 'Gears',    color: palette.brassBright },
  { id: 'textiles', name: 'Textiles', color: palette.teal },
  { id: 'food',     name: 'Food',     color: palette.green },
  { id: 'fuel',     name: 'Fuel',     color: palette.rust },
];

const CRATE_CAPACITY_PER_WAREHOUSE = 24; // 4 cols x 2 rows x 3 layers
const CRANE_COUNT = 3;
const WAREHOUSE_CENTERS_X = [3, 10.5, 18, 25.5];
const WAREHOUSE_Z = 28;
const CRATE_YARD_Z = 33.2;

export function createLogistics({ world, rails, airships, state, scene } = {}) {
  const s = state || defaultState;
  const rng = mulberry32(0x5eed1234);

  // --- Shared stats (mirrored onto state.cargoStats) -----------------------
  if (!s.cargoStats) s.cargoStats = { delivered: 0, shipped: 0, inTransit: 0, byType: {} };
  const cargo = s.cargoStats;
  if (!cargo.byType) cargo.byType = {};
  const stats = {
    shipped: typeof cargo.shipped === 'number' ? cargo.shipped : 0,
    delivered: typeof cargo.delivered === 'number' ? cargo.delivered : 0,
    inTransit: 0,
    byType: {},
    activeShipments: [],
  };
  for (const type of CRATE_TYPES) {
    if (!(type.id in cargo.byType)) cargo.byType[type.id] = 0;
    stats.byType[type.id] = cargo.byType[type.id] || 0;
  }

  // --- Station / dock resolution (read-only; never mutates rails/airships) -
  function stationPos(entry) {
    if (!entry) return null;
    if (entry.pos) {
      const p = entry.pos;
      if (Array.isArray(p)) return [p[0] || 0, p[1] || 0, p[2] || 0];
      if (typeof p.x === 'number') return [p.x, p.y || 0, p.z || 0];
    }
    if (entry.vec && typeof entry.vec.x === 'number') return [entry.vec.x, entry.vec.y || 0, entry.vec.z];
    if (typeof entry.x === 'number') return [entry.x, entry.y || 0, entry.z || 0];
    return null;
  }
  const stationsById = new Map();
  const stationSource = (rails && Array.isArray(rails.stations) && rails.stations.length)
    ? rails.stations : RAIL_LAYOUT.stations;
  for (const entry of stationSource) {
    if (!entry || !entry.id) continue;
    const pos = stationPos(entry);
    if (!pos) continue;
    stationsById.set(entry.id, { id: entry.id, name: entry.name || entry.id, vec: new THREE.Vector3(pos[0], pos[1], pos[2]) });
  }
  const stationVec = (id) => stationsById.get(id)?.vec || null;

  const dockSource = (airships && Array.isArray(airships.dockPoints)) ? airships.dockPoints : [];
  const docks = [];
  dockSource.forEach((entry, i) => {
    if (typeof entry === 'string') {
      const v = stationVec(entry);
      docks.push({ id: entry, vec: v || new THREE.Vector3(0, 40, 0) });
    } else if (entry && entry.isVector3) {
      docks.push({ id: `dock-${i}`, vec: entry });
    } else if (entry) {
      const pos = stationPos(entry) || [0, 40, 0];
      docks.push({ id: entry.id || entry.name || `dock-${i}`, vec: new THREE.Vector3(pos[0], pos[1] || 40, pos[2] || 0) });
    }
  });

  // Production stations: explicit station links on world.factories when
  // present, else the nearest station to each factory, else the known
  // industrial stops on the rail layout.
  const productionIds = [];
  if (world && Array.isArray(world.factories)) {
    for (const f of world.factories) {
      const id = f?.stationId || f?.station?.id;
      if (id && stationsById.has(id) && !productionIds.includes(id)) productionIds.push(id);
    }
    if (!productionIds.length) {
      for (const f of world.factories) {
        const pos = stationPos(f) || (typeof f?.x === 'number' ? [f.x, 0, f.z || 0] : null);
        if (pos) {
          let best = null, bestDist = Infinity;
          for (const st of stationsById.values()) {
            const d = Math.hypot(st.vec.x - pos[0], st.vec.z - pos[2]);
            if (d < bestDist) { bestDist = d; best = st.id; }
          }
          if (best && !productionIds.includes(best)) productionIds.push(best);
        }
      }
    }
  }
  if (!productionIds.length) {
    for (const id of ['southeast', 'southwest', 'south', 'northeast', 'north', 'east', 'west', 'hub']) {
      if (stationsById.has(id)) productionIds.push(id);
    }
  }
  if (!productionIds.length && stationsById.size) productionIds.push([...stationsById.keys()][0]);

  // Factory buffers, pre-seeded so the first dispatch has stock.
  const buffers = productionIds.map((stationId) => ({
    stationId,
    counts: { gears: 3, textiles: 2, food: 3, fuel: 2 },
    total: 10,
  }));
  const bufferById = new Map(buffers.map((b) => [b.stationId, b]));

  function surfaceY(x, z) {
    try {
      const y = world && typeof world.surfaceHeight === 'function' ? world.surfaceHeight(x, z) : 0;
      return typeof y === 'number' && Number.isFinite(y) ? y : 0;
    } catch { return 0; }
  }
  function nearestStationId(x, z) {
    let best = null, bestDist = Infinity;
    for (const st of stationsById.values()) {
      const d = Math.hypot(st.vec.x - x, st.vec.z - z);
      if (d < bestDist) { bestDist = d; best = st.id; }
    }
    return best;
  }

  // --- Warehouses (south row: x 0..30, z 20..36) ---------------------------
  const warehouses = WAREHOUSE_CENTERS_X.map((x, i) => {
    const y = surfaceY(x, WAREHOUSE_Z);
    const wh = {
      id: `warehouse-${i + 1}`,
      name: `Warehouse ${'ABCD'[i]}`,
      pos: new THREE.Vector3(x, y, WAREHOUSE_Z),
      position: null, // set below (same Vector3)
      stationId: nearestStationId(x, WAREHOUSE_Z),
      stockByType: { gears: 0, textiles: 0, food: 0, fuel: 0 },
      totalStock: 0,
      stock: 0,
      crateCount: 0,
      doors: [],
      label: null,
      group: null,
    };
    wh.position = wh.pos;
    return wh;
  });

  const group = new THREE.Group();
  group.name = 'logistics';
  if (scene) scene.add(group);

  // Static warehouse bodies in one InstancedMesh (voxel-ish boxes).
  const doorGeometry = new THREE.BoxGeometry(1.7, 2.9, 0.25);
  const doorMaterial = new THREE.MeshStandardMaterial({ color: palette.iron, roughness: 0.6, metalness: 0.45 });
  let crateMesh = null;
  const cranes = [];
  // Reused temps for crate instance placement (delivery / initial stock only).
  const _cm2 = new THREE.Matrix4(), _cq2 = new THREE.Quaternion(), _cs2 = new THREE.Vector3(), _cp2 = new THREE.Vector3(), _cc2 = new THREE.Color();

  if (scene) {
    const entries = [];
    for (let i = 0; i < warehouses.length; i++) {
      const wh = warehouses[i];
      const { x, y, z } = wh.pos;
      entries.push(
        { x, y: y + 0.2, z, sx: 7.5, sy: 0.4, sz: 9.5, color: palette.stoneDark },
        { x, y: y + 2.65, z, sx: 6, sy: 4.5, sz: 8, color: palette.stone },
        { x, y: y + 4.9, z, sx: 6.4, sy: 0.5, sz: 8.4, color: palette.brass },
        { x, y: y + 5.4, z, sx: 7, sy: 0.6, sz: 9, color: palette.rust },
        { x: x - 2.6, y: y + 2.65, z: z - 3.6, sx: 0.8, sy: 4.5, sz: 0.8, color: palette.ironLight },
        { x: x + 2.6, y: y + 2.65, z: z - 3.6, sx: 0.8, sy: 4.5, sz: 0.8, color: palette.ironLight },
        { x: x - 2.6, y: y + 2.65, z: z + 3.6, sx: 0.8, sy: 4.5, sz: 0.8, color: palette.ironLight },
        { x: x + 2.6, y: y + 2.65, z: z + 3.6, sx: 0.8, sy: 4.5, sz: 0.8, color: palette.ironLight },
        { x: x - 1.6, y: y + 3.4, z: z - 4.05, sx: 1.1, sy: 1.1, sz: 0.15, color: palette.windowGlow },
        { x: x + 1.6, y: y + 3.4, z: z - 4.05, sx: 1.1, sy: 1.1, sz: 0.15, color: palette.windowGlow },
        { x, y: y + 1.85, z: z + 4.1, sx: 3.6, sy: 3, sz: 0.3, color: palette.iron },
      );
      for (const side of [-1, 1]) {
        const door = new THREE.Mesh(doorGeometry, doorMaterial);
        door.position.set(x + side * 0.88, y + 1.85, z + 4.2);
        door.castShadow = true;
        group.add(door);
        wh.doors.push({ mesh: door, baseX: door.position.x, side, phase: x * 0.7 });
      }
      const label = makeLabel(`${wh.name}: 0 crates`, { size: 26 });
      label.position.set(x, y + 7.4 + i * 1.1, z + (i % 2 === 0 ? -2.6 : 2.6));
      group.add(label);
      wh.label = label;
      wh.group = group;
    }
    group.add(buildInstancedBoxes(entries, stdMaterial(0xffffff)));

    // Instanced crate stacks in the yard in front of each warehouse.
    const crateGeo = new THREE.BoxGeometry(1, 1, 1);
    const crateMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, metalness: 0.1 });
    crateMesh = new THREE.InstancedMesh(crateGeo, crateMat, warehouses.length * CRATE_CAPACITY_PER_WAREHOUSE);
    crateMesh.castShadow = true;
    crateMesh.receiveShadow = true;
    const _cm = new THREE.Matrix4(), _cq = new THREE.Quaternion(), _cs = new THREE.Vector3(), _cp = new THREE.Vector3();
    for (let i = 0; i < crateMesh.count; i++) {
      _cp.set(0, -10, 0); _cq.identity(); _cs.set(0.001, 0.001, 0.001);
      _cm.compose(_cp, _cq, _cs);
      crateMesh.setMatrixAt(i, _cm);
      crateMesh.setColorAt(i, new THREE.Color(palette.creamDark));
    }
    crateMesh.instanceMatrix.needsUpdate = true;
    if (crateMesh.instanceColor) crateMesh.instanceColor.needsUpdate = true;
    group.add(crateMesh);

    // Seed a few crates per warehouse (initial stock, not counted as delivered).
    for (const wh of warehouses) {
      for (let n = 0; n < 5; n++) {
        const type = pick(rng, CRATE_TYPES);
        placeCrate(wh, type.id);
        wh.stockByType[type.id]++;
        wh.totalStock++; wh.stock = wh.totalStock;
      }
      if (wh.label) updateLabel(wh.label, `${wh.name}: ${wh.totalStock} crates`, { size: 26 });
    }

    // 3 cargo-yard cranes between warehouses, facing the crate yard.
    const mastMat = stdMaterial(palette.iron, { roughness: 0.6, metalness: 0.5 });
    const armMat = stdMaterial(palette.brass, { roughness: 0.5, metalness: 0.55 });
    const cableMat = stdMaterial(palette.ironLight, { roughness: 0.5, metalness: 0.6 });
    for (let i = 0; i < CRANE_COUNT; i++) {
      const cx = WAREHOUSE_CENTERS_X[i] + 3.75;
      const cy = surfaceY(cx, 35.2);
      const craneGroup = new THREE.Group();
      craneGroup.position.set(cx, cy, 35.2);
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.6, 2.2), mastMat);
      base.position.y = 0.3; base.castShadow = true; craneGroup.add(base);
      const mast = new THREE.Mesh(new THREE.BoxGeometry(1.1, 7, 1.1), mastMat);
      mast.position.y = 3.5; mast.castShadow = true; craneGroup.add(mast);
      const pivot = new THREE.Group();
      pivot.position.y = 7;
      craneGroup.add(pivot);
      const armGeo = new THREE.BoxGeometry(0.7, 0.7, 6.5);
      armGeo.translate(0, 0, -3.25);
      const arm = new THREE.Mesh(armGeo, armMat);
      arm.castShadow = true; pivot.add(arm);
      const counterweight = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 1.4), armMat);
      counterweight.position.set(0, -0.4, 1.4); pivot.add(counterweight);
      const hookPivot = new THREE.Group();
      hookPivot.position.set(0, 0, -6);
      pivot.add(hookPivot);
      const cable = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1, 0.08), cableMat);
      hookPivot.add(cable);
      const hook = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.5), stdMaterial(palette.copper, { roughness: 0.45, metalness: 0.6 }));
      hookPivot.add(hook);
      const crateMaterial = new THREE.MeshStandardMaterial({ color: palette.brassBright, roughness: 0.8, metalness: 0.1 });
      const crate = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), crateMaterial);
      crate.castShadow = true; hookPivot.add(crate);
      group.add(craneGroup);
      cranes.push({ pivot, hookPivot, cable, hook, crate, crateMaterial, index: i, cycle: 6.5, offset: i * 2.1 });
    }
  }

  // Crate instance placement (delivery / initial stock only, not per frame).
  function placeCrate(wh, typeId) {
    if (!crateMesh || wh.crateCount >= CRATE_CAPACITY_PER_WAREHOUSE) return;
    const slot = wh.crateCount++;
    const layer = Math.floor(slot / 8);
    const within = slot % 8;
    const col = within % 4, row = Math.floor(within / 4);
    _cp2.set(wh.pos.x - 2.25 + col * 1.5, wh.pos.y + 0.55 + layer * 1.15, CRATE_YARD_Z + row * 1.5);
    _cq2.identity(); _cs2.set(1.1, 1.1, 1.1);
    _cm2.compose(_cp2, _cq2, _cs2);
    const idx = warehouses.indexOf(wh) * CRATE_CAPACITY_PER_WAREHOUSE + slot;
    crateMesh.setMatrixAt(idx, _cm2);
    const type = CRATE_TYPES.find((t) => t.id === typeId);
    crateMesh.setColorAt(idx, _cc2.setHex(type ? type.color : palette.creamDark));
    crateMesh.instanceMatrix.needsUpdate = true;
    if (crateMesh.instanceColor) crateMesh.instanceColor.needsUpdate = true;
  }

  // --- Routing ---------------------------------------------------------------
  function findPathFallback(fromId, toId) {
    if (fromId === toId) return [fromId];
    if (!EDGES_BY_ID[fromId] || !EDGES_BY_ID[toId]) return null;
    const prev = new Map([[fromId, null]]);
    const queue = [fromId];
    for (let qi = 0; qi < queue.length; qi++) {
      const cur = queue[qi];
      for (const next of EDGES_BY_ID[cur] || []) {
        if (!prev.has(next)) { prev.set(next, cur); queue.push(next); }
      }
    }
    if (!prev.has(toId)) return null;
    const path = [];
    for (let cur = toId; cur; cur = prev.get(cur)) path.unshift(cur);
    return path;
  }
  function findPathSafe(fromId, toId) {
    if (fromId === toId) return [fromId];
    if (rails && typeof rails.findPath === 'function') {
      try {
        const result = rails.findPath(fromId, toId);
        if (Array.isArray(result) && result.length) return result;
      } catch { /* fall through to layout BFS */ }
    }
    return findPathFallback(fromId, toId);
  }
  function distanceBetween(aVec, bVec) {
    return aVec && bVec ? Math.hypot(aVec.x - bVec.x, aVec.z - bVec.z) : 30;
  }

  // --- Economy ---------------------------------------------------------------
  const shipments = [];
  stats.activeShipments = shipments;
  let spawnTimer = 0.5;
  let productionTimer = 1;
  let labelTimer = 0;
  let labelDirty = false;
  let nextShipmentId = 1;

  function produce() {
    if (!buffers.length) return;
    const buf = pick(rng, buffers);
    if (buf.total >= 24) return;
    const type = pick(rng, CRATE_TYPES);
    buf.counts[type.id]++; buf.total++;
  }
  function pickBuffer(destStationId) {
    for (let attempt = 0; attempt < 6; attempt++) {
      const buf = pick(rng, buffers);
      if (buf.total > 0 && buf.stationId !== destStationId) return buf;
    }
    for (const buf of buffers) if (buf.total > 0 && buf.stationId !== destStationId) return buf;
    for (const buf of buffers) if (buf.total > 0) return buf;
    for (const buf of buffers) if (buf.stationId !== destStationId) return buf;
    return buffers[0] || null;
  }
  function pickType(buf) {
    const stocked = CRATE_TYPES.filter((t) => buf && buf.counts[t.id] > 0);
    return stocked.length ? pick(rng, stocked) : pick(rng, CRATE_TYPES);
  }
  function spawnShipment() {
    if (!warehouses.length) return;
    const warehouseIndex = Math.floor(rng() * warehouses.length);
    const warehouse = warehouses[warehouseIndex];
    const wantAir = docks.length >= 2 && rng() < 0.3;
    let shipment;
    if (wantAir) {
      const fromDock = pick(rng, docks);
      let toDock = pick(rng, docks);
      if (toDock.id === fromDock.id && docks.length > 1) toDock = docks[(docks.indexOf(fromDock) + 1) % docks.length];
      if (airships && typeof airships.spawnShip === 'function') {
        try { airships.spawnShip(fromDock.id, toDock.id); } catch { /* decorative hook only */ }
      }
      const dist = distanceBetween(fromDock.vec, toDock.vec);
      shipment = {
        id: nextShipmentId++, type: pick(rng, CRATE_TYPES).id,
        from: fromDock.id, to: toDock.id, fromId: fromDock.id, toId: toDock.id,
        mode: 'air', path: null, warehouseIndex, warehouseId: warehouse.id,
        elapsed: 0, progress: 0, duration: clamp(dist / 18, 4, 12),
      };
    } else {
      const buf = pickBuffer(warehouse.stationId);
      if (!buf) return;
      const type = pickType(buf);
      if (buf.counts[type.id] > 0) { buf.counts[type.id]--; buf.total--; }
      const path = findPathSafe(buf.stationId, warehouse.stationId);
      if (rails && typeof rails.spawnTrain === 'function') {
        try { rails.spawnTrain(buf.stationId, warehouse.stationId); } catch { /* decorative hook only */ }
      }
      const duration = path && path.length > 1
        ? (path.length - 1) * 2.6 + 1.6
        : clamp(distanceBetween(stationVec(buf.stationId), stationVec(warehouse.stationId)) / 14, 3, 10);
      shipment = {
        id: nextShipmentId++, type: type.id,
        from: buf.stationId, to: warehouse.stationId, fromId: buf.stationId, toId: warehouse.stationId,
        mode: 'rail', path: path || [buf.stationId, warehouse.stationId],
        warehouseIndex, warehouseId: warehouse.id,
        elapsed: 0, progress: 0, duration,
      };
    }
    shipments.push(shipment);
    stats.shipped++;
    cargo.shipped = stats.shipped;
    syncStats();
  }
  function deliver(shipment) {
    const warehouse = warehouses[shipment.warehouseIndex];
    if (warehouse && CRATE_TYPES.some((t) => t.id === shipment.type)) {
      warehouse.stockByType[shipment.type]++;
      warehouse.totalStock++; warehouse.stock = warehouse.totalStock;
      placeCrate(warehouse, shipment.type);
      labelDirty = true;
    }
    stats.delivered++;
    stats.byType[shipment.type] = (stats.byType[shipment.type] || 0) + 1;
    cargo.delivered = stats.delivered;
    cargo.byType[shipment.type] = (cargo.byType[shipment.type] || 0) + 1;
    bus.emit('cargo-delivered', {
      type: shipment.type, from: shipment.from, to: shipment.to,
      fromId: shipment.fromId, toId: shipment.toId, mode: shipment.mode,
      warehouseId: shipment.warehouseId, warehouse: shipment.warehouseId,
      quantity: 1, qty: 1, delivered: stats.delivered,
    });
  }
  function syncStats() {
    stats.inTransit = shipments.length;
    stats.activeShipments = shipments;
    cargo.inTransit = shipments.length;
    cargo.shipped = stats.shipped;
    cargo.delivered = stats.delivered;
  }

  function animateCrane(crane, t) {
    const phase = (((t + crane.offset) % crane.cycle) + crane.cycle) % crane.cycle / crane.cycle;
    // Swing to pick, lift, swing to place, lower, retract.
    let swing;
    if (phase < 0.25) swing = smoothstep(0, 0.25, phase);
    else if (phase < 0.55) swing = 1;
    else if (phase < 0.85) swing = 1 - smoothstep(0.55, 0.85, phase);
    else swing = 0;
    crane.pivot.rotation.y = lerp(0.6, -0.6, swing);
    let len;
    if (phase < 0.25) len = lerp(1.2, 5.4, smoothstep(0.05, 0.25, phase));
    else if (phase < 0.4) len = lerp(5.4, 1.2, smoothstep(0.25, 0.4, phase));
    else if (phase < 0.65) len = 1.2;
    else if (phase < 0.8) len = lerp(1.2, 5.4, smoothstep(0.65, 0.8, phase));
    else len = lerp(5.4, 1.2, smoothstep(0.8, 0.95, phase));
    crane.cable.scale.y = len;
    crane.cable.position.y = -len / 2;
    crane.hook.position.y = -len - 0.25;
    crane.crate.position.y = -len - 0.85;
    crane.crate.visible = phase >= 0.4 && phase < 0.8;
    const cycleIndex = Math.floor((t + crane.offset) / crane.cycle);
    crane.crateMaterial.color.setHex(CRATE_TYPES[(cycleIndex + crane.index) % CRATE_TYPES.length].color);
  }

  function animate(dt, t) {
    if (!dt) return;
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnShipment();
      spawnTimer = rand(rng, 4, 7);
    }
    productionTimer -= dt;
    if (productionTimer <= 0) {
      produce();
      productionTimer = rand(rng, 0.9, 1.5);
    }
    for (let i = shipments.length - 1; i >= 0; i--) {
      const sh = shipments[i];
      sh.elapsed += dt;
      sh.progress = clamp(sh.elapsed / sh.duration, 0, 1);
      if (sh.progress >= 1) {
        deliver(sh);
        shipments.splice(i, 1);
      }
    }
    syncStats();
    // Floating stock labels, rebuilt at most once per second.
    labelTimer += dt;
    if (labelTimer >= 1) {
      labelTimer = 0;
      for (const wh of warehouses) {
        if (!wh.label) continue;
        wh.label.visible = s.showLabels !== false;
        if (labelDirty) updateLabel(wh.label, `${wh.name}: ${wh.totalStock} crates`, { size: 26 });
      }
      labelDirty = false;
    }
    for (const wh of warehouses) {
      const offset = Math.sin(t * 0.6 + wh.pos.x * 0.7) * 0.75;
      for (const door of wh.doors) door.mesh.position.x = door.baseX + door.side * offset;
    }
    for (const crane of cranes) animateCrane(crane, t);
  }

  // Seed 3 initial shipments via the existing spawn logic so the first
  // delivery does not wait out the spawn cadence. spawnShipment already
  // draws from (and decrements) the factory buffers; skip gracefully if
  // no buffered stock remains or a seed spawn throws.
  for (let seed = 0; seed < 3; seed++) {
    if (!buffers.some((buf) => buf.total > 0)) break;
    try {
      spawnShipment();
    } catch {
      // Skip a failed seed shipment; animate() retries on cadence.
    }
  }
  syncStats();
  return { animate, stats, warehouses };
}
export default createLogistics;
