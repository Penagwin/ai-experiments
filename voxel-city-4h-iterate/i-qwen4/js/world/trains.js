// trains.js — two trains on a closed elevated loop: track viaduct, stations,
// signals, and a station-aware motion state machine with headway control.
// Owns: track meshes, station meshes, signal meshes, both train groups,
// the two headlight SpotLights.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CONFIG } from '../config.js';
import { clamp, lerp, wrap01, makeRng } from '../util.js';

const UP = new THREE.Vector3(0, 1, 0);
const CAR_LEN = 7.0;
const CAR_GAP = 0.8;
const A_DECEL = 3.5;
const A_ACCEL = 2.5;
const MAX_ROLL = THREE.MathUtils.degToRad(6);

export function createTrains(ctx) {
  const { scene, config, trackCurve, trackLength } = ctx;
  const T = config.track;
  const rng = makeRng(config.seed + 77);

  const group = new THREE.Group();
  group.name = 'trains';
  scene.add(group);

  // ---------------------------------------------------------------- scratch
  const _p = new THREE.Vector3(), _p2 = new THREE.Vector3();
  const _t = new THREE.Vector3(), _t2 = new THREE.Vector3();
  const _side = new THREE.Vector3(), _up = new THREE.Vector3();
  const _m = new THREE.Matrix4(), _mBasis = new THREE.Matrix4();
  const _q = new THREE.Quaternion(), _qRoll = new THREE.Quaternion();
  const _zAxis = new THREE.Vector3(0, 0, 1);
  const _col = new THREE.Color();

  function frameAt(u, outP, outT) {
    trackCurve.getPointAt(u, outP);
    trackCurve.getTangentAt(u, outT);
  }

  // Oriented static batch helper: {p, q, s(scale), c(color)} -> InstancedMesh.
  function makeOrientedBatch(items, material, { castShadow = true, receiveShadow = true, name = 'orb' } = {}) {
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), material, items.length);
    mesh.name = name;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      _m.compose(it.p, it.q, it.s);
      mesh.setMatrixAt(i, _m);
      mesh.setColorAt(i, it.c);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    mesh.frustumCulled = false;
    return mesh;
  }

  function basisQuat(tangent, roll, outQ) {
    _side.crossVectors(tangent, UP).normalize();      // world "right of travel"
    _up.crossVectors(_side, tangent).normalize();
    _mBasis.makeBasis(_side, _up, tangent);
    outQ.setFromRotationMatrix(_mBasis);
    if (roll) {
      _qRoll.setFromAxisAngle(_zAxis, roll);
      outQ.multiply(_qRoll);
    }
    return outQ;
  }

  // ============================================================== TRACK ====
  const trackMat = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0.15 });
  const deckItems = [], pillarItems = [];
  const deckSegs = 240;
  const segLen = trackLength / deckSegs;
  for (let i = 0; i < deckSegs; i++) {
    const u = i / deckSegs;
    frameAt(u, _p, _t);
    const q = basisQuat(_t, 0, new THREE.Quaternion());
    // deck slab
    deckItems.push({
      p: _p.clone().addScaledVector(UP, -0.42),
      q: q.clone(),
      s: new THREE.Vector3(3.6, 0.5, segLen * 1.12),
      c: new THREE.Color(0x4a4f58),
    });
    // two rails
    for (const sgn of [-1, 1]) {
      deckItems.push({
        p: _p.clone().addScaledVector(_side, sgn * T.railGauge * 0.5).addScaledVector(UP, -0.08),
        q: q.clone(),
        s: new THREE.Vector3(0.16, 0.22, segLen * 1.12),
        c: new THREE.Color(0x9aa2ad),
      });
    }
    // sleepers
    deckItems.push({
      p: _p.clone().addScaledVector(UP, -0.22),
      q: q.clone(),
      s: new THREE.Vector3(2.6, 0.16, 0.5),
      c: new THREE.Color(0x33373d),
    });
  }
  // support pillars
  const pillarCount = 26;
  for (let i = 0; i < pillarCount; i++) {
    const u = i / pillarCount;
    frameAt(u, _p, _t);
    const h = _p.y - 0.7;
    if (h < 2) continue;
    pillarItems.push({ p: new THREE.Vector3(_p.x, h * 0.5, _p.z), q: new THREE.Quaternion(), s: new THREE.Vector3(1.5, h, 1.5), c: new THREE.Color(0x565c66) });
    pillarItems.push({ p: new THREE.Vector3(_p.x, 0.35, _p.z), q: new THREE.Quaternion(), s: new THREE.Vector3(2.6, 0.7, 2.6), c: new THREE.Color(0x4a505a) });
    pillarItems.push({ p: new THREE.Vector3(_p.x, _p.y - 1.0, _p.z), q: new THREE.Quaternion(), s: new THREE.Vector3(2.4, 0.6, 2.4), c: new THREE.Color(0x4a505a) });
  }
  const trackMatDeck = new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0.25 });
  group.add(makeOrientedBatch(deckItems, trackMatDeck, { name: 'track-deck' }));
  group.add(makeOrientedBatch(pillarItems, trackMat, { name: 'track-pillars' }));

  // ============================================================ SIGNALS ====
  const signalTs = [0.0, 0.17, 0.34, 0.5, 0.67, 0.84];
  const poleItems = [], headItems = [];
  const lampPositions = []; // {p, color index}
  for (const tSig of signalTs) {
    frameAt(wrap01(tSig), _p, _t);
    _side.crossVectors(_t, UP).normalize();
    const base = _p.clone().addScaledVector(_side, 3.1);
    const q = basisQuat(_t, 0, new THREE.Quaternion());
    poleItems.push({ p: new THREE.Vector3(base.x, base.y + 2.1, base.z), q: q.clone(), s: new THREE.Vector3(0.22, 4.6, 0.22), c: new THREE.Color(0x2e3238) });
    headItems.push({ p: new THREE.Vector3(base.x, base.y + 4.5, base.z), q: q.clone(), s: new THREE.Vector3(0.5, 0.9, 0.35), c: new THREE.Color(0x22262b) });
    // red lamp (top), green lamp (bottom) — instance indices recorded
    // lamps protrude from the face toward oncoming trains, else the head box hides them
    const lx = base.x - _t.x * 0.2, lz = base.z - _t.z * 0.2;
    lampPositions.push({ x: lx, y: base.y + 4.72, z: lz, q: q.clone(), red: true });
    lampPositions.push({ x: lx, y: base.y + 4.28, z: lz, q: q.clone(), red: false });
  }
  group.add(makeOrientedBatch(poleItems, trackMat, { name: 'signal-poles', castShadow: false }));
  group.add(makeOrientedBatch(headItems, trackMat, { name: 'signal-heads', castShadow: false }));
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const lampMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.24, 0.24, 0.14), lampMat, lampPositions.length);
  lampMesh.frustumCulled = false;
  for (let i = 0; i < lampPositions.length; i++) {
    const lp = lampPositions[i];
    _m.compose(new THREE.Vector3(lp.x, lp.y, lp.z), lp.q, new THREE.Vector3(1, 1, 1));
    lampMesh.setMatrixAt(i, _m);
    lampMesh.setColorAt(i, _col.setRGB(0.05, 0.05, 0.05));
  }
  lampMesh.instanceMatrix.needsUpdate = true;
  group.add(lampMesh);
  const LAMP_OFF = new THREE.Color(0.05, 0.05, 0.05);
  const LAMP_RED = new THREE.Color(2.2, 0.12, 0.1);
  const LAMP_GREEN = new THREE.Color(0.15, 2.0, 0.5);

  function getSignalDebug() {
    return signalTs.map((tSig, si) => {
      const sSig = tSig * trackLength;
      let red = false;
      for (const tr of trains) {
        const d = wrap01((sSig - tr.s) / trackLength) * trackLength;
        if (d < 34 && d > -4) red = true;
      }
      const lp = lampPositions[si * 2];
      frameAt(wrap01(tSig), _p2, _t2);
      return { x: lp.x, y: lp.y, z: lp.z, red, tx: _t2.x, tz: _t2.z };
    });
  }

  function updateSignals() {
    // red if any train is within 34 units before the signal
    const dirty = [];
    for (let i = 0; i < lampPositions.length; i += 2) {
      const si = i >> 1;
      const tSig = signalTs[si];
      const sSig = tSig * trackLength;
      let red = false;
      for (const tr of trains) {
        const d = wrap01((sSig - tr.s) / trackLength) * trackLength;
        if (d < 34 && d > -4) red = true;
      }
      lampMesh.setColorAt(i, red ? LAMP_RED : LAMP_OFF);
      lampMesh.setColorAt(i + 1, red ? LAMP_OFF : LAMP_GREEN);
      dirty.push(i);
    }
    if (dirty.length) lampMesh.instanceColor.needsUpdate = true;
  }

  // =========================================================== STATIONS ====
  const stationMat = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0.05 });
  const platItems = [], canopyItems = [], trimItems = [];
  const signTextures = [];
  const stationInfos = [];

  for (let si = 0; si < T.stations.length; si++) {
    const st = T.stations[si];
    frameAt(wrap01(st.t), _p, _t);
    _side.crossVectors(_t, UP).normalize();
    const q = basisQuat(_t, 0, new THREE.Quaternion());
    const off = _side.clone().multiplyScalar(st.side * (T.railGauge * 0.5 + 3.7));

    // platform slab
    const platC = _p.clone().add(off);
    platItems.push({ p: new THREE.Vector3(platC.x, platC.y + 0.5, platC.z), q: q.clone(), s: new THREE.Vector3(5.0, 1.1, 26), c: new THREE.Color(0x8d9299) });
    // edge warning strip (emissive trim)
    const edgeOff = off.clone().multiplyScalar(2.2 / (T.railGauge * 0.5 + 3.7));
    const edgeC = _p.clone().add(edgeOff);
    trimItems.push({ p: new THREE.Vector3(edgeC.x, edgeC.y + 1.08, edgeC.z), q: q.clone(), s: new THREE.Vector3(0.5, 0.08, 25), c: new THREE.Color(0xffc466) });
    // canopy roof + posts
    const roofC = _p.clone().add(off.clone().multiplyScalar(1.15));
    canopyItems.push({ p: new THREE.Vector3(roofC.x, roofC.y + 4.7, roofC.z), q: q.clone(), s: new THREE.Vector3(5.6, 0.3, 22), c: new THREE.Color(0x37404d) });
    for (const lz of [-9, -3, 3, 9]) {
      const postP = _p.clone().add(off.clone().multiplyScalar(1.15)).addScaledVector(_t, lz);
      canopyItems.push({ p: new THREE.Vector3(postP.x, postP.y + 2.3, postP.z), q: q.clone(), s: new THREE.Vector3(0.28, 4.8, 0.28), c: new THREE.Color(0x2c333d) });
    }
    // under-canopy light strip
    trimItems.push({ p: new THREE.Vector3(roofC.x, roofC.y + 4.5, roofC.z), q: q.clone(), s: new THREE.Vector3(0.4, 0.1, 20), c: new THREE.Color(0xffe0b0) });
    // sign board facing the track
    const signC = _p.clone().add(off.clone().multiplyScalar(0.55)).addScaledVector(_t, 8);
    const cv = document.createElement('canvas');
    cv.width = 256; cv.height = 64;
    const g2 = cv.getContext('2d');
    g2.fillStyle = '#10141c';
    g2.fillRect(0, 0, 256, 64);
    g2.fillStyle = '#ffd98a';
    g2.font = 'bold 34px monospace';
    g2.textAlign = 'center';
    g2.textBaseline = 'middle';
    g2.fillText(st.name, 128, 34);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    signTextures.push(tex);
    const signMat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.1, 5.6), signMat);
    // box faces +x/-x; rotate so the wide face looks at the track:
    sign.position.set(signC.x, signC.y + 3.4, signC.z);
    sign.quaternion.copy(q);
    group.add(sign);

    // platform lamp posts (two per station)
    for (const lz of [-10, 10]) {
      const lp = _p.clone().add(off.clone().multiplyScalar(1.3)).addScaledVector(_t, lz);
      platItems.push({ p: new THREE.Vector3(lp.x, lp.y + 1.9, lp.z), q: q.clone(), s: new THREE.Vector3(0.16, 3.4, 0.16), c: new THREE.Color(0x2c333d) });
      platItems.push({ p: new THREE.Vector3(lp.x, lp.y + 3.7, lp.z), q: q.clone(), s: new THREE.Vector3(0.5, 0.3, 0.5), c: new THREE.Color(0xffd9a0) });
    }
    stationInfos.push({ t: st.t, s: st.t * trackLength, side: st.side, name: st.name });
  }
  group.add(makeOrientedBatch(platItems, stationMat, { name: 'station-platforms' }));
  group.add(makeOrientedBatch(canopyItems, stationMat, { name: 'station-canopies' }));
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x554433, roughness: 0.6, metalness: 0,
    emissive: 0xffc466, emissiveIntensity: 0.9,
  });
  group.add(makeOrientedBatch(trimItems, trimMat, { name: 'station-trim', castShadow: false }));

  // ============================================================= TRAINS ====
  const bodyMatBase = { roughness: 0.55, metalness: 0.35 };
  const windowMatBase = {
    color: 0x1a222e, roughness: 0.2, metalness: 0.6,
    emissive: 0xffd9a0, emissiveIntensity: 0.05,
  };

  function carGeometries(isHead, isMid, colorA, colorB) {
    const bodies = [];
    const windows = [];
    const box = (w, h, d, x, y, z, color) => {
      const gg = new THREE.BoxGeometry(w, h, d);
      gg.translate(x, y, z);
      const c = new THREE.Color(color);
      const n = gg.attributes.position.count;
      const cols = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b; }
      gg.setAttribute('color', new THREE.BufferAttribute(cols, 3));
      return gg;
    };
    // main body + roof + skirt + bogies (length along +z, front at +z)
    bodies.push(box(2.6, 2.3, CAR_LEN - 0.4, 0, 2.05, 0, colorA));
    bodies.push(box(2.7, 0.28, CAR_LEN - 1.0, 0, 3.32, 0, colorB));
    bodies.push(box(2.4, 0.75, CAR_LEN - 0.9, 0, 0.72, 0, 0x2a2e34));
    bodies.push(box(2.2, 0.5, 1.6, 0, 0.35, CAR_LEN * 0.3, 0x1d2126));
    bodies.push(box(2.2, 0.5, 1.6, 0, 0.35, -CAR_LEN * 0.3, 0x1d2126));
    // dark doorway inset (revealed when the doors slide open)
    for (const sx of [-1, 1]) {
      bodies.push(box(0.08, 1.95, 1.95, sx * 1.33, 1.95, -0.5, 0x14181e));
    }
    if (isHead) {
      // cab nose + windshield frame + headlight housings
      bodies.push(box(2.3, 1.5, 0.7, 0, 1.7, CAR_LEN * 0.5 - 0.2, colorA));
      bodies.push(box(2.0, 0.9, 0.25, 0, 2.6, CAR_LEN * 0.5 - 0.35, 0x11151c));
      for (const sx of [-1, 1]) {
        bodies.push(box(0.42, 0.3, 0.2, sx * 0.8, 1.15, CAR_LEN * 0.5 - 0.05, 0x11151c));
      }
      // roof equipment
      bodies.push(box(1.2, 0.35, 1.8, 0, 3.6, -1.2, 0x3a4048));
    }
    // window strips (slightly proud of the body sides)
    for (const sx of [-1, 1]) {
      for (const wz of [2.2, 0.4, -1.4]) {
        windows.push(box(0.08, 0.85, 1.25, sx * 1.33, 2.35, wz, 0xffffff));
      }
      windows.push(box(0.08, 0.85, 1.25, sx * 1.33, 2.35, -2.9, 0xffffff));
    }
    if (isHead) {
      windows.push(box(1.9, 0.8, 0.08, 0, 2.55, CAR_LEN * 0.5 - 0.42, 0xffffff)); // front glass
      // headlight lenses
      windows.push(box(0.34, 0.22, 0.08, -0.8, 1.15, CAR_LEN * 0.5 + 0.02, 0xfff6d8));
      windows.push(box(0.34, 0.22, 0.08, 0.8, 1.15, CAR_LEN * 0.5 + 0.02, 0xfff6d8));
    } else {
      // tail lights on the last car handled via rear face
      windows.push(box(1.6, 0.2, 0.08, 0, 1.3, -CAR_LEN * 0.5 + 0.02, 0xff5040));
    }
    return {
      body: mergeGeometries(bodies, false),
      windows: mergeGeometries(windows, false),
    };
  }

  const trains = [];
  for (let ti = 0; ti < T.trains.length; ti++) {
    const cfg = T.trains[ti];
    const cars = [];
    const bodyMat = new THREE.MeshStandardMaterial({ ...bodyMatBase, vertexColors: true });
    const windowMat = new THREE.MeshStandardMaterial({ ...windowMatBase });
    const doorMat = new THREE.MeshStandardMaterial({ color: cfg.colorB, roughness: 0.5, metalness: 0.3 });

    for (let ci = 0; ci < cfg.cars; ci++) {
      const isHead = ci === 0;
      const isMid = !isHead && ci === 1;
      const geos = carGeometries(isHead, isMid, cfg.colorA, cfg.colorB);
      const carGroup = new THREE.Group();
      const bodyMesh = new THREE.Mesh(geos.body, bodyMat);
      bodyMesh.castShadow = true;
      bodyMesh.receiveShadow = true;
      const winMesh = new THREE.Mesh(geos.windows, windowMat);
      carGroup.add(bodyMesh, winMesh);

      // animated doors on the platform side (front + middle cars only)
      let doors = null;
      if (isHead || isMid) {
        doors = [];
        const doorGeo = new THREE.BoxGeometry(0.09, 1.85, 0.92);
        for (const dz of [0.15, -1.05]) {
          const dm = new THREE.Mesh(doorGeo, doorMat);
          dm.position.set(0, 1.95, dz);
          dm.castShadow = false;
          carGroup.add(dm);
          doors.push(dm);
        }
      }
      group.add(carGroup);
      cars.push({ g: carGroup, doors, sOffset: ci * (CAR_LEN + CAR_GAP) });
    }

    // headlight spot light (module-owned)
    const spot = new THREE.SpotLight(0xfff2d0, 0, 85, 0.46, 0.55, 1.4);
    spot.castShadow = false;
    group.add(spot);
    group.add(spot.target);

    trains.push({
      id: cfg.id,
      s: wrap01(cfg.startT) * trackLength,
      v: 0,
      state: 'ACCEL',
      dwellT: 0,
      doorOpen: 0,
      nextStation: 0,
      cars,
      windowMat,
      spot,
      colorA: cfg.colorA,
      warnCooldown: 0,
    });
  }

  // pick the next station ahead for each train
  function refreshNextStation(tr) {
    let best = -1, bestD = Infinity;
    for (let i = 0; i < stationInfos.length; i++) {
      const d = wrap01((stationInfos[i].s - tr.s) / trackLength) * trackLength;
      if (d < 1.5) continue; // standing at (or wrapped past) this stop point
      if (d < bestD) { bestD = d; best = i; }
    }
    if (best < 0) { best = 0; bestD = stationInfos[0].s; }
    tr.nextStation = best;
    tr.nextStationDist = bestD;
  }
  for (const tr of trains) refreshNextStation(tr);

  // ---------------------------------------------------------- per-frame ----
  const _headP = new THREE.Vector3();
  const _headT = new THREE.Vector3();
  const _spotPos = new THREE.Vector3();

  function stepTrain(tr, dt) {
    const leader = trains[0] === tr ? trains[1] : trains[0];
    const gap = wrap01((leader.s - tr.s) / trackLength) * trackLength;
    // headway speed limit
    let vLimit = T.cruiseSpeed;
    if (gap < 120) {
      vLimit = Math.min(vLimit, Math.max(0, leader.v * 0.9 + (gap - T.minGap) * 0.15));
    }
    if (gap < T.minGap * 0.6) {
      if (tr.warnCooldown <= 0) {
        console.warn(`[trains] headway violation: gap ${gap.toFixed(1)} < ${(T.minGap * 0.6).toFixed(1)}`);
        tr.warnCooldown = 6;
      }
    }
    tr.warnCooldown -= dt;

    const st = stationInfos[tr.nextStation];
    const ds = tr.nextStationDist; // distance to stop point
    const decelDist = (tr.v * tr.v) / (2 * A_DECEL) + 0.5;

    switch (tr.state) {
      case 'CRUISE': {
        tr.v = Math.min(T.cruiseSpeed, vLimit);
        if (ds <= decelDist) { tr.state = 'DECEL'; }
        break;
      }
      case 'DECEL': {
        // Live distance to the frozen approach target (the per-frame refresh
        // is suspended in DECEL, so tr.nextStationDist would go stale).
        const dsLive = wrap01((st.s - tr.s) / trackLength) * trackLength;
        const vTarget = Math.sqrt(Math.max(0, 2 * A_DECEL * Math.max(0, dsLive - 0.05)));
        // vTarget can exceed current v when DECEL is entered early (e.g.
        // right after leaving a station); ramp up toward it instead of stalling.
        tr.v = Math.min(vTarget, vLimit, tr.v + A_ACCEL * dt);
        // Arrive. The projected-step term catches the frame where the remaining
        // distance is smaller than one coarse integration step (software GL);
        // dsLive > trackLength - 1 is a wrap-around safety net.
        if (dsLive < 0.35 || dsLive > trackLength - 1.0 || dsLive <= tr.v * dt + 0.02) {
          tr.v = 0;
          tr.s = st.s;
          tr.state = 'DWELL';
          tr.dwellT = 0;
        }
        break;
      }
      case 'DWELL': {
        tr.v = 0;
        tr.dwellT += dt;
        if (tr.dwellT >= T.dwellTime) {
          tr.state = 'ACCEL';
          refreshNextStation(tr);
        }
        break;
      }
      case 'ACCEL': {
        tr.v = Math.min(T.cruiseSpeed, vLimit, tr.v + A_ACCEL * dt);
        refreshNextStation(tr);
        const dd = (tr.v * tr.v) / (2 * A_DECEL) + 0.5;
        if (tr.nextStationDist <= dd) {
          tr.state = 'DECEL'; // stop point inside braking distance: brake now
        } else if (tr.v >= Math.min(T.cruiseSpeed, vLimit) - 0.01) {
          tr.state = 'CRUISE';
        }
        break;
      }
    }
    tr.s = (tr.s + tr.v * dt) % trackLength;
    // Retarget only while free-running; DECEL keeps its frozen approach
    // target so the arrival snap below can fire.
    if (tr.state === 'CRUISE' || tr.state === 'ACCEL') refreshNextStation(tr);

    // doors: open during the middle of the dwell
    const targetOpen = (tr.state === 'DWELL' && tr.dwellT > 0.4 && tr.dwellT < T.dwellTime - 0.5) ? 1 : 0;
    tr.doorOpen = lerp(tr.doorOpen, targetOpen, clamp(dt * 5, 0, 1));
  }

  function placeTrain(tr, elapsed, nightFactor) {
    const nCars = tr.cars.length;
    for (let ci = 0; ci < nCars; ci++) {
      const car = tr.cars[ci];
      const sCar = tr.s - car.sOffset - CAR_LEN * 0.5;
      const u = wrap01(sCar / trackLength);
      frameAt(u, _p, _t);
      // banking from curvature (finite difference of tangent)
      const u2 = wrap01(u + 0.004);
      trackCurve.getTangentAt(u2, _t2);
      const crossY = _t.x * _t2.z - _t.z * _t2.x; // signed turn around Y
      const roll = clamp(crossY * tr.v * tr.v * 0.055, -MAX_ROLL, MAX_ROLL);
      basisQuat(_t, roll, _q);
      car.g.position.copy(_p);
      car.g.quaternion.copy(_q);
      // doors slide apart along z (the wall direction); the platform side
      // in car-local coords is -side.
      if (car.doors) {
        const st = stationInfos[tr.nextStation];
        const localSide = st ? -st.side : 1;
        const slide = tr.doorOpen * 0.62;
        car.doors[0].position.set(localSide * 1.37, 1.95, -0.5 - (0.46 + slide));
        car.doors[1].position.set(localSide * 1.37, 1.95, -0.5 + (0.46 + slide));
      }
    }
    // headlight
    const head = tr.cars[0];
    _headP.copy(head.g.position);
    _headT.set(0, 0, 1).applyQuaternion(head.g.quaternion);
    tr.spot.position.copy(_headP).addScaledVector(_headT, CAR_LEN * 0.5).addScaledVector(UP, 1.4);
    tr.spot.target.position.copy(tr.spot.position).addScaledVector(_headT, 30).setY(tr.spot.position.y - 6);
    tr.spot.intensity = lerp(0, 90, nightFactor);
    // window glow
    tr.windowMat.emissiveIntensity = lerp(0.06, 1.7, nightFactor);
  }

  function update(dt, elapsed, env) {
    const nightFactor = env ? env.nightFactor : 0;
    for (const tr of trains) stepTrain(tr, dt);
    for (const tr of trains) placeTrain(tr, elapsed, nightFactor);
    updateSignals();
  }

  // ------------------------------------------------------------- QA API ----
  const _statePos = new THREE.Vector3(), _stateTan = new THREE.Vector3();
  function getCars() {
    return trains[0].cars.map((c) => c.g.position.toArray());
  }

  function getTrainState() {
    const tr = trains[0];
    const u = wrap01(tr.s / trackLength);
    frameAt(u, _statePos, _stateTan);
    _statePos.addScaledVector(UP, 2.2);
    return { position: _statePos, tangent: _stateTan, speed: tr.v };
  }

  function getHeadway() {
    return {
      gap: wrap01((trains[1].s - trains[0].s) / trackLength) * trackLength,
      speeds: [trains[0].v, trains[1].v],
      states: [trains[0].state, trains[1].state],
      s: [trains[0].s, trains[1].s],
      trackLength,
    };
  }

  function dispose() {
    scene.remove(group);
    group.traverse((o) => {
      if (o.isMesh || o.isInstancedMesh) {
        o.geometry.dispose();
        if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
        else o.material.dispose();
      }
    });
    for (const tex of signTextures) tex.dispose();
  }

  return { update, dispose, getCars, getTrainState, getHeadway, getSignalDebug };
}