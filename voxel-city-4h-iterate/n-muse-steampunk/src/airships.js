import * as THREE from 'three';
import { mulberry32, rand, clamp, lerp, palette } from './utils.js';
import { bus } from './state.js';

// Dock definitions: id, display name, and the flight-dock point above its island.
const DOCK_DEFS = [
  { id: 'east', name: 'East Shipyard', pos: [95, 28, 20] },
  { id: 'main', name: 'Main Spire', pos: [16, 62, 16] },
  { id: 'west', name: 'West Trainyard', pos: [-95, 30, -10] },
  { id: 'sat', name: 'Satellite Depot', pos: [16, 32, 62] },
];

// Accepted spellings for each dock, so spawnShip() accepts either the
// canonical ids above or the names used by rails/world (e.g. 'eastdock').
const DOCK_ALIASES = {
  east: ['east', 'shipyard', 'eastdock', 'east-dock', 'east_dock', 'east shipyard'],
  main: ['main', 'central', 'spire', 'hub', 'main spire', 'central hub'],
  west: ['west', 'trainyard', 'westyard', 'west-trainyard', 'west trainyard'],
  sat: ['sat', 'satellite', 'sat1', 'satsouth', 'satellite depot'],
};

export function buildAirships(scene, state) {
  const rng = mulberry32(20240607);

  const group = new THREE.Group();
  group.name = 'airships';
  if (scene && typeof scene.add === 'function') scene.add(group);

  // dockPoints entries share one Vector3 between `pos` and `position`.
  const dockPoints = DOCK_DEFS.map((d) => {
    const v = new THREE.Vector3(d.pos[0], d.pos[1], d.pos[2]);
    return { id: d.id, name: d.name, pos: v, position: v };
  });
  const dockIds = dockPoints.map((d) => d.id);
  const ships = [];

  // ---- Shared geometry / materials (built once, reused by every ship) ----
  const envelopeGeo = new THREE.SphereGeometry(1, 24, 16);
  const ribGeo = new THREE.TorusGeometry(1, 0.045, 8, 28);
  const noseGeo = new THREE.SphereGeometry(0.55, 12, 10);
  const gondolaGeo = new THREE.BoxGeometry(2.4, 1.6, 4.2);
  const gondolaRoofGeo = new THREE.BoxGeometry(2.5, 0.25, 4.3);
  const windowGeo = new THREE.BoxGeometry(0.1, 0.45, 0.55);
  const frontWindowGeo = new THREE.BoxGeometry(0.55, 0.45, 0.1);
  const strutGeo = new THREE.CylinderGeometry(0.09, 0.09, 1.6, 6);
  const cargoGeo = new THREE.BoxGeometry(1.35, 1.0, 2.3);
  const cargoLidGeo = new THREE.BoxGeometry(1.45, 0.18, 2.4);
  const finGeo = new THREE.BoxGeometry(0.14, 2.1, 1.7);
  const nacelleGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.9, 10);
  const hubGeo = new THREE.SphereGeometry(0.22, 10, 8);
  const bladeGeo = new THREE.BoxGeometry(0.18, 2.7, 0.07);
  const platformGeo = new THREE.CylinderGeometry(4, 4.6, 0.6, 16);
  const mastGeo = new THREE.CylinderGeometry(0.14, 0.22, 4, 8);
  const beaconGeo = new THREE.SphereGeometry(0.45, 12, 10);
  const dockRingGeo = new THREE.TorusGeometry(4.4, 0.12, 8, 32);

  const copperMat = new THREE.MeshStandardMaterial({ color: palette.copper, roughness: 0.35, metalness: 0.65 });
  const brassMat = new THREE.MeshStandardMaterial({ color: palette.brass, roughness: 0.3, metalness: 0.8 });
  const copperDarkMat = new THREE.MeshStandardMaterial({ color: palette.copperDark, roughness: 0.45, metalness: 0.6 });
  const ironMat = new THREE.MeshStandardMaterial({ color: palette.iron, roughness: 0.7, metalness: 0.5 });
  const rustMat = new THREE.MeshStandardMaterial({ color: palette.rust, roughness: 0.6, metalness: 0.4 });
  const woodMat = new THREE.MeshStandardMaterial({ color: palette.wood, roughness: 0.85, metalness: 0.05 });
  const windowMat = new THREE.MeshStandardMaterial({ color: 0x443311, emissive: palette.windowGlow, emissiveIntensity: 1.4, roughness: 0.3, metalness: 0.1 });
  const beaconMat = new THREE.MeshStandardMaterial({ color: palette.glow, emissive: palette.glow, emissiveIntensity: 1.6, roughness: 0.3, metalness: 0.1 });
  const pathMat = new THREE.LineBasicMaterial({ color: palette.brass, transparent: true, opacity: 0.55 });

  // ---- Scratch vectors reused by every pose / route computation ----
  const _pos = new THREE.Vector3();
  const _tan = new THREE.Vector3();
  const _tanA = new THREE.Vector3();
  const _tanB = new THREE.Vector3();
  const _tp1 = new THREE.Vector3();
  const _tp2 = new THREE.Vector3();

  function dockById(id) {
    for (let i = 0; i < dockPoints.length; i++) {
      if (dockPoints[i].id === id) return dockPoints[i];
    }
    return null;
  }

  // Accepts a dock id / alias, a dockPoints index, a dock object, a Vector3,
  // or an [x, y, z] array. Vector3/array inputs resolve to the nearest dock.
  function resolveDock(input) {
    if (input == null) return null;
    if (typeof input === 'string') {
      const key = input.toLowerCase().trim();
      for (const dock of dockPoints) {
        if (dock.id === key || DOCK_ALIASES[dock.id].includes(key)) return dock;
      }
      return null;
    }
    if (typeof input === 'number') {
      return Number.isInteger(input) && input >= 0 && input < dockPoints.length ? dockPoints[input] : null;
    }
    if (input instanceof THREE.Vector3) {
      let best = null, bestDist = Infinity;
      for (const dock of dockPoints) {
        const d = dock.pos.distanceToSquared(input);
        if (d < bestDist) { bestDist = d; best = dock; }
      }
      return best;
    }
    if (Array.isArray(input) && input.length >= 3) {
      return resolveDock(new THREE.Vector3(input[0], input[1], input[2]));
    }
    if (typeof input === 'object') {
      if (typeof input.id === 'string') return resolveDock(input.id) || null;
      if (input.pos instanceof THREE.Vector3) return resolveDock(input.pos);
      if (input.position instanceof THREE.Vector3) return resolveDock(input.position);
      if (Array.isArray(input.pos)) return resolveDock(input.pos);
      if (Array.isArray(input.position)) return resolveDock(input.position);
    }
    return null;
  }

  function randomOtherDock(exceptId) {
    if (dockIds.length < 2) return null;
    let id = dockIds[Math.floor(rng() * dockIds.length)];
    while (id === exceptId) id = dockIds[Math.floor(rng() * dockIds.length)];
    return id;
  }

  // Catmull-Rom route between two docks. Interior control points are lifted
  // to a cruise altitude of 42-56 and bowed outward from the city centre so
  // flights arc over the islands instead of through them.
  function makeRoute(fromDock, toDock) {
    const start = fromDock.pos, end = toDock.pos;
    const dx = end.x - start.x, dz = end.z - start.z;
    const dist = Math.hypot(dx, dz) || 1;
    const cruise = rand(rng, 58, 70); // above the ~56-unit spire
    const midX = (start.x + end.x) * 0.5;
    const midZ = (start.z + end.z) * 0.5;
    let bowX = -dz, bowZ = dx;
    const bowLen = Math.hypot(bowX, bowZ) || 1;
    bowX /= bowLen; bowZ /= bowLen;
    if (bowX * midX + bowZ * midZ < 0) { bowX = -bowX; bowZ = -bowZ; }
    const bow = dist * rand(rng, 0.1, 0.2);
    // Lift points sit close to the docks so ships climb to cruise altitude
    // quickly and stay in the 35-60 band for most of the flight.
    const p1 = new THREE.Vector3(
      lerp(start.x, midX + bowX * bow, 0.18),
      Math.max(lerp(start.y, cruise, 0.85), 37),
      lerp(start.z, midZ + bowZ * bow, 0.18));
    const mid = new THREE.Vector3(midX + bowX * bow, cruise, midZ + bowZ * bow);
    const p2 = new THREE.Vector3(
      lerp(midX + bowX * bow, end.x, 0.82),
      Math.max(lerp(cruise, end.y, 0.25), 37),
      lerp(midZ + bowZ * bow, end.z, 0.82));
    const curve = new THREE.CatmullRomCurve3(
      [start.clone(), p1, mid, p2, end.clone()], false, 'centripetal');
    return { curve, length: curve.getLength(), cruiseAltitude: cruise };
  }

  function makePropeller() {
    const prop = new THREE.Group();
    const nacelle = new THREE.Mesh(nacelleGeo, ironMat);
    nacelle.rotation.x = Math.PI / 2;
    prop.add(nacelle);
    prop.add(new THREE.Mesh(hubGeo, brassMat));
    const blade1 = new THREE.Mesh(bladeGeo, woodMat);
    const blade2 = new THREE.Mesh(bladeGeo, woodMat);
    blade2.rotation.z = Math.PI / 2;
    prop.add(blade1, blade2);
    return prop;
  }

  function buildDockMarker(dock) {
    const marker = new THREE.Group();
    marker.name = `dock-${dock.id}`;
    const platform = new THREE.Mesh(platformGeo, ironMat);
    platform.position.y = -2;
    platform.castShadow = true; platform.receiveShadow = true;
    const mast = new THREE.Mesh(mastGeo, brassMat);
    mast.position.y = 0;
    const ring = new THREE.Mesh(dockRingGeo, brassMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -1.6;
    const beacon = new THREE.Mesh(beaconGeo, beaconMat);
    beacon.position.y = 2.1;
    marker.add(platform, mast, ring, beacon);
    marker.position.copy(dock.pos);
    group.add(marker);
  }

  function createShip(fromId, toId) {
    const shipGroup = new THREE.Group();
    shipGroup.rotation.order = 'YXZ';

    const envelope = new THREE.Mesh(envelopeGeo, copperMat);
    envelope.scale.set(2.3, 2.3, 5.5);
    envelope.castShadow = true;
    shipGroup.add(envelope);

    const ribs = [];
    for (let i = 0; i < 9; i++) {
      const z = -4.5 + i * 1.125;
      const profile = Math.sqrt(Math.max(0, 1 - (z / 5.5) * (z / 5.5)));
      if (profile < 0.15) continue;
      const rib = new THREE.Mesh(ribGeo, brassMat);
      rib.scale.set(2.32 * profile, 2.32 * profile, 1);
      rib.position.z = z;
      ribs.push(rib);
      shipGroup.add(rib);
    }

    const nose = new THREE.Mesh(noseGeo, brassMat);
    nose.position.z = 5.4;
    shipGroup.add(nose);

    const gondola = new THREE.Mesh(gondolaGeo, ironMat);
    gondola.position.y = -2.95;
    gondola.castShadow = true;
    shipGroup.add(gondola);
    const gondolaRoof = new THREE.Mesh(gondolaRoofGeo, brassMat);
    gondolaRoof.position.y = -2.1;
    shipGroup.add(gondolaRoof);
    for (const side of [-1, 1]) {
      for (const z of [-1.3, 0, 1.3]) {
        const win = new THREE.Mesh(windowGeo, windowMat);
        win.position.set(side * 1.22, -2.85, z);
        shipGroup.add(win);
      }
      for (const z of [-1.3, 1.3]) {
        const strut = new THREE.Mesh(strutGeo, ironMat);
        strut.position.set(side * 1.0, -2.0, z);
        shipGroup.add(strut);
      }
    }
    const frontWindow = new THREE.Mesh(frontWindowGeo, windowMat);
    frontWindow.position.set(0, -2.85, 2.12);
    shipGroup.add(frontWindow);

    // Cargo pods ride under the gondola while flying and are hidden on
    // arrival (unloaded at the dock) and shown again on departure.
    const cargoPods = [];
    for (const side of [-1, 1]) {
      const pod = new THREE.Mesh(cargoGeo, rustMat);
      pod.position.set(side * 1.85, -3.55, 0.4);
      pod.castShadow = true;
      const lid = new THREE.Mesh(cargoLidGeo, brassMat);
      lid.position.y = 0.55;
      pod.add(lid);
      cargoPods.push(pod);
      shipGroup.add(pod);
    }

    const fins = [];
    const topFin = new THREE.Mesh(finGeo, copperDarkMat);
    topFin.position.set(0, 2.1, -4.6);
    const bottomFin = new THREE.Mesh(finGeo, copperDarkMat);
    bottomFin.position.set(0, -2.1, -4.6);
    const leftFin = new THREE.Mesh(finGeo, copperDarkMat);
    leftFin.rotation.z = Math.PI / 2;
    leftFin.position.set(-2.1, 0, -4.6);
    const rightFin = new THREE.Mesh(finGeo, copperDarkMat);
    rightFin.rotation.z = Math.PI / 2;
    rightFin.position.set(2.1, 0, -4.6);
    fins.push(topFin, bottomFin, leftFin, rightFin);
    for (const fin of fins) { fin.castShadow = true; shipGroup.add(fin); }

    const frontProp = makePropeller();
    frontProp.position.z = 5.8;
    const rearProp = makePropeller();
    rearProp.position.z = -5.8;
    shipGroup.add(frontProp, rearProp);

    const pathGeo = new THREE.BufferGeometry();
    pathGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(64 * 3), 3));
    const pathLine = new THREE.Line(pathGeo, pathMat);
    pathLine.frustumCulled = false;
    pathLine.visible = !!state?.showPaths;
    group.add(pathLine);

    const index = ships.length;
    const ship = {
      id: `ship-${index}`,
      index,
      group: shipGroup,
      envelope,
      ribs,
      gondola,
      cargoPods,
      propellers: [frontProp, rearProp],
      propellerGroups: [frontProp, rearProp],
      fins,
      pathLine,
      curve: null,
      length: 0,
      speed: 0,
      progress: 0,
      distanceTravelled: 0,
      status: 'flying',
      fromDock: fromId,
      toDock: toId,
      from: fromId,
      to: toId,
      currentDock: fromId,
      dockedDock: null,
      cruiseAltitude: 0,
      dwellTimer: 0,
      dwellDuration: 4,
      roll: 0,
      bobPhase: rng() * Math.PI * 2,
      bobFreq: rand(rng, 0.6, 1.0),
      bobAmp: rand(rng, 0.4, 0.8),
      spinSpeed: rand(rng, 18, 24),
    };
    group.add(shipGroup);
    ships.push(ship);
    if (state) state.shipsActive = ships.length;
    setRoute(ship, fromId, toId);
    return ship;
  }

  function updateRouteLine(ship) {
    const attr = ship.pathLine.geometry.getAttribute('position');
    for (let i = 0; i < 64; i++) {
      ship.curve.getPointAt(i / 63, _pos);
      attr.setXYZ(i, _pos.x, _pos.y, _pos.z);
    }
    attr.needsUpdate = true;
  }

  function setRoute(ship, fromId, toId) {
    const fromDock = dockById(fromId), toDock = dockById(toId);
    if (!fromDock || !toDock || fromDock.id === toDock.id) return false;
    const route = makeRoute(fromDock, toDock);
    ship.curve = route.curve;
    ship.length = route.length;
    ship.cruiseAltitude = route.cruiseAltitude;
    ship.speed = route.length / rand(rng, 16, 26);
    ship.fromDock = fromDock.id;
    ship.toDock = toDock.id;
    ship.from = fromDock.id;
    ship.to = toDock.id;
    ship.currentDock = fromDock.id;
    ship.dockedDock = null;
    ship.distanceTravelled = 0;
    ship.progress = 0;
    ship.status = 'flying';
    ship.roll = 0;
    ship.dwellTimer = 0;
    for (const pod of ship.cargoPods) pod.visible = true;
    ship.group.position.copy(fromDock.pos);
    updateRouteLine(ship);
    return true;
  }

  // Allocation-free tangent: getTangentAt() allocates two scratch vectors
  // internally, so sample the curve directly with preallocated temps.
  function tangentAt(ship, u, out) {
    const t = ship.curve.getUtoTmapping(clamp(u, 0, 1));
    ship.curve.getPoint(clamp(t - 0.0001, 0, 1), _tp1);
    ship.curve.getPoint(clamp(t + 0.0001, 0, 1), _tp2);
    out.copy(_tp2).sub(_tp1).normalize();
  }

  function poseShip(ship, dt, t) {
    if (!ship.curve || ship.length <= 0) return;
    const u = clamp(ship.distanceTravelled / ship.length, 0, 1);
    ship.progress = u;
    ship.curve.getPoint(ship.curve.getUtoTmapping(u), _pos);
    _pos.y += Math.sin(t * ship.bobFreq + ship.bobPhase) * ship.bobAmp;
    ship.group.position.copy(_pos);
    tangentAt(ship, u, _tan);
    const yaw = Math.atan2(_tan.x, _tan.z);
    const pitch = Math.asin(clamp(_tan.y, -1, 1));
    // Bank from the heading change across a fixed arc-length window, which
    // is independent of frame rate (unlike per-frame yaw deltas).
    tangentAt(ship, clamp(u - 0.02, 0, 1), _tanA);
    tangentAt(ship, clamp(u + 0.02, 0, 1), _tanB);
    let dyaw = Math.atan2(_tanB.x, _tanB.z) - Math.atan2(_tanA.x, _tanA.z);
    if (dyaw > Math.PI) dyaw -= Math.PI * 2;
    if (dyaw < -Math.PI) dyaw += Math.PI * 2;
    const targetRoll = clamp(-dyaw * 4, -0.6, 0.6);
    if (dt > 0) {
      ship.roll += (targetRoll - ship.roll) * Math.min(1, dt * 4);
    } else {
      ship.roll = targetRoll;
    }
    ship.group.rotation.set(-pitch * 0.9, yaw, ship.roll);
  }

  function dockShip(ship) {
    const dock = dockById(ship.toDock);
    if (!dock) return;
    ship.status = 'dwelling';
    ship.progress = 1;
    ship.distanceTravelled = ship.length;
    ship.currentDock = dock.id;
    ship.dockedDock = dock;
    ship.dwellTimer = rand(rng, 3, 6);
    ship.dwellDuration = ship.dwellTimer;
    ship.group.position.copy(dock.pos);
    for (const pod of ship.cargoPods) pod.visible = false;
    bus.emit('ship-docked', {
      id: ship.id, shipId: ship.id, ship,
      dock: dock.id, dockId: dock.id, dockPoint: dock,
      from: ship.fromDock, to: ship.toDock,
      fromDock: ship.fromDock, toDock: ship.toDock,
      position: ship.group.position.clone(),
    });
  }

  function departShip(ship) {
    const dest = randomOtherDock(ship.currentDock);
    if (!dest) return;
    setRoute(ship, ship.currentDock, dest);
  }

  function spawnShip(fromDock, toDock) {
    if (ships.length >= 8) return null; // fleet cap: reuse existing ships
    const from = resolveDock(fromDock);
    const to = resolveDock(toDock);
    if (!from || !to || from.id === to.id) return null;
    // Reuse a ship already dwelling at the departure dock.
    for (const ship of ships) {
      if (ship.status === 'dwelling' && ship.currentDock === from.id) {
        setRoute(ship, from.id, to.id);
        return ship;
      }
    }
    const ship = createShip(from.id, to.id);
    poseShip(ship, 0, 0);
    return ship;
  }

  function animate(dt, t) {
    if (!(dt > 0)) return;
    const showPaths = !!state?.showPaths;
    for (let i = 0; i < ships.length; i++) {
      const ship = ships[i];
      ship.pathLine.visible = showPaths;
      const spin = ship.status === 'dwelling' ? 5 : ship.spinSpeed;
      for (let p = 0; p < ship.propellers.length; p++) {
        ship.propellers[p].rotation.z += dt * spin;
      }
      if (ship.status === 'dwelling') {
        ship.dwellTimer -= dt;
        if (ship.dockedDock) {
          ship.group.position.y =
            ship.dockedDock.pos.y + Math.sin(t * 0.8 + ship.bobPhase) * 0.3;
        }
        if (ship.dwellTimer <= 0) departShip(ship);
      } else if (ship.curve) {
        ship.distanceTravelled += ship.speed * dt;
        if (ship.distanceTravelled >= ship.length) {
          dockShip(ship);
        } else {
          poseShip(ship, dt, t);
        }
      }
    }
  }

  for (const dock of dockPoints) buildDockMarker(dock);

  // Initial fleet: 6 ships covering every dock, staggered along their routes.
  const initialFleet = [
    ['east', 'main', 0.18],
    ['main', 'west', 0.42],
    ['west', 'sat', 0.65],
    ['sat', 'east', 0.28],
    ['main', 'sat', 0.55],
    ['east', 'west', 0.8],
  ];
  for (const [from, to, frac] of initialFleet) {
    const ship = createShip(from, to);
    ship.distanceTravelled = ship.length * frac;
    poseShip(ship, 0, 0);
  }
  if (state) state.shipsActive = ships.length;

  return { group, ships, dockPoints, animate, spawnShip };
}

export default buildAirships;
