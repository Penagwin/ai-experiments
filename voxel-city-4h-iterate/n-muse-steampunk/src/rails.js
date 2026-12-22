import * as THREE from 'three';
import {
  RAIL_LAYOUT, EDGES_BY_ID, EDGES, STATIONS, stationById, edgeCurve,
} from './railLayout.js';
import {
  palette, stdMaterial, makeLabel, buildInstancedBoxes,
  mulberry32, rand, randInt, pick, clamp,
} from './utils.js';
import { bus } from './state.js';

export { RAIL_LAYOUT };

const RAIL_GAUGE = 0.72;          // half-distance between the two rails
const TRACK_Y = 0.31;             // rail-top offset above a curve point
const SLEEPER_STEP = 1.4;         // curve-sample spacing for sleepers / rail strips
const WAGON_SPACING = 3.3;
const FIRST_WAGON_OFFSET = 3.7;

// Shared geometries / materials: created once, reused by every train and
// station, so animate() never allocates geometry or materials.
const _geo = {};
function sharedGeo(name, make) {
  if (!_geo[name]) _geo[name] = make();
  return _geo[name];
}
const _mat = {};
function sharedMat(name, make) {
  if (!_mat[name]) _mat[name] = make();
  return _mat[name];
}

function boxGeo(w, h, d) {
  return sharedGeo(`box:${w}x${h}x${d}`, () => new THREE.BoxGeometry(w, h, d));
}
function stdMat(name, color, opts = {}) {
  return sharedMat(name, () => stdMaterial(color, opts));
}

function makeSign(name) {
  try {
    const sprite = makeLabel(name);
    sprite.scale.set(7, 7 * sprite.scale.y / Math.max(sprite.scale.x, 1e-6), 1);
    return sprite;
  } catch {
    // Headless / no-canvas environments: keep a plain sprite so buildRails
    // never throws; browsers always take the makeLabel path above.
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ color: palette.brass, depthWrite: false }));
    sprite.scale.set(6, 1.4, 1);
    sprite.userData.text = name;
    return sprite;
  }
}

function edgeKey(a, b) {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

export function buildRails(scene, state) {
  const group = new THREE.Group();
  group.name = 'rails';
  scene.add(group);

  const rng = mulberry32(0x51e57a1);
  const reservedEdges = new Set();
  const curveCache = new Map(); // directed "from->to" -> { curve, length }

  function getCurve(fromId, toId) {
    const key = `${fromId}->${toId}`;
    let entry = curveCache.get(key);
    if (!entry) {
      const curve = edgeCurve(fromId, toId);
      entry = { curve, length: Math.max(curve.getLength(), 1e-6) };
      curveCache.set(key, entry);
    }
    return entry;
  }

  // ---- A* over EDGES_BY_ID, edge weight = station (Euclidean) distance ----
  function findPath(fromId, toId) {
    if (!stationById[fromId] || !stationById[toId]) return null;
    if (fromId === toId) return [fromId];
    const weight = (a, b) => stationById[a].vec.distanceTo(stationById[b].vec);
    const heuristic = (a) => stationById[a].vec.distanceTo(stationById[toId].vec);
    const open = [fromId];
    const cameFrom = new Map();
    const gScore = new Map([[fromId, 0]]);
    const closed = new Set();
    while (open.length) {
      // Small graph: pick the lowest f = g + h entry (linear scan, no heap needed).
      let bestIdx = 0;
      let bestF = Infinity;
      for (let i = 0; i < open.length; i++) {
        const f = (gScore.get(open[i]) ?? Infinity) + heuristic(open[i]);
        if (f < bestF) { bestF = f; bestIdx = i; }
      }
      const current = open.splice(bestIdx, 1)[0];
      if (current === toId) {
        const path = [current];
        while (cameFrom.has(path[0])) path.unshift(cameFrom.get(path[0]));
        return path;
      }
      if (closed.has(current)) continue;
      closed.add(current);
      for (const next of EDGES_BY_ID[current] ?? []) {
        const tentative = (gScore.get(current) ?? Infinity) + weight(current, next);
        if (tentative < (gScore.get(next) ?? Infinity)) {
          cameFrom.set(next, current);
          gScore.set(next, tentative);
          if (!open.includes(next)) open.push(next);
        }
      }
    }
    return null;
  }

  // ---- Track rendering: one InstancedMesh each for ballast, sleepers, rails ----
  const ballastEntries = [];
  const sleeperEntries = [];
  const railEntries = [];
  const _pt = new THREE.Vector3();
  const _tan = new THREE.Vector3();
  const _perp = new THREE.Vector3();

  for (const [aId, bId] of EDGES) {
    const { curve, length } = getCurve(aId, bId);
    const divisions = clamp(Math.ceil(length / SLEEPER_STEP), 10, 64);
    const prev = new THREE.Vector3();
    for (let i = 0; i <= divisions; i++) {
      const u = i / divisions;
      curve.getPointAt(u, _pt);
      curve.getTangentAt(u, _tan);
      const yaw = Math.atan2(_tan.x, _tan.z);
      if (i < divisions) {
        // Ballast bed + one sleeper per sample.
        ballastEntries.push({
          x: _pt.x, y: _pt.y, z: _pt.z, ry: yaw,
          sx: 3.1, sy: 0.14, sz: SLEEPER_STEP + 0.35,
          color: palette.stoneDark,
        });
        sleeperEntries.push({
          x: _pt.x, y: _pt.y + 0.13, z: _pt.z, ry: yaw,
          sx: 1.95, sy: 0.14, sz: 0.55,
          color: palette.wood,
        });
      }
      if (i > 0) {
        // Two rail strips for this curve sample segment (one per side).
        const segYaw = Math.atan2(_pt.x - prev.x, _pt.z - prev.z);
        const segLen = Math.hypot(_pt.x - prev.x, _pt.z - prev.z) + 0.18;
        _perp.set(-_tan.z, 0, _tan.x).normalize();
        for (const side of [-1, 1]) {
          railEntries.push({
            x: (_pt.x + prev.x) / 2 + _perp.x * RAIL_GAUGE * side,
            y: (_pt.y + prev.y) / 2 + 0.26,
            z: (_pt.z + prev.z) / 2 + _perp.z * RAIL_GAUGE * side,
            ry: segYaw, sx: 0.1, sy: 0.1, sz: segLen,
            color: palette.ironLight,
          });
        }
      }
      prev.copy(_pt);
    }
  }

  const ballast = buildInstancedBoxes(ballastEntries, stdMat('ballast', palette.stoneDark, { roughness: 1 }), { castShadow: false });
  const sleepers = buildInstancedBoxes(sleeperEntries, stdMat('sleeper', palette.wood, { roughness: 1 }));
  const rails = buildInstancedBoxes(
    railEntries, stdMat('rail', palette.ironLight, { roughness: 0.35, metalness: 0.85 }));
  ballast.name = 'rail-ballast';
  sleepers.name = 'rail-sleepers';
  rails.name = 'rails';
  group.add(ballast, sleepers, rails);

  // Switch diamonds at every station (one instanced mesh).
  const diamondEntries = STATIONS.map((s) => ({
    x: s.pos[0], y: s.pos[1] + 0.18, z: s.pos[2], ry: Math.PI / 4,
    sx: 1.8, sy: 0.18, sz: 1.8, color: palette.brass,
  }));
  const diamonds = buildInstancedBoxes(diamondEntries, stdMat('switch', palette.brass, { roughness: 0.4, metalness: 0.7 }));
  diamonds.name = 'switch-diamonds';
  group.add(diamonds);

  // ---- Stations: platform + canopy + sign (makeLabel) + small building ----
  const stations = STATIONS.map((s) => {
    const pos = stationById[s.id].vec.clone();
    const platform = new THREE.Group();
    platform.name = `station:${s.id}`;
    // Face the platform alongside the station's average neighbour direction.
    let bx = 0, bz = 0;
    for (const nId of EDGES_BY_ID[s.id] ?? []) {
      const d = stationById[nId].vec.clone().sub(pos).setY(0);
      if (d.lengthSq() > 0) { d.normalize(); bx += d.x; bz += d.z; }
    }
    const yaw = (bx || bz) ? Math.atan2(bx, bz) : 0;
    const perp = new THREE.Vector3(-Math.sin(yaw), 0, Math.cos(yaw));
    const off = 3.1;
    platform.position.set(pos.x + perp.x * off, pos.y, pos.z + perp.z * off);
    platform.rotation.y = yaw;

    const deck = new THREE.Mesh(boxGeo(6, 0.6, 2.4), stdMat('platform', palette.stone, { roughness: 1 }));
    deck.position.y = 0.3; deck.castShadow = deck.receiveShadow = true;
    platform.add(deck);

    const trim = new THREE.Mesh(boxGeo(6.3, 0.18, 2.7), stdMat('platformTrim', palette.brass, { roughness: 0.5, metalness: 0.6 }));
    trim.position.y = 0.09; trim.castShadow = true;
    platform.add(trim);

    for (const px of [-2.6, 2.6]) {
      for (const pz of [-0.9, 0.9]) {
        const post = new THREE.Mesh(boxGeo(0.18, 2.4, 0.18), stdMat('canopyPost', palette.iron, { roughness: 0.6, metalness: 0.6 }));
        post.position.set(px, 1.8, pz); post.castShadow = true;
        platform.add(post);
      }
    }
    const roof = new THREE.Mesh(boxGeo(6.4, 0.16, 2.9), stdMat('canopy', palette.slate, { roughness: 0.8 }));
    roof.position.y = 3.1; roof.castShadow = true;
    platform.add(roof);
    const roofTrim = new THREE.Mesh(boxGeo(6.6, 0.12, 3.1), stdMat('canopyTrim', palette.copper, { roughness: 0.45, metalness: 0.7 }));
    roofTrim.position.y = 2.98;
    platform.add(roofTrim);

    const building = new THREE.Mesh(boxGeo(3, 2.2, 2.2), stdMat('stationHouse', palette.creamDark, { roughness: 1 }));
    building.position.set(0, 1.7, -2.6); building.castShadow = true;
    platform.add(building);
    const buildingRoof = new THREE.Mesh(boxGeo(3.4, 0.3, 2.6), stdMat('stationRoof', palette.roof, { roughness: 1 }));
    buildingRoof.position.set(0, 3.0, -2.6); buildingRoof.castShadow = true;
    platform.add(buildingRoof);

    const sign = makeSign(s.name);
    sign.position.set(0, 4.4, 0);
    platform.add(sign);

    group.add(platform);
    return { id: s.id, name: s.name, pos, platform, island: s.island };
  });
  const stationByReturnId = Object.fromEntries(stations.map((s) => [s.id, s]));

  // ---- Train construction ----
  const trains = [];
  let trainSeq = 0;
  const locoBoilerGeo = sharedGeo('loco-boiler', () => {
    const g = new THREE.CylinderGeometry(0.75, 0.75, 2.6, 14);
    g.rotateX(Math.PI / 2); // axis -> local Z (forward)
    return g;
  });
  const wheelGeo = sharedGeo('wheel', () => {
    const g = new THREE.CylinderGeometry(0.55, 0.55, 0.26, 12);
    g.rotateZ(Math.PI / 2); // axle -> local X
    return g;
  });
  const crateGeo = sharedGeo('crate', () => new THREE.BoxGeometry(0.75, 0.75, 0.75));
  const smokeGeo = sharedGeo('smoke', () => new THREE.SphereGeometry(0.35, 8, 6));
  const crateColors = [palette.wood, palette.brass, palette.teal, palette.rust, palette.green, palette.copper];
  const locoColors = [palette.brass, palette.copper, palette.rust, palette.teal, palette.slate, palette.ironLight];

  function makeLoco(color) {
    const loco = new THREE.Group();
    const boilerMat = stdMat(`loco:${color}`, color, { roughness: 0.45, metalness: 0.7 });
    const boiler = new THREE.Mesh(locoBoilerGeo, boilerMat);
    boiler.position.set(0, 1.15, 0.55); boiler.castShadow = true;
    loco.add(boiler);
    const smokebox = new THREE.Mesh(locoBoilerGeo, stdMat('smokebox', palette.iron, { roughness: 0.6, metalness: 0.6 }));
    smokebox.scale.set(0.92, 0.92, 0.28); smokebox.position.set(0, 1.15, 1.95);
    loco.add(smokebox);
    const chimney = new THREE.Mesh(
      sharedGeo('chimney', () => new THREE.CylinderGeometry(0.2, 0.34, 1.15, 10)),
      stdMat('chimney', palette.copper, { roughness: 0.4, metalness: 0.75 }));
    chimney.position.set(0, 2.25, 1.55); chimney.castShadow = true;
    loco.add(chimney);
    const cab = new THREE.Mesh(boxGeo(1.7, 1.7, 1.5), stdMat('cab', palette.wood, { roughness: 1 }));
    cab.position.set(0, 1.45, -1.25); cab.castShadow = true;
    loco.add(cab);
    const cabRoof = new THREE.Mesh(boxGeo(1.95, 0.16, 1.75), stdMat('cabRoof', palette.roof, { roughness: 1 }));
    cabRoof.position.set(0, 2.38, -1.25); cabRoof.castShadow = true;
    loco.add(cabRoof);
    const headlamp = new THREE.Mesh(
      sharedGeo('headlamp', () => new THREE.BoxGeometry(0.45, 0.45, 0.25)),
      sharedMat('headlamp', () => new THREE.MeshStandardMaterial({
        color: palette.glow, emissive: palette.glow, emissiveIntensity: 2.4,
        roughness: 0.3, metalness: 0.2,
      })));
    headlamp.position.set(0, 1.6, 2.15);
    loco.add(headlamp);
    const wheels = [];
    for (const wx of [-0.68, 0.68]) {
      for (const wz of [1.35, -1.35]) {
        const wheel = new THREE.Mesh(wheelGeo, stdMat('wheel', palette.iron, { roughness: 0.45, metalness: 0.8 }));
        wheel.position.set(wx, 0.55, wz); wheel.castShadow = true;
        loco.add(wheel); wheels.push(wheel);
      }
    }
    // Pooled smoke puffs (per-puff material so opacity can fade individually;
    // allocated once at construction, never in animate).
    const smoke = [];
    for (let i = 0; i < 10; i++) {
      const puff = new THREE.Mesh(smokeGeo, new THREE.MeshStandardMaterial({
        color: 0xd8d2c4, transparent: true, opacity: 0, roughness: 1, depthWrite: false,
      }));
      puff.visible = false;
      loco.add(puff);
      smoke.push({ mesh: puff, age: 0, life: 1.4, active: false });
    }
    return { group: loco, wheels, smoke, smokeIndex: 0, smokeTimer: 0.4 };
  }

  function makeWagon(rngLocal) {
    const wagon = new THREE.Group();
    const bed = new THREE.Mesh(boxGeo(1.6, 0.45, 2.5), stdMat('wagonBed', palette.iron, { roughness: 0.6, metalness: 0.6 }));
    bed.position.y = 0.78; bed.castShadow = true;
    wagon.add(bed);
    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(boxGeo(0.12, 0.45, 2.5), stdMat('wagonRail', palette.ironLight, { roughness: 0.5, metalness: 0.7 }));
      rail.position.set(side * 0.78, 1.2, 0);
      wagon.add(rail);
    }
    const nCrates = randInt(rngLocal, 2, 3);
    for (let i = 0; i < nCrates; i++) {
      const crate = new THREE.Mesh(crateGeo, stdMat(`crate:${crateColors[i % crateColors.length]}`, crateColors[i % crateColors.length], { roughness: 0.9 }));
      crate.position.set((i % 2 === 0 ? -0.38 : 0.38), 1.4, -0.7 + i * 0.7);
      crate.rotation.y = (i % 2) * 0.12;
      crate.castShadow = true;
      wagon.add(crate);
    }
    const wheels = [];
    for (const wx of [-0.62, 0.62]) {
      for (const wz of [0.9, -0.9]) {
        const wheel = new THREE.Mesh(wheelGeo, stdMat('wheel', palette.iron, { roughness: 0.45, metalness: 0.8 }));
        wheel.position.set(wx, 0.55, wz);
        wagon.add(wheel); wheels.push(wheel);
      }
    }
    return { group: wagon, wheels };
  }

  const _placePos = new THREE.Vector3();
  const _placeTan = new THREE.Vector3();
  // Place a vehicle along a directed curve; u may leave [0,1] while wagons
  // trail behind the loco (extrapolated along the end tangent).
  function placeOnCurve(obj, curve, length, u) {
    if (u < 0) {
      curve.getPointAt(0, _placePos);
      curve.getTangentAt(0, _placeTan);
      _placePos.addScaledVector(_placeTan, u * length);
    } else if (u > 1) {
      curve.getPointAt(1, _placePos);
      curve.getTangentAt(1, _placeTan);
      _placePos.addScaledVector(_placeTan, (u - 1) * length);
    } else {
      curve.getPointAt(u, _placePos);
      curve.getTangentAt(u, _placeTan);
    }
    obj.position.set(_placePos.x, _placePos.y + TRACK_Y, _placePos.z);
    obj.rotation.set(0, Math.atan2(_placeTan.x, _placeTan.z), 0);
    return obj.position;
  }

  function spawnTrain(from, to) {
    if (trains.length >= 10) return null; // fleet cap: logistics reuse the existing fleet
    const path = findPath(from, to);
    if (!path || path.length < 2) return null;
    const loco = makeLoco(pick(rng, locoColors));
    const wagonCount = randInt(rng, 2, 4);
    const wagons = [];
    for (let i = 0; i < wagonCount; i++) wagons.push(makeWagon(rng));
    const trainGroup = new THREE.Group();
    trainGroup.name = `train:${trainSeq}`;
    trainGroup.add(loco.group, ...wagons.map((w) => w.group));
    group.add(trainGroup);

    const train = {
      id: trainSeq++,
      group: trainGroup,
      loco: loco.group,
      locoParts: loco,
      wagons: wagons.map((w) => w.group),
      wagonParts: wagons,
      wheels: [...loco.wheels, ...wagons.flatMap((w) => w.wheels)],
      smoke: loco.smoke,
      smokeIndex: loco.smokeIndex,
      smokeTimer: loco.smokeTimer,
      path,
      legIndex: 0,                 // currently at path[legIndex]
      currentStation: from,
      nextStation: path[1],
      curve: null, length: 1,
      u: 0,
      speed: rand(rng, 5.5, 8.5),
      phase: 'dwell',              // 'dwell' | 'waiting' | 'moving'
      dwellTimer: rand(rng, 0.2, 1.2),
      edgeKey: null,               // reserved edge while moving
      locoArrived: false,
      position: new THREE.Vector3(...stationById[from].vec.toArray()),
      from, to,
    };
    // Park at the start station until its first dwell elapses.
    const first = getCurve(path[0], path[1]);
    train.curve = first.curve;
    train.length = first.length;
    placeOnCurve(loco.group, first.curve, first.length, 0);
    wagons.forEach((w, i) => placeOnCurve(
      w.group, first.curve, first.length,
      -(FIRST_WAGON_OFFSET + i * WAGON_SPACING) / first.length));
    train.position.copy(loco.group.position);
    trains.push(train);
    if (state && typeof state === 'object') state.trainsActive = trains.length;
    return train;
  }

  function tryDepart(train) {
    let next = train.path[train.legIndex + 1];
    if (!next) {
      // Re-route on arrival: pick a fresh destination and rebuild the path.
      const from = train.currentStation;
      for (let attempt = 0; attempt < 12; attempt++) {
        const dest = pick(rng, STATIONS.map((s) => s.id));
        if (dest === from) continue;
        const newPath = findPath(from, dest);
        if (newPath && newPath.length >= 2) {
          train.path = newPath;
          train.legIndex = 0;
          train.from = from;
          train.to = dest;
          next = newPath[1];
          break;
        }
      }
      if (!next) return; // stay put; retry next frame after a short hold
    }
    const key = edgeKey(train.currentStation, next);
    if (reservedEdges.has(key)) {
      train.phase = 'waiting';
      train.nextStation = next;
      return;
    }
    reservedEdges.add(key);
    const entry = getCurve(train.currentStation, next);
    train.curve = entry.curve;
    train.length = entry.length;
    train.edgeKey = key;
    train.nextStation = next;
    train.u = 0;
    train.locoArrived = false;
    train.phase = 'moving';
  }

  function updateSmoke(train, dt) {
    for (const puff of train.smoke) {
      if (!puff.active) continue;
      puff.age += dt;
      const k = puff.age / puff.life;
      if (k >= 1) {
        puff.active = false;
        puff.mesh.visible = false;
        continue;
      }
      puff.mesh.visible = true;
      puff.mesh.position.set(0, 2.5 + k * 2.3, 1.55 - k * 1.7);
      const s = 0.4 + k * 1.2;
      puff.mesh.scale.set(s, s, s);
      puff.mesh.material.opacity = 0.55 * (1 - k);
    }
    if (train.phase !== 'moving') return;
    train.smokeTimer -= dt;
    if (train.smokeTimer > 0) return;
    train.smokeTimer = rand(rng, 0.12, 0.28);
    const puff = train.smoke[train.smokeIndex];
    train.smokeIndex = (train.smokeIndex + 1) % train.smoke.length;
    puff.age = 0;
    puff.life = rand(rng, 1.1, 1.9);
    puff.active = true;
  }

  function animate(dt, t) {
    if (state && typeof state === 'object') state.trainsActive = trains.length;
    if (!dt || dt <= 0) {
      // No motion, but keep vehicles parked on their current curves.
      for (const train of trains) {
        if (!train.curve) {
          const entry = getCurve(train.path[train.legIndex], train.path[train.legIndex + 1] ?? train.currentStation);
          train.curve = entry.curve; train.length = entry.length;
        }
        placeOnCurve(train.loco, train.curve, train.length, Math.min(train.u, 1));
        train.wagonParts.forEach((w, i) => placeOnCurve(
          w.group, train.curve, train.length,
          train.u - (FIRST_WAGON_OFFSET + i * WAGON_SPACING) / train.length));
        train.position.copy(train.loco.position);
      }
      return;
    }
    void t;
    for (const train of trains) {
      if (train.phase === 'dwell' || train.phase === 'waiting') {
        if (train.phase === 'dwell') {
          train.dwellTimer -= dt;
          if (train.dwellTimer > 0) continue;
        }
        tryDepart(train);
        if (train.phase !== 'moving') continue;
      }
      if (train.phase !== 'moving' || !train.curve) continue;

      train.u += (train.speed * dt) / train.length;
      if (train.u >= 1 && !train.locoArrived) {
        train.locoArrived = true;
        try { bus.emit('train-arrived', { train, trainId: train.id, station: train.nextStation, from: train.currentStation, to: train.nextStation }); } catch { /* bus is best-effort */ }
      }
      const tailU = train.u - (FIRST_WAGON_OFFSET + (train.wagonParts.length - 1) * WAGON_SPACING) / train.length;
      // Loco stops at the station (u capped at 1); wagons keep rolling in.
      placeOnCurve(train.loco, train.curve, train.length, Math.min(train.u, 1));
      train.wagonParts.forEach((w, i) => placeOnCurve(
        w.group, train.curve, train.length,
        train.u - (FIRST_WAGON_OFFSET + i * WAGON_SPACING) / train.length));
      train.position.copy(train.loco.position);
      const wheelDelta = (train.speed * dt) / 0.55;
      if (train.u < 1) for (const wheel of train.locoParts.wheels) wheel.rotation.x -= wheelDelta;
      for (const wagon of train.wagonParts) for (const wheel of wagon.wheels) wheel.rotation.x -= wheelDelta;
      updateSmoke(train, dt);

      if (tailU >= 1) {
        // Whole train clear of the edge: release it and dwell at the station.
        if (train.edgeKey) { reservedEdges.delete(train.edgeKey); train.edgeKey = null; }
        train.currentStation = train.nextStation;
        train.legIndex += 1;
        train.nextStation = train.path[train.legIndex + 1] ?? null;
        train.phase = 'dwell';
        train.dwellTimer = rand(rng, 2, 4);
      }
    }
  }

  function getTrainPositions() {
    return trains.map((train) => ({
      id: train.id,
      position: train.position,
      station: train.currentStation,
      currentStation: train.currentStation,
      nextStation: train.nextStation,
      phase: train.phase,
      path: [...train.path],
      u: train.u,
      speed: train.speed,
    }));
  }

  // ---- Initial fleet: at least 5 trains on spread-out A* routes ----
  const initialRoutes = [
    ['hub', 'eastdock'], ['westyard', 'north'], ['satsouth', 'northeast'],
    ['hub', 'southeast'], ['west', 'east'], ['north', 'south'],
  ];
  for (const [from, to] of initialRoutes) spawnTrain(from, to);
  let guard = 0;
  while (trains.length < 5 && guard++ < 20) {
    const from = pick(rng, STATIONS.map((s) => s.id));
    const to = pick(rng, STATIONS.map((s) => s.id));
    if (from !== to) spawnTrain(from, to);
  }

  return {
    group, graph: EDGES_BY_ID, stations, findPath, trains, animate,
    getTrainPositions, spawnTrain, RAIL_LAYOUT, reservedEdges, edgeKey,
    stationById, getCurve,
  };
}

export default { RAIL_LAYOUT, buildRails };
