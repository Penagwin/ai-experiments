// Living-city dynamics: traffic, pedestrians, aircraft, cable car, ferris,
// windmills, crane, trees, waterfalls, fountain, fireworks, searchlights.
// All city references are guarded: createLife({}) / createLife() must not crash.
import * as THREE from 'three';
import { makeRng, clamp, lerp, angleDelta, lerpAngle, smoothstep, box, stdMat, getGlowTexture, canvasTexture } from './util.js';

// --- helpers ---------------------------------------------------------------

function safeGlowTexture() {
  try { return getGlowTexture(); } catch { return null; }
}

// Cylinder between two points (balloon ropes, hangers).
function tubeBetween(a, b, r, mat, seg = 5) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = Math.max(0.001, dir.length());
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.position.copy(a).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  m.castShadow = false;
  return m;
}

// Square-ring param. Our "+1" loop (call it CW from above):
//   (-h,-h)->(h,-h)->(h,h)->(-h,h)->back   (x,z), perimeter 8h.
// dir=-1 traverses the same ring in reverse. Returns {x,z,dx,dz} (dx,dz = travel dir).
function rectPoint(half, s, dir = 1) {
  const P = 8 * half;
  let u = ((s % P) + P) % P;
  if (dir < 0) u = (P - u) % P;
  const side = Math.floor(u / (2 * half)) % 4;
  const f = u - side * 2 * half; // along this side, 0..2h
  let x, z, dx, dz;
  if (side === 0)      { x = -half + f; z = -half;     dx = 1;  dz = 0; }
  else if (side === 1) { x = half;      z = -half + f; dx = 0;  dz = 1; }
  else if (side === 2) { x = half - f;  z = half;      dx = -1; dz = 0; }
  else                 { x = -half;     z = half - f;  dx = 0;  dz = -1; }
  if (dir < 0) { dx = -dx; dz = -dz; }
  return { x, z, dx, dz };
}

// Triangle-wave ping-pong along [-L/2, L/2]; returns [pos, forwardSign].
function pingpong(dist, L) {
  const m = ((dist % (2 * L)) + 2 * L) % (2 * L);
  if (m < L) return [-L / 2 + m, 1];
  return [L / 2 - (m - L), -1];
}

// Ping-pong within an explicit [lo,hi] segment (avenue walkers stay off the
// podium: segments are [11,30] / [-30,-11] along their travel axis).
function segmentPingpong(dist, lo, hi) {
  const [offset, fwd] = pingpong(dist, hi - lo);
  return [(lo + hi) / 2 + offset, fwd];
}
// Near a segment end (within 2 units) turn smoothly toward the reversed heading.
function blendedPingpongYaw(baseYaw, pos, lo, hi) {
  const distToEnd = Math.max(0, Math.min(pos - lo, hi - pos));
  const blend = 1 - smoothstep(0, 2, distToEnd);
  return blend > 0 ? lerpAngle(baseYaw, baseYaw + Math.PI, blend) : baseYaw;
}
// Facing yaw from a chord around s on a rect loop: smooths the corners.
function rectChordYaw(half, s, dir = 1) {
  const ahead = rectPoint(half, s + 2, dir);
  const behind = rectPoint(half, s - 2, dir);
  return Math.atan2(ahead.x - behind.x, ahead.z - behind.z);
}

const tmpColor = new THREE.Color();

// --- main ------------------------------------------------------------------

export function createLife(city) {
  city = city || {};
  const group = new THREE.Group();
  group.name = 'life';

  // Shared car-light materials (returned in mats).
  const glowTex = safeGlowTexture();
  const mats = {
    headlight: new THREE.MeshBasicMaterial({ color: 0xfff6d8 }),
    taillight: new THREE.MeshBasicMaterial({ color: 0xff2a22 }),
    carGlowF: new THREE.SpriteMaterial({
      map: glowTex, color: 0xfff6d8, transparent: true, opacity: 0.4,
      blending: THREE.AdditiveBlending, depthWrite: false,
    }),
    carGlowR: new THREE.SpriteMaterial({
      map: glowTex, color: 0xff352a, transparent: true, opacity: 0.3,
      blending: THREE.AdditiveBlending, depthWrite: false,
    }),
  };
  const headDim = new THREE.Color(0x8a8570), headBright = new THREE.Color(0xfff6d8);
  const tailDim = new THREE.Color(0x5a0f0c), tailBright = new THREE.Color(0xff2a22);

  // ============================ 1. CARS (18) ============================
  // Ring bands width 6 centred at half 30.5 / 19.5. Outer ring: lane centre
  // 30.5+1.4=31.9 travelling CW (+1 loop above). Inner ring: lane centre
  // 19.5-1.4=18.1 travelling CCW (-1). Different loops/lanes: no head-on.
  const carPalette = [
    0xf2c117, 0xf2c117, 0xd94f3d, 0x3d7bd9, 0xe8e8e8, 0x7ac74f,
    0x9b59c0, 0xff8c42, 0x2ec4b6, 0xd9d9d9, 0x44586e, 0xb9c4cc,
    0xc0392b, 0x2471a3, 0xf0f0e8, 0x86a860, 0xd98cb3, 0x5d6d7e,
  ];
  const carBodyGeo = new THREE.BoxGeometry(1.7, 0.55, 3.6);
  const carCabinGeo = new THREE.BoxGeometry(1.5, 0.55, 1.7);
  const carRoofGeo = new THREE.BoxGeometry(1.5, 0.09, 1.8);
  const carAxleGeo = new THREE.CylinderGeometry(0.34, 0.34, 1.7, 10);
  const carLightFGeo = new THREE.BoxGeometry(1.4, 0.18, 0.08);
  const carLightRGeo = new THREE.BoxGeometry(1.4, 0.18, 0.08);
  const glassMat = stdMat(0x20262e, { rough: 0.2, metal: 0.3 });
  const tyreMat = stdMat(0x1c1e20, { rough: 0.9 });

  function buildCar(color) {
    const g = new THREE.Group();
    g.rotation.order = 'YXZ';
    const bodyMat = stdMat(color, { rough: 0.45, metal: 0.25 });
    const body = new THREE.Mesh(carBodyGeo, bodyMat);
    body.position.set(0, 0.62, 0); body.castShadow = true; body.receiveShadow = true;
    const cabin = new THREE.Mesh(carCabinGeo, glassMat);
    cabin.position.set(0, 1.16, -0.2); cabin.castShadow = true;
    const roof = new THREE.Mesh(carRoofGeo, bodyMat);
    roof.position.set(0, 1.47, -0.2); roof.castShadow = true;
    const axleF = new THREE.Mesh(carAxleGeo, tyreMat);
    axleF.rotation.z = Math.PI / 2; axleF.position.set(0, 0.34, 1.15);
    const axleR = new THREE.Mesh(carAxleGeo, tyreMat);
    axleR.rotation.z = Math.PI / 2; axleR.position.set(0, 0.34, -1.15);
    const hl = new THREE.Mesh(carLightFGeo, mats.headlight);
    hl.position.set(0, 0.66, 1.81);
    const tl = new THREE.Mesh(carLightRGeo, mats.taillight);
    tl.position.set(0, 0.66, -1.81);
    // 7 meshes above; glow sprites are shared-material Sprites (not Meshes).
    const glowF = new THREE.Sprite(mats.carGlowF);
    glowF.scale.set(1.3, 1.3, 1); glowF.position.set(0, 0.66, 1.98);
    const glowR = new THREE.Sprite(mats.carGlowR);
    glowR.scale.set(1.0, 1.0, 1); glowR.position.set(0, 0.66, -1.98);
    g.add(body, cabin, roof, axleF, axleR, hl, tl, glowF, glowR);
    return g;
  }

  const carRings = [
    { half: 30.5 + 1.4, dir: 1, baseMin: 7, baseMax: 10.5, cars: [] },   // outer, CW
    { half: 19.5 - 1.4, dir: -1, baseMin: 5.5, baseMax: 8, cars: [] },   // inner, CCW
  ];
  const carCounts = [10, 8];
  carRings.forEach((ring, ri) => {
    const P = 8 * ring.half;
    const n = carCounts[ri];
    for (let i = 0; i < n; i++) {
      const mesh = buildCar(carPalette[(ri === 0 ? i : 10 + i) % carPalette.length]);
      group.add(mesh);
      ring.cars.push({
        mesh,
        s: (i / n) * P + (ri ? 2.1 : 0.7),
        v: 0, prevV: 0, pitch: 0,
        base: ring.baseMin + ((i * 37) % 10) / 10 * (ring.baseMax - ring.baseMin),
      });
    }
  });

  function updateRing(ring, dt) {
    const P = 8 * ring.half;
    const sorted = [...ring.cars].sort((a, b) => a.s - b.s);
    for (let k = 0; k < sorted.length; k++) {
      const car = sorted[k];
      const leader = sorted[(k + 1) % sorted.length];
      const gap = ((leader.s - car.s) % P + P) % P;
      let desired = car.base;
      if (gap < 8) desired = Math.min(desired, leader.v * 0.95 + (gap - 4) * 0.4);
      if (gap < 4.3) desired = 0;
      desired = Math.max(0, desired);
      car.prevV = car.v;
      const dv = clamp(desired - car.v, -3 * dt, 3 * dt); // accel 3/s
      car.v = Math.max(0, car.v + dv);
      car.s = ((car.s + car.v * dt) % P + P) % P;
      // Tiny nose-up pitch under acceleration.
      const accel = dt > 0 ? (car.v - car.prevV) / dt : 0;
      car.pitch = lerp(car.pitch, clamp(-accel * 0.018, -0.05, 0.05), clamp(dt * 6, 0, 1));
      const rp = rectPoint(ring.half, car.s, ring.dir);
      car.mesh.position.set(rp.x, 0.08, rp.z);
      car.mesh.rotation.y = rectChordYaw(ring.half, car.s, ring.dir);
      car.mesh.rotation.x = car.pitch;
    }
  }

  // ========================= 2. PEDESTRIANS (64 + 6 standers) =========================
  const pedRng = makeRng(555);
  const walkers = [];
  function addWalker(kind, extra) {
    walkers.push(Object.assign({
      kind, speed: 1.1 + pedRng() * 0.6, dist0: pedRng() * 200,
      lateral: (pedRng() - 0.5) * 0.6, angle0: pedRng() * Math.PI * 2,
      dirSign: pedRng() < 0.5 ? -1 : 1, baseY: 0,
    }, extra));
  }
  // baseY per path: avenue 0.14, ring sidewalk rect 0.20, station platform 16.9.
  // (The former radius-9 plaza circle walkers now walk the sidewalk rect at half 34.4.)
  for (let i = 0; i < 10; i++) addWalker('sidewalk', { half: 34.4 + (pedRng() - 0.5) * 0.8, baseY: 0.20 });
  for (let i = 0; i < 14; i++) addWalker('sidewalk', { half: 34.4 + (pedRng() - 0.5) * 0.8, baseY: 0.20 });
  for (let i = 0; i < 16; i++) addWalker('avenueX', {
    sideX: (i % 2 ? 3.1 : -3.1), baseY: 0.14,
    segLo: i % 2 ? 11 : -30, segHi: i % 2 ? 30 : -11, // z segment, off the podium by walker parity
  });
  for (let i = 0; i < 16; i++) addWalker('avenueZ', {
    sideZ: (i % 2 ? 3.1 : -3.1), baseY: 0.14,
    segLo: i % 2 ? 11 : -30, segHi: i % 2 ? 30 : -11, // x segment, off the podium by walker parity
  });
  for (let i = 0; i < 8; i++) addWalker('station', { baseY: 16.9 });

  // Standers around the fountain, facing its centre (added to the same instancing).
  const fpRaw = city.fountainPos;
  const fountainPos = new THREE.Vector3(
    fpRaw && Number.isFinite(fpRaw.x) ? fpRaw.x : (Array.isArray(fpRaw) ? fpRaw[0] || 0 : 0),
    fpRaw && Number.isFinite(fpRaw.y) ? fpRaw.y : (Array.isArray(fpRaw) ? fpRaw[1] ?? 1 : 1),
    fpRaw && Number.isFinite(fpRaw.z) ? fpRaw.z : (Array.isArray(fpRaw) ? fpRaw[2] || 0 : 0),
  );
  const standerGroundY = Math.max(0, fountainPos.y - 0.9);
  const standers = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.4;
    standers.push({
      x: fountainPos.x + Math.cos(a) * 3.4, z: fountainPos.z + Math.sin(a) * 3.4,
      y: standerGroundY, baseY: 0.14, yaw: Math.atan2(-Math.cos(a), -Math.sin(a)),
    });
  }

  const PED_COUNT = walkers.length + standers.length; // 70 instances per part (legs x2)
  const legsMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.5, 0.22), stdMat(0xffffff, { rough: 0.9 }), PED_COUNT * 2);
  const torsoMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.44, 0.62, 0.26), stdMat(0xffffff, { rough: 0.85 }), PED_COUNT);
  const headMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 0.32, 0.3), stdMat(0xffffff, { rough: 0.7 }), PED_COUNT);
  for (const m of [legsMesh, torsoMesh, headMesh]) {
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.castShadow = true; m.frustumCulled = false;
    group.add(m);
  }
  const torsoPalette = [0xd94f3d, 0x3d7bd9, 0x7ac74f, 0xf2c117, 0xeeeeee, 0x9b59c0, 0xff8c42, 0x2ec4b6, 0xe26d5c, 0x5d8aa8];
  const legPalette = [0x2b2f36, 0x3a2f28, 0x243447, 0x4a4a4a, 0x2e3b2e];
  const skinPalette = [0xf1c27d, 0xe0ac69, 0x8d5524, 0xffdbac, 0xc68642];
  const pedColors = [];
  for (let i = 0; i < PED_COUNT; i++) {
    const c = {
      torso: new THREE.Color(torsoPalette[i % torsoPalette.length]),
      legs: new THREE.Color(legPalette[(i * 2 + 1) % legPalette.length]),
      skin: new THREE.Color(skinPalette[(i * 3 + 1) % skinPalette.length]),
    };
    pedColors.push(c);
    legsMesh.setColorAt(i * 2, c.legs); legsMesh.setColorAt(i * 2 + 1, c.legs);
    torsoMesh.setColorAt(i, c.torso); headMesh.setColorAt(i, c.skin);
  }
  for (const m of [legsMesh, torsoMesh, headMesh]) if (m.instanceColor) m.instanceColor.needsUpdate = true;

  const dummy = new THREE.Object3D();
  dummy.rotation.order = 'YXZ';
  const hipPos = new THREE.Vector3(), legOff = new THREE.Vector3();

  function setPedInstances(idx, x, y, z, yaw, gaitPh, moving) {
    const bob = moving ? Math.abs(Math.sin(gaitPh)) * 0.06 : 0;
    // Legs: matrix = T(hip)*R*T(0,-0.25,0) with hip at y+0.5 (+bob absorbed in hip height below).
    for (let leg = 0; leg < 2; leg++) {
      const swing = moving ? Math.sin(gaitPh + leg * Math.PI) * 0.55 : 0;
      const sideOff = leg === 0 ? -0.11 : 0.11;
      dummy.rotation.set(swing, yaw, 0);
      dummy.position.set(x + Math.cos(yaw) * sideOff, y + 0.5 + bob * 0.5, z - Math.sin(yaw) * sideOff);
      dummy.updateMatrix();
      // Shift the leg centre down along its swung axis by half its length.
      legOff.set(0, -0.25, 0).applyEuler(dummy.rotation);
      dummy.position.add(legOff);
      dummy.updateMatrix();
      legsMesh.setMatrixAt(idx * 2 + leg, dummy.matrix);
    }
    // Torso: base at hip (y+0.5), centre y+0.81, slight rotZ sway.
    dummy.rotation.set(0, yaw, moving ? Math.sin(gaitPh) * 0.04 : 0);
    dummy.position.set(x, y + 0.81 + bob, z);
    dummy.updateMatrix();
    torsoMesh.setMatrixAt(idx, dummy.matrix);
    // Head.
    dummy.rotation.set(0, yaw, 0);
    dummy.position.set(x, y + 1.32 + bob, z);
    dummy.updateMatrix();
    headMesh.setMatrixAt(idx, dummy.matrix);
  }

  function walkerPose(w, t) {
    const dist = w.dist0 + t * w.speed;
    if (w.kind === 'sidewalk') {
      const half = w.half + w.lateral * 0.5;
      const rp = rectPoint(half, dist, 1);
      return { x: rp.x, y: w.baseY, z: rp.z, yaw: rectChordYaw(half, dist, 1), dist };
    }
    if (w.kind === 'avenueX') { // x=±3.1, ping-pong along z within its off-podium segment
      const [z, fwd] = segmentPingpong(dist, w.segLo, w.segHi);
      const yaw = fwd > 0 ? 0 : Math.PI;
      return { x: w.sideX + w.lateral, y: w.baseY, z, yaw: blendedPingpongYaw(yaw, z, w.segLo, w.segHi), dist };
    }
    if (w.kind === 'avenueZ') { // z=±3.1, ping-pong along x within its off-podium segment
      const [x, fwd] = segmentPingpong(dist, w.segLo, w.segHi);
      const yaw = fwd > 0 ? Math.PI / 2 : -Math.PI / 2;
      return { x, y: w.baseY, z: w.sideZ + w.lateral, yaw: blendedPingpongYaw(yaw, x, w.segLo, w.segHi), dist };
    }
    // station platform: x [-14,14], z=37, y=16.9
    const [x, fwd] = segmentPingpong(dist, -14, 14);
    const yaw = fwd > 0 ? Math.PI / 2 : -Math.PI / 2;
    return { x, y: w.baseY, z: 37 + w.lateral * 0.4, yaw: blendedPingpongYaw(yaw, x, -14, 14), dist };
  }

  // ============================ 3. BALLOONS (5) ============================
  // All orbit centres/baskets stay y>37 (>30 over main island, clear of train loop y16-21).
  const balloonDefs = [
    { c: [75, 46, -45], r: 26, av: 0.030 }, { c: [-85, 52, 35], r: 30, av: -0.022 },
    { c: [0, 50, 100], r: 34, av: 0.018 }, { c: [-35, 42, -110], r: 28, av: -0.026 },
    { c: [115, 58, 15], r: 24, av: 0.034 },
  ];
  const balloonPalettes = [
    [0xd94f3d, 0xf2c117], [0x3d7bd9, 0xf5f5f5], [0x7ac74f, 0xf2c117],
    [0x9b59c0, 0xf5f5f5], [0xff8c42, 0x2ec4b6],
  ];
  const envGeo = new THREE.SphereGeometry(2.6, 10, 8);
  const taperGeo = new THREE.CylinderGeometry(0.7, 1.4, 1.2, 10);
  const basketGeo = new THREE.BoxGeometry(1.1, 0.9, 1.1);
  const flameGeo = new THREE.ConeGeometry(0.28, 0.7, 8);
  const ropeMat = stdMat(0x5a4632, { rough: 0.9 });
  const basketMat = stdMat(0x8a6642, { rough: 0.95 });

  function balloonTexture(c1, c2) {
    try {
      const col = (n) => '#' + n.toString(16).padStart(6, '0');
      return canvasTexture(128, 128, (g) => {
        g.fillStyle = col(c1); g.fillRect(0, 0, 128, 128);
        g.fillStyle = col(c2);
        g.fillRect(0, 18, 128, 22); g.fillRect(0, 64, 128, 22); g.fillRect(0, 110, 128, 18);
      });
    } catch { return null; }
  }

  const balloons = balloonDefs.map((def, i) => {
    const [c1, c2] = balloonPalettes[i];
    const tex = balloonTexture(c1, c2);
    const envMat = new THREE.MeshStandardMaterial({
      map: tex, color: tex ? 0xffffff : c1, roughness: 0.8, flatShading: true,
      emissive: c1, emissiveIntensity: 0.12,
    });
    const g = new THREE.Group();
    const sway = new THREE.Group();
    g.add(sway);
    const env = new THREE.Mesh(envGeo, envMat);
    env.scale.set(1, 1.15, 1); env.castShadow = true;
    const taper = new THREE.Mesh(taperGeo, stdMat(c2, { rough: 0.8 }));
    taper.position.y = -3.3; taper.castShadow = true;
    const basket = new THREE.Mesh(basketGeo, basketMat);
    basket.position.y = -4.6; basket.castShadow = true;
    sway.add(env, taper, basket);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      sway.add(tubeBetween(
        new THREE.Vector3(sx * 0.45, -4.2, sz * 0.45),
        new THREE.Vector3(sx * 0.95, -2.9, sz * 0.95), 0.035, ropeMat));
    }
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xff9a3c, transparent: true, opacity: 0.9 });
    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.position.y = -3.95;
    sway.add(flame);
    const glowMat = new THREE.SpriteMaterial({
      map: glowTex, color: 0xff8c3a, transparent: true, opacity: 0.5,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const glow = new THREE.Sprite(glowMat);
    glow.scale.set(1.8, 1.8, 1); glow.position.y = -3.95;
    sway.add(glow);
    group.add(g);
    return {
      g, sway, flame, glowMat, def, phase: i * 1.7,
      a0: (i / balloonDefs.length) * Math.PI * 2 + i * 0.6,
    };
  });

  // ============================ 4. BLIMP ============================
  // Built along local +X (scale 9,2.6,2.6 per brief); inner yaw -90deg maps +X to +Z
  // so the outer group faces travel direction with yaw=atan2(dx,dz).
  // Orbit r=138,y=72; balloons y<=60.5 and r<140 => vertical gap kept clear.
  const blimp = new THREE.Group();
  blimp.rotation.order = 'YXZ';
  {
    const inner = new THREE.Group();
    inner.rotation.y = -Math.PI / 2;
    blimp.add(inner);
    const bodyMat = stdMat(0xf2f2f2, { rough: 0.5, metal: 0.1 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), bodyMat);
    body.scale.set(9, 2.6, 2.6); body.castShadow = true;
    inner.add(body);
    // Red mid band: short open cylinder, axis X.
    const band = new THREE.Mesh(new THREE.CylinderGeometry(2.62, 2.62, 1.2, 24, 1, true),
      stdMat(0xc0392b, { rough: 0.55 }));
    band.rotation.z = Math.PI / 2;
    inner.add(band);
    // 4 tail fins, X config.
    const finMat = stdMat(0xc0392b, { rough: 0.6 });
    for (let i = 0; i < 4; i++) {
      const ang = i * Math.PI / 2 + Math.PI / 4;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.4, 0.14), finMat);
      fin.position.set(-8.2, Math.cos(ang) * 1.9, Math.sin(ang) * 1.9);
      fin.rotation.x = -ang;
      fin.castShadow = true;
      inner.add(fin);
    }
    // Side windows: thin dark boxes along both flanks.
    const winMat = stdMat(0x20262e, { rough: 0.25, metal: 0.3 });
    for (const sz of [-1, 1]) for (let i = 0; i < 4; i++) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 0.08), winMat);
      w.position.set(-0.5 + i * 1.7, 0.45, sz * 2.5);
      inner.add(w);
    }
    // Gondola under the front (+X end).
    const gond = box(3.6, 0.95, 1.5, 0x34495e, { x: 4.2, y: -2.9, rough: 0.5 });
    inner.add(gond);
    // Tail prop: 2-blade spinner about X at the tail.
    var blimpProp = new THREE.Group();
    blimpProp.position.set(-9.2, 0, 0);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.6, 0.42), stdMat(0x222222, { rough: 0.5 }));
    blimpProp.add(blade);
    inner.add(blimpProp);
  }
  group.add(blimp);

  // ============================ 5. DRONES (8) ============================
  const droneRng = makeRng(99);
  const droneBodyGeo = new THREE.BoxGeometry(0.9, 0.25, 0.9);
  const droneArmGeo = new THREE.BoxGeometry(1.8, 0.08, 0.14);
  const droneRotorGeo = new THREE.BoxGeometry(2.0, 0.05, 0.55);
  const droneHangGeo = new THREE.BoxGeometry(0.06, 0.7, 0.06);
  const dronePkgGeo = new THREE.BoxGeometry(0.55, 0.55, 0.55);
  const rotorMat = new THREE.MeshStandardMaterial({
    color: 0x222428, transparent: true, opacity: 0.5, roughness: 0.4, depthWrite: false,
  });
  const drones = [];
  for (let i = 0; i < 8; i++) {
    // 5-6 waypoints, y 34-42, |x|,|z|<=32, radial dist from origin >15 (rejection sampled).
    const pts = [];
    const want = 5 + (i % 2);
    let guard = 0;
    while (pts.length < want && guard++ < 500) {
      const x = (droneRng() * 2 - 1) * 32, z = (droneRng() * 2 - 1) * 32;
      if (Math.hypot(x, z) <= 15) continue; // keep >15 from tower axis (r13/y55 rule)
      pts.push(new THREE.Vector3(x, 34 + droneRng() * 8, z));
    }
    while (pts.length < 3) pts.push(new THREE.Vector3(20, 38, 20));
    const curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5);
    const len = Math.max(1, curve.getLength());

    const g = new THREE.Group();
    g.rotation.order = 'YXZ';
    const body = new THREE.Mesh(droneBodyGeo, stdMat(i % 2 ? 0xe67e22 : 0xf0f0f0, { rough: 0.5 }));
    body.castShadow = true;
    g.add(body);
    for (const ry of [Math.PI / 4, -Math.PI / 4]) {
      const arm = new THREE.Mesh(droneArmGeo, stdMat(0x333333, { rough: 0.6 }));
      arm.rotation.y = ry; arm.position.y = 0.1;
      g.add(arm);
    }
    const rotorF = new THREE.Mesh(droneRotorGeo, rotorMat); rotorF.position.set(0, 0.28, 0.55);
    const rotorB = new THREE.Mesh(droneRotorGeo, rotorMat); rotorB.position.set(0, 0.28, -0.55);
    g.add(rotorF, rotorB);
    const pkgSway = new THREE.Group();
    const hang = new THREE.Mesh(droneHangGeo, stdMat(0x555555, { rough: 0.7 }));
    hang.position.y = -0.45;
    const pkg = new THREE.Mesh(dronePkgGeo, stdMat(i % 2 ? 0xf0f0f0 : 0xe67e22, { rough: 0.8 }));
    pkg.position.y = -1.05; pkg.castShadow = true;
    pkgSway.add(hang, pkg);
    g.add(pkgSway);
    const ledMat = new THREE.SpriteMaterial({
      map: glowTex, color: 0x3dff6e, transparent: true, opacity: 0.5,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const led = new THREE.Sprite(ledMat);
    led.scale.set(0.9, 0.9, 1); led.position.set(0, 0.25, 0.55);
    g.add(led);
    group.add(g);
    drones.push({
      curve, len, g, rotorF, rotorB, pkgSway, ledMat,
      spd: 5 + (i % 4) * 0.9, off: (i / 8), prevYaw: 0, roll: 0, idx: i,
    });
  }

  // ============================ 6. BIRDS (10, 2 flocks) ============================
  const birdBodyGeo = new THREE.BoxGeometry(0.18, 0.16, 0.6);
  const birdWingGeo = new THREE.BoxGeometry(0.95, 0.04, 0.3);
  const birdMats = [stdMat(0xf5f5f5, { rough: 0.9 }), stdMat(0xb9c0c7, { rough: 0.9 })];
  const flocks = [
    { c: new THREE.Vector3(45, 40, -25), r: 34, av: 0.07, a0: 0.6 },
    { c: new THREE.Vector3(-60, 46, 50), r: 30, av: -0.06, a0: 3.4 },
  ];
  for (const fl of flocks) {
    fl.g = new THREE.Group();
    fl.g.rotation.order = 'YXZ';
    group.add(fl.g);
    fl.birds = [];
    for (let i = 0; i < 5; i++) {
      const bird = new THREE.Group();
      const body = new THREE.Mesh(birdBodyGeo, birdMats[i % 2]);
      body.castShadow = false;
      bird.add(body);
      const wingL = new THREE.Group(); wingL.position.set(-0.08, 0.08, 0);
      const wl = new THREE.Mesh(birdWingGeo, birdMats[i % 2]); wl.position.x = -0.5;
      wingL.add(wl);
      const wingR = new THREE.Group(); wingR.position.set(0.08, 0.08, 0);
      const wr = new THREE.Mesh(birdWingGeo, birdMats[i % 2]); wr.position.x = 0.5;
      wingR.add(wr);
      bird.add(wingL, wingR);
      // V formation offsets (behind leader is -Z, facing +Z).
      const rank = Math.ceil(i / 2), side = i === 0 ? 0 : (i % 2 ? 1 : -1);
      bird.position.set(side * rank * 1.6, -rank * 0.25, -rank * 1.4);
      fl.g.add(bird);
      fl.birds.push({ wingL, wingR, phase: i * 0.9 + fl.a0 });
    }
  }

  // ========================= 7. CABLE CAR =========================
  // Verification (train clearance): endpoints a25=(-30,26,-30), b19=(-70,19,-60),
  // mid = midpoint - 2.2y = (-50,20.3,-45). Quadratic bezier XZ is x=-30-40t,
  // z=-30-30t, on cables laterally offset ±1.05 (cabins 1.85 wide, so the offset
  // keeps the two passings clear at midspan). Closest approach to the NW corner
  // arc point (-34.7,-34.7) is at t~0.13 on either offset cable (perpendicular
  // offset does not shift t) where y=(1-t)^2*26+2(1-t)t*20.3+t^2*19 ~= 24.6.
  // Cabin floor/bottom hangs ~2.5 below cable => ~22.1 > train top 20.8. OK (margin ~1.3).
  const cabA = new THREE.Vector3(-30, 26, -30);
  const cabB = new THREE.Vector3(-70, 19, -60);
  const cabMid = cabA.clone().add(cabB).multiplyScalar(0.5); cabMid.y -= 2.2;
  const routeDir = new THREE.Vector3().subVectors(cabB, cabA); routeDir.y = 0; routeDir.normalize();
  const lateral = new THREE.Vector3(-routeDir.z, 0, routeDir.x).multiplyScalar(1.05); // perp, +-1.05 cables
  const mastMat = stdMat(0x4a5560, { rough: 0.6, metal: 0.4 });
  const cableMat = stdMat(0x2b2f36, { rough: 0.5, metal: 0.6 });
  const cableGroup = new THREE.Group();
  group.add(cableGroup);

  // Mast extensions: a mast to y26 (from anchor y22), b mast to y19 (extend 2 from y17).
  const mastA = box(0.5, 4.2, 0.5, 0x4a5560, { x: -30, y: 23.9, z: -30, rough: 0.6, metal: 0.4 });
  const mastB = box(0.5, 2.2, 0.5, 0x4a5560, { x: -70, y: 18.0, z: -60, rough: 0.6, metal: 0.4 });
  cableGroup.add(mastA, mastB);

  // Mast wheels (spin about the lateral axis) at both mast tops.
  const wheelSpinners = [];
  function mastWheel(x, y, z) {
    const outer = new THREE.Group();
    outer.position.set(x, y, z);
    outer.rotation.y = Math.atan2(lateral.x, lateral.z); // local +Z = lateral
    const spin = new THREE.Group();
    outer.add(spin);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.18, 12), mastMat);
    rim.rotation.x = Math.PI / 2;
    spin.add(rim);
    const spoke1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 0.2), cableMat);
    const spoke2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.8, 0.2), cableMat);
    spin.add(spoke1, spoke2);
    cableGroup.add(outer);
    wheelSpinners.push(spin);
    return spin;
  }
  // Crossarm extensions spanning both ±1.05 cables (length 2.6 along lateral).
  const crossYaw = Math.atan2(lateral.x, lateral.z); // local +Z = lateral
  cableGroup.add(box(0.18, 0.18, 2.6, 0x4a5560, { x: -30, y: 26, z: -30, ry: crossYaw, rough: 0.6, metal: 0.4 }));
  cableGroup.add(box(0.18, 0.18, 2.6, 0x4a5560, { x: -70, y: 19, z: -60, ry: crossYaw, rough: 0.6, metal: 0.4 }));
  // One wheel per cable at each mast top, at the ±1.05 lateral offsets.
  for (const sgn of [1, -1]) {
    const offA = lateral.clone().multiplyScalar(sgn);
    mastWheel(cabA.x + offA.x, 26, cabA.z + offA.z);
    mastWheel(cabB.x + offA.x, 19, cabB.z + offA.z);
  }

  const cableCurves = [];
  for (const sgn of [1, -1]) {
    const off = lateral.clone().multiplyScalar(sgn);
    const curve = new THREE.QuadraticBezierCurve3(
      cabA.clone().add(off), cabMid.clone().add(off), cabB.clone().add(off));
    cableCurves.push(curve);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.06, 6), cableMat);
    tube.castShadow = false;
    cableGroup.add(tube);
  }

  const cabinGlowMat = new THREE.SpriteMaterial({
    map: glowTex, color: 0xffc98a, transparent: true, opacity: 0.3,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  function buildGondola(accent) {
    const pivot = new THREE.Group();
    pivot.rotation.order = 'YXZ';
    const hanger = box(0.12, 1.0, 0.12, 0x2b2f36, { y: -0.5, rough: 0.5, metal: 0.5 });
    pivot.add(hanger);
    const frameMat = stdMat(0x39424c, { rough: 0.5, metal: 0.4 });
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.14, 1.85), frameMat);
    roof.position.y = -1.0; roof.castShadow = true;
    const floor = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.16, 1.8), stdMat(accent, { rough: 0.55 }));
    floor.position.y = -2.42; floor.castShadow = true;
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 1.5, 1.7),
      new THREE.MeshStandardMaterial({
        color: 0x9fd4ff, transparent: true, opacity: 0.5, roughness: 0.15, metalness: 0.2,
      }));
    glass.position.y = -1.78;
    pivot.add(roof, floor, glass);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.5, 0.1), frameMat);
      post.position.set(sx * 0.85, -1.78, sz * 0.85);
      pivot.add(post);
    }
    const glow = new THREE.Sprite(cabinGlowMat);
    glow.scale.set(2.2, 2.2, 1); glow.position.y = -1.8;
    pivot.add(glow);
    cableGroup.add(pivot);
    return pivot;
  }
  const gondolas = [buildGondola(0xc0392b), buildGondola(0x1b7f8e)];
  // g1 a->b->a on +lateral cable; g2 on -lateral, phase +pi (t offset 46 of 92).
  const cableTmp = new THREE.Vector3(), cableTan = new THREE.Vector3();
  // Smoothed gondola yaw state (lerpAngle toward tangent yaw in update); seed it
  // at the t=0 tangent so the pre-update pose is already facing along its cable.
  const gondolaYaw = gondolas.map((g, gi) => {
    cableCurves[gi].getTangent(gi === 0 ? 0 : 1, cableTan);
    const dirSign = gi === 0 ? 1 : -1;
    const yaw = Math.atan2(cableTan.x * dirSign, cableTan.z * dirSign);
    g.rotation.y = yaw;
    return yaw;
  });

  // ========================= 13. FOUNTAIN =========================
  const FOUNTAIN_N = 240;
  const fountainGeo = new THREE.BufferGeometry();
  const fPos = new Float32Array(FOUNTAIN_N * 3);
  const fVel = new Float32Array(FOUNTAIN_N * 3);
  fountainGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3).setUsage(THREE.DynamicDrawUsage));
  const fountainMat = new THREE.PointsMaterial({
    size: 0.32, map: glowTex, transparent: true, opacity: 0.7,
    depthWrite: false, color: 0xdff4ff,
  });
  const fountain = new THREE.Points(fountainGeo, fountainMat);
  fountain.frustumCulled = false;
  group.add(fountain);
  const fRng = makeRng(4242);
  function fountainRespawn(i, preAge = 0) {
    const a = fRng() * Math.PI * 2, r = Math.sqrt(fRng()) * 0.3;
    fPos[i * 3] = fountainPos.x + Math.cos(a) * r;
    fPos[i * 3 + 1] = fountainPos.y + 1.85; // spawn at the top bowl, spray arcs into the basin
    fPos[i * 3 + 2] = fountainPos.z + Math.sin(a) * r;
    fVel[i * 3] = (fRng() - 0.5) * 1.4;
    fVel[i * 3 + 1] = 2.6 + fRng() * 1.6;
    fVel[i * 3 + 2] = (fRng() - 0.5) * 1.4;
    if (preAge > 0) { // pre-roll so the fountain is already alive at t=0
      fPos[i * 3] += fVel[i * 3] * preAge;
      fPos[i * 3 + 2] += fVel[i * 3 + 2] * preAge;
      fPos[i * 3 + 1] += fVel[i * 3 + 1] * preAge - 0.5 * 7.5 * preAge * preAge;
      fVel[i * 3 + 1] -= 7.5 * preAge;
    }
  }
  for (let i = 0; i < FOUNTAIN_N; i++) fountainRespawn(i, fRng() * 0.8);
  const fountainDay = new THREE.Color(0xdff4ff), fountainNight = new THREE.Color(0xffc98a);

  // ========================= 13b. RAIN =========================
  // Periodic showers over the main island (factor from main.js via env.rain).
  // Points streak texture, recycled in a cylinder around the city centre.
  const RAIN_N = 1400;
  const rainGeo = new THREE.BufferGeometry();
  const rPos = new Float32Array(RAIN_N * 3);
  const rSpeed = new Float32Array(RAIN_N);
  const rainRng = makeRng(777);
  for (let i = 0; i < RAIN_N; i++) {
    const a = rainRng() * Math.PI * 2, rr = Math.sqrt(rainRng()) * 78;
    rPos[i * 3] = Math.cos(a) * rr;
    rPos[i * 3 + 1] = rainRng() * 48;
    rPos[i * 3 + 2] = Math.sin(a) * rr;
    rSpeed[i] = 42 + rainRng() * 20;
  }
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rPos, 3).setUsage(THREE.DynamicDrawUsage));
  const rainTex = canvasTexture(16, 64, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.85)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(6, 0, 4, h);
  });
  const rainMat = new THREE.PointsMaterial({
    size: 1.7, map: rainTex, transparent: true, opacity: 0,
    depthWrite: false, color: 0xbcd8ee, sizeAttenuation: true,
  });
  const rain = new THREE.Points(rainGeo, rainMat);
  rain.frustumCulled = false;
  rain.visible = false;
  group.add(rain);

  // ========================= 14. FIREWORKS =========================
  const FW_N = 900;
  const fwGeo = new THREE.BufferGeometry();
  const fwPos = new Float32Array(FW_N * 3);
  const fwCol = new Float32Array(FW_N * 3);
  const fwVel = new Float32Array(FW_N * 3);
  const fwBaseCol = new Float32Array(FW_N * 3);
  const fwLife = new Float32Array(FW_N);
  const fwMaxLife = new Float32Array(FW_N).fill(1);
  for (let i = 0; i < FW_N; i++) fwPos[i * 3 + 1] = -999;
  fwGeo.setAttribute('position', new THREE.BufferAttribute(fwPos, 3).setUsage(THREE.DynamicDrawUsage));
  fwGeo.setAttribute('color', new THREE.BufferAttribute(fwCol, 3).setUsage(THREE.DynamicDrawUsage));
  const fwMat = new THREE.PointsMaterial({
    size: 1.6, map: glowTex, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, vertexColors: true, sizeAttenuation: true,
  });
  const fireworks = new THREE.Points(fwGeo, fwMat);
  fireworks.frustumCulled = false;
  group.add(fireworks);
  const fwRng = makeRng(777);
  const fwPalette = [0xff5a5a, 0xffd23e, 0x4fc3ff, 0x7dff8a, 0xff9ff3, 0xffa63e, 0xf5f5f5]
    .map((n) => new THREE.Color(n));
  let fwTimer = 1.2, fwCursor = 0;
  function fwSpawn(darkness) {
    const burst = 80 + Math.floor(fwRng() * 31); // 80..110
    const ang = fwRng() * Math.PI * 2, rad = 55 + fwRng() * 80, alt = 48 + fwRng() * 40;
    const cx = Math.cos(ang) * rad, cy = alt, cz = Math.sin(ang) * rad;
    const col = fwPalette[Math.floor(fwRng() * fwPalette.length)];
    for (let k = 0; k < burst; k++) {
      const i = fwCursor; fwCursor = (fwCursor + 1) % FW_N;
      fwPos[i * 3] = cx; fwPos[i * 3 + 1] = cy; fwPos[i * 3 + 2] = cz;
      let dx, dy, dz;
      do {
        dx = fwRng() * 2 - 1; dy = fwRng() * 2 - 1; dz = fwRng() * 2 - 1;
      } while (dx * dx + dy * dy + dz * dz > 1 || dx * dx + dy * dy + dz * dz < 0.01);
      const il = 1 / Math.hypot(dx, dy, dz);
      const spd = 7 + fwRng() * 7;
      fwVel[i * 3] = dx * il * spd; fwVel[i * 3 + 1] = dy * il * spd; fwVel[i * 3 + 2] = dz * il * spd;
      const life = 1.5 + fwRng() * 0.8;
      fwLife[i] = life; fwMaxLife[i] = life;
      fwBaseCol[i * 3] = col.r; fwBaseCol[i * 3 + 1] = col.g; fwBaseCol[i * 3 + 2] = col.b;
      fwCol[i * 3] = col.r; fwCol[i * 3 + 1] = col.g; fwCol[i * 3 + 2] = col.b;
    }
    return lerp(7, 3.2, darkness) * (0.7 + fwRng() * 0.6);
  }

  // ========================= 15. SEARCHLIGHTS =========================
  const searchGroup = new THREE.Group();
  searchGroup.position.set(0, 51.5, 0); // tower top ~52 per contract
  group.add(searchGroup);
  const searchSpin = new THREE.Group(); searchSpin.rotation.order = 'YXZ';
  const searchTilt = new THREE.Group(); searchTilt.rotation.x = 0.6;
  searchSpin.add(searchTilt);
  searchGroup.add(searchSpin);
  const coneGeo = new THREE.ConeGeometry(3.2, 55, 20, 1, true);
  coneGeo.translate(0, -27.5, 0); // apex at origin, base at y=-55
  const searchMat = new THREE.MeshBasicMaterial({
    color: 0x9fd8ff, transparent: true, opacity: 0.05, depthWrite: false,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const cone1 = new THREE.Mesh(coneGeo, searchMat);
  const cone2 = new THREE.Mesh(coneGeo, searchMat);
  // Opposite beam: yaw pi under the spin group, then the same 0.6 tilt about the
  // flipped local X. (rotation.y=pi inside the tilt group alone would not move
  // the axisymmetric cone.)
  cone2.rotation.order = 'YXZ';
  cone2.rotation.y = Math.PI;
  cone2.rotation.x = 0.6;
  searchTilt.add(cone1);
  searchSpin.add(cone2);
  const searchGlowMat = new THREE.SpriteMaterial({
    map: glowTex, color: 0xbfe4ff, transparent: true, opacity: 0.25,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const searchGlow = new THREE.Sprite(searchGlowMat);
  searchGlow.scale.set(6, 6, 1);
  searchGroup.add(searchGlow);

  // ========================= 16. POLICE/RESCUE HELICOPTER =========================
  // Built facing local +Z (nose +Z, tail -Z), YXZ order like the blimp.
  // Clearance: central tower top/antenna ~52 at origin vs heli orbit r36 at
  // alt >=53.5 (bob min) -> clear; train top 21 clear. Blimp orbits centre
  // (0,76,-30) r105 (nearest path point 75 from origin horizontally) vs heli
  // max reach 36+sway1.2+rotor7.2=44.4 -> clear. Balloons alt <=60.5, centres
  // >=85 from origin minus orbit r<=34 => >=51 from origin horizontally,
  // still > heli max reach 44.4 -> clear.
  const heli = new THREE.Group();
  heli.rotation.order = 'YXZ';
  const heliWhite = stdMat(0xf2f2f2, { rough: 0.45, metal: 0.15 });
  const heliRedMat = stdMat(0xc0392b, { rough: 0.5, metal: 0.1 });
  const heliDarkMat = stdMat(0x222428, { rough: 0.55, metal: 0.3 });
  {
    const addBox = (w, h, d, mat, x, y, z, rx = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z); m.rotation.x = rx;
      m.castShadow = true; m.receiveShadow = true;
      heli.add(m); return m;
    };
    // Main cabin + red stripe band (slightly oversize shell intersecting cabin).
    addBox(2.2, 2.0, 4.6, heliWhite, 0, 0, 0);
    addBox(2.3, 0.45, 4.7, heliRedMat, 0, -0.15, 0);
    // Stepped nose taper + dark cockpit glass at the front.
    addBox(1.9, 1.5, 1.2, heliWhite, 0, -0.2, 2.9);
    addBox(1.5, 1.1, 0.8, heliWhite, 0, -0.4, 3.9);
    addBox(1.85, 0.85, 0.9, glassMat, 0, 0.4, 3.05, -0.15);
    // Engine deck on top of the cabin.
    addBox(1.6, 0.55, 2.8, heliDarkMat, 0, 1.25, -0.3);
    // Tail boom in two tapering steps extending -Z, then the vertical fin.
    addBox(0.95, 0.95, 3.0, heliWhite, 0, 0.1, -3.5);
    addBox(0.55, 0.6, 3.2, heliWhite, 0, 0.25, -6.4);
    addBox(0.16, 2.0, 1.0, heliRedMat, 0, 0.65, -8.1);
    // Skids: 2 tubes along Z + 4 struts up to the belly.
    const skidGeo = new THREE.CylinderGeometry(0.09, 0.09, 4.6, 8);
    for (const sx of [-1.15, 1.15]) {
      const skid = new THREE.Mesh(skidGeo, heliDarkMat);
      skid.rotation.x = Math.PI / 2; skid.position.set(sx, -1.9, 0.2);
      skid.castShadow = true;
      heli.add(skid);
      for (const sz of [-1.3, 1.5]) {
        heli.add(tubeBetween(
          new THREE.Vector3(sx * 0.75, -0.95, sz),
          new THREE.Vector3(sx, -1.85, sz), 0.07, heliDarkMat));
      }
    }
    // Belly spotlight housing + gold lamp under the nose.
    addBox(0.55, 0.4, 0.55, heliDarkMat, 0, -1.15, 2.6);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.38),
      stdMat(0xd8a93c, { rough: 0.35, metal: 0.6, emissive: 0xffb03a, ei: 0.7 }));
    lamp.position.set(0, -1.38, 2.72); lamp.rotation.x = 0.5;
    heli.add(lamp);
  }
  // Main rotor: mast + 4-blade X-config rotor with slight coning, blur disc.
  const heliMast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.9, 10), heliDarkMat);
  heliMast.position.set(0, 1.85, -0.2); heliMast.castShadow = true;
  heli.add(heliMast);
  const heliMainRotor = new THREE.Group();
  heliMainRotor.position.set(0, 2.3, -0.2);
  heli.add(heliMainRotor);
  {
    const bladeGeo = new THREE.BoxGeometry(6.8, 0.07, 0.5);
    for (let i = 0; i < 4; i++) {
      const yawG = new THREE.Group();
      yawG.rotation.y = Math.PI / 4 + i * Math.PI / 2; // X config
      const coneG = new THREE.Group();
      coneG.rotation.z = 0.06; // slight coning
      const blade = new THREE.Mesh(bladeGeo, heliDarkMat);
      blade.position.x = 3.6;
      coneG.add(blade); yawG.add(coneG); heliMainRotor.add(yawG);
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.28, 10), heliDarkMat);
    heliMainRotor.add(hub);
  }
  const heliDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(7.2, 7.2, 0.05, 32),
    new THREE.MeshBasicMaterial({ color: 0x22262c, opacity: 0.16, transparent: true, depthWrite: false }));
  heliDisc.position.set(0, 2.3, -0.2);
  heli.add(heliDisc);
  // Tail rotor: 2 blades on a group at the fin side, spinning about local X.
  const heliTailRotor = new THREE.Group();
  heliTailRotor.position.set(0.3, 0.9, -8.1);
  heli.add(heliTailRotor);
  {
    const tBladeGeo = new THREE.BoxGeometry(0.08, 1.15, 0.24);
    for (const sy of [-1, 1]) {
      const tb = new THREE.Mesh(tBladeGeo, heliDarkMat);
      tb.position.y = sy * 0.62;
      heliTailRotor.add(tb);
    }
    const tHub = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.32, 8), heliDarkMat);
    tHub.rotation.z = Math.PI / 2; tHub.position.copy(heliTailRotor.position);
    heli.add(tHub);
  }
  // Red beacon glow sprite on the tail fin (own material: opacity is animated).
  const heliBeaconMat = new THREE.SpriteMaterial({
    map: glowTex, color: 0xff2a22, transparent: true, opacity: 0.5,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const heliBeacon = new THREE.Sprite(heliBeaconMat);
  heliBeacon.scale.set(2.2, 2.2, 1); heliBeacon.position.set(0, 1.7, -8.1);
  heli.add(heliBeacon);
  // Night spotlight under the nose, aimed down-forward via a child target.
  const heliSpotlight = new THREE.SpotLight(0xffe6b8, 0, 70, 0.45, 0.6, 1.2);
  heliSpotlight.position.set(0, -1.35, 2.7);
  heliSpotlight.castShadow = false;
  const heliSpotTarget = new THREE.Object3D();
  heliSpotTarget.position.set(0, -18, 10);
  heli.add(heliSpotTarget);
  heliSpotlight.target = heliSpotTarget;
  heli.add(heliSpotlight);
  group.add(heli);

  // ========================= 17. WATER OVERLAYS =========================
  // Animated transparent surfaces just above the static pond/fountain water
  // in citygen (pond top y=-4.79, fountain water top y=0.79). +2 draw calls.
  function waterTexture(draw) {
    try {
      const tex = canvasTexture(256, 256, draw);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      return tex;
    } catch { return null; }
  }
  // Pond: diagonal soft light streaks on transparent; wrapped copies tile.
  const pondTex = waterTexture((g, w, h) => {
    const rng = makeRng(12345);
    const streak = (cx, cy, len, wid, alpha) => {
      for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
        g.save();
        g.translate(cx + ox, cy + oy); g.rotate(-0.45); g.scale(1, wid / len);
        const grad = g.createRadialGradient(0, 0, 0, 0, 0, len / 2);
        grad.addColorStop(0, `rgba(190,228,255,${alpha})`);
        grad.addColorStop(1, 'rgba(190,228,255,0)');
        g.fillStyle = grad;
        g.beginPath(); g.arc(0, 0, len / 2, 0, Math.PI * 2); g.fill();
        g.restore();
      }
    };
    for (let i = 0; i < 22; i++) {
      streak(rng() * w, rng() * h, 50 + rng() * 90, 5 + rng() * 10, 0.12 + rng() * 0.25);
    }
  });
  // Fountain: broken radial ripple arcs on transparent; wrapped copies tile.
  const fountainTex = waterTexture((g, w, h) => {
    const rng = makeRng(6789);
    const cx = w / 2, cy = h / 2;
    for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
      for (let r = 12; r < w * 0.52; r += 10 + rng() * 14) {
        const segs = 2 + Math.floor(rng() * 3);
        for (let s = 0; s < segs; s++) {
          const start = rng() * Math.PI * 2;
          g.strokeStyle = `rgba(190,228,255,${0.15 + rng() * 0.3})`;
          g.lineWidth = 1.5 + rng() * 2.5;
          g.beginPath();
          g.arc(cx + ox, cy + oy, r, start, start + 0.6 + rng() * 1.4);
          g.stroke();
        }
      }
    }
  });
  function waterOverlayMaterial(map) {
    return new THREE.MeshStandardMaterial({
      map, color: 0x2b6ea6, roughness: 0.12, metalness: 0.05,
      transparent: true, opacity: 0.85, depthWrite: false,
    });
  }
  const pondWater = new THREE.Mesh(
    new THREE.PlaneGeometry(13.2, 8.2), waterOverlayMaterial(pondTex));
  pondWater.rotation.x = -Math.PI / 2;
  pondWater.position.set(-108, -4.70, -88);
  pondWater.castShadow = false; pondWater.receiveShadow = false;
  group.add(pondWater);
  const fountainWater = new THREE.Mesh(
    new THREE.CircleGeometry(1.88, 32), waterOverlayMaterial(fountainTex));
  fountainWater.rotation.x = -Math.PI / 2; // lays the circle flat; rotation.z then spins it in-plane
  fountainWater.position.set(fountainPos.x, 0.86, fountainPos.z);
  fountainWater.castShadow = false; fountainWater.receiveShadow = false;
  group.add(fountainWater);

  // --- guarded city systems (refs captured once) ---
  const windmillRotors = Array.isArray(city.windmillRotors) ? city.windmillRotors : [];
  const ferrisWheel = city.ferris ? city.ferris.wheel : null;
  const ferrisGondolas = city.ferris && Array.isArray(city.ferris.gondolas) ? city.ferris.gondolas : [];
  const crane = city.crane || {};
  const craneSlew = crane.slew || null;
  const craneTrolley = crane.trolley || null;
  const craneHook = crane.hook || null;
  const craneTrolleyX0 = craneTrolley && craneTrolley.position ? craneTrolley.position.x : 8;
  const craneHookY0 = craneHook && craneHook.position ? craneHook.position.y : 0;
  const swayTrees = Array.isArray(city.swayTrees) ? city.swayTrees : [];
  const waterfallMats = Array.isArray(city.waterfallMats) ? city.waterfallMats : [];
  waterfallMats.forEach((tex) => { if (tex) tex.wrapS = tex.wrapT = THREE.RepeatWrapping; });

  let simTime = 0;
  const v3 = new THREE.Vector3();

  function update(dt, env) {
    dt = Number.isFinite(dt) ? Math.max(0, dt) : 0;
    env = env || {};
    const darkness = clamp(Number.isFinite(env.darkness) ? env.darkness : 0.5, 0, 1);
    simTime += dt;
    const t = simTime;

    // Shared light materials: day dim / night bright.
    mats.headlight.color.lerpColors(headDim, headBright, darkness);
    mats.taillight.color.lerpColors(tailDim, tailBright, darkness);
    mats.carGlowF.opacity = darkness * 0.85;
    mats.carGlowF.color.lerpColors(headDim, headBright, darkness);
    mats.carGlowR.opacity = darkness * 0.7;
    cabinGlowMat.opacity = 0.12 + 0.65 * darkness;

    // 1. Cars
    for (const ring of carRings) updateRing(ring, dt);

    // 2. Pedestrians
    for (let i = 0; i < walkers.length; i++) {
      const w = walkers[i];
      const pose = walkerPose(w, t);
      setPedInstances(i, pose.x, pose.y, pose.z, pose.yaw, pose.dist * 3.4, true);
    }
    standers.forEach((s, k) => setPedInstances(walkers.length + k, s.x, s.y + s.baseY, s.z, s.yaw, 0, false));
    legsMesh.instanceMatrix.needsUpdate = true;
    torsoMesh.instanceMatrix.needsUpdate = true;
    headMesh.instanceMatrix.needsUpdate = true;

    // 3. Balloons
    for (const b of balloons) {
      const a = b.a0 + b.def.av * t;
      const x = b.def.c[0] + Math.cos(a) * b.def.r;
      const z = b.def.c[2] + Math.sin(a) * b.def.r;
      const y = b.def.c[1] + Math.sin(t * 0.3 + b.phase) * 1.5;
      b.g.position.set(x, y, z);
      const sgn = Math.sign(b.def.av) || 1;
      b.g.rotation.y = Math.atan2(-Math.sin(a) * sgn, Math.cos(a) * sgn);
      b.sway.rotation.z = 0.04 * Math.sin(t * 0.7 + b.phase);
      b.sway.rotation.x = 0.03 * Math.sin(t * 0.53 + b.phase * 1.3);
      const flick = Math.sin(t * 13 + b.phase * 3.1);
      b.flame.scale.set(1 - flick * 0.15, 1 + flick * 0.35, 1 - flick * 0.15);
      b.glowMat.opacity = 0.35 + 0.3 * darkness + flick * 0.08;
    }

    // 4. Blimp: centre (0,72,0) r138, angVel 0.05, bank 0.16 into the turn.
    {
      const a = 0.8 + t * 0.05;
      blimp.position.set(Math.cos(a) * 105, 76 + Math.sin(t * 0.2) * 1.2, -30 + Math.sin(a) * 105);
      blimp.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a));
      blimp.rotation.z = 0.16;
      if (typeof blimpProp !== 'undefined') blimpProp.rotation.x += dt * 30;
    }

    // 5. Drones
    for (const d of drones) {
      const u = ((t * d.spd / d.len + d.off) % 1 + 1) % 1;
      d.curve.getPointAt(u, v3);
      d.g.position.copy(v3);
      const tan = d.curve.getTangentAt(u);
      const yaw = Math.atan2(tan.x, tan.z);
      const yawRate = dt > 0 ? angleDelta(yaw, d.prevYaw) / dt : 0;
      d.prevYaw = yaw;
      const rollTarget = clamp(-yawRate * 0.25, -0.3, 0.3);
      if (dt > 0) d.roll = lerp(d.roll, rollTarget, clamp(dt * 4, 0, 1));
      d.g.rotation.y = yaw;
      d.g.rotation.z = d.roll;
      d.g.rotation.x = 0.06 * Math.sin(t * 0.9 + d.idx * 1.7);
      d.pkgSway.rotation.x = 0.08 * Math.sin(t * 1.3 + d.idx);
      d.pkgSway.rotation.z = 0.08 * Math.sin(t * 1.1 + d.idx * 2);
      d.rotorF.rotation.y += dt * 35;
      d.rotorB.rotation.y -= dt * 35;
      d.ledMat.opacity = (Math.sin(t * 4 + d.idx) > 0 ? 0.9 : 0) * (0.3 + 0.7 * darkness);
    }

    // 6. Birds
    for (const fl of flocks) {
      const a = fl.a0 + fl.av * t;
      fl.g.position.set(fl.c.x + Math.cos(a) * fl.r, fl.c.y + Math.sin(t * 0.4 + fl.a0) * 1.5,
        fl.c.z + Math.sin(a) * fl.r);
      const sgn = Math.sign(fl.av) || 1;
      const yaw = Math.atan2(-Math.sin(a) * sgn, Math.cos(a) * sgn);
      fl.g.rotation.y = yaw;
      for (const b of fl.birds) {
        const flap = Math.sin(t * 9 + b.phase) * 0.75;
        b.wingL.rotation.z = -flap;
        b.wingR.rotation.z = flap;
      }
    }

    // 7. Cable car: u = 0.5-0.5cos(2pi t/92); g2 offset 46s (u2 = 1-u1).
    {
      const w = (2 * Math.PI) / 92;
      const u1 = 0.5 - 0.5 * Math.cos(w * t);
      const acc1 = 0.5 * w * w * Math.cos(w * t); // d2u/dt2
      const us = [u1, 1 - u1];
      const signs = [1, -1];
      for (let gi = 0; gi < 2; gi++) {
        const u = us[gi];
        cableCurves[gi === 0 ? 0 : 1].getPoint(u, cableTmp);
        gondolas[gi].position.copy(cableTmp);
        cableCurves[gi === 0 ? 0 : 1].getTangent(u, cableTan);
        const dirSign = gi === 0 ? 1 : -1;
        const tangentYaw = Math.atan2(cableTan.x * dirSign, cableTan.z * dirSign);
        // Smooth toward tangent yaw (rotates during the end dwell, no snap).
        gondolaYaw[gi] = lerpAngle(gondolaYaw[gi], tangentYaw, 1 - Math.exp(-2.5 * dt));
        gondolas[gi].rotation.y = gondolaYaw[gi];
        const lag = clamp(-(gi === 0 ? acc1 : -acc1) * 40, -0.12, 0.12);
        gondolas[gi].rotation.z = 0.05 * Math.sin(t * 0.9 + gi * 2.1) + lag;
        gondolas[gi].rotation.x = 0.03 * Math.sin(t * 0.7 + gi * 1.3);
      }
      // Cable speed ~ |du/dt| * curve length; rim radius 0.45.
      const speed = Math.abs(0.5 * w * Math.sin(w * t)) * 52;
      for (const s of wheelSpinners) s.rotation.z -= (speed / 0.45) * dt;
    }

    // 8. Ferris
    if (ferrisWheel) {
      ferrisWheel.rotation.z -= dt * 0.10;
      ferrisGondolas.forEach((p, i) => {
        if (p) p.rotation.z = -ferrisWheel.rotation.z + 0.03 * Math.sin(t * 0.8 + i);
      });
    }

    // 9. Windmills
    for (const r of windmillRotors) if (r) r.rotation.z += dt * 1.35;

    // 10. Crane
    if (craneSlew) craneSlew.rotation.y = 0.55 * Math.sin(t * 0.10 + 0.5) + 0.3 * Math.sin(t * 0.037);
    if (craneTrolley) craneTrolley.position.x = craneTrolleyX0 + 3.5 * Math.sin(t * 0.063 + 2);
    if (craneHook) {
      craneHook.rotation.z = 0.06 * Math.sin(t * 0.7) + 0.03 * Math.sin(t * 1.7);
      craneHook.rotation.x = 0.05 * Math.sin(t * 0.53 + 1);
      craneHook.position.y = craneHookY0 + 0.8 * Math.sin(t * 0.11 + 3);
    }

    // 11. Sway trees
    for (const tr of swayTrees) {
      if (!tr || !tr.foliage) continue;
      const ph = Number.isFinite(tr.phase) ? tr.phase : 0;
      tr.foliage.rotation.z = 0.035 * Math.sin(t * 1.25 + ph);
      tr.foliage.rotation.x = 0.025 * Math.sin(t * 0.9 + ph * 1.7);
    }

    // 12. Waterfalls
    waterfallMats.forEach((tex, i) => {
      if (!tex || !tex.offset) return;
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.offset.y = -((t * 0.5 + i * 0.31) % 1);
    });

    // 13. Fountain
    for (let i = 0; i < FOUNTAIN_N; i++) {
      fVel[i * 3 + 1] -= 7.5 * dt;
      fPos[i * 3] += fVel[i * 3] * dt;
      fPos[i * 3 + 1] += fVel[i * 3 + 1] * dt;
      fPos[i * 3 + 2] += fVel[i * 3 + 2] * dt;
      if (fVel[i * 3 + 1] < 0 && fPos[i * 3 + 1] < fountainPos.y + 0.9) fountainRespawn(i);
    }
    fountainGeo.attributes.position.needsUpdate = true;
    fountainMat.color.lerpColors(fountainDay, fountainNight, darkness);

    // Rain (only simulated/updated while the weather factor is active)
    const rainAmt = clamp(Number.isFinite(env.rain) ? env.rain : 0, 0, 1);
    rain.visible = rainAmt > 0.02;
    if (rain.visible) {
      rainMat.opacity = rainAmt * 0.55;
      for (let i = 0; i < RAIN_N; i++) {
        rPos[i * 3 + 1] -= rSpeed[i] * dt;
        rPos[i * 3] -= 6 * dt; // wind slant
        if (rPos[i * 3 + 1] < 0) rPos[i * 3 + 1] = 48;
        if (rPos[i * 3] < -78) rPos[i * 3] += 156;
      }
      rainGeo.attributes.position.needsUpdate = true;
    }

    // 14. Fireworks: only spawn after dusk; fade whole system in by darkness.
    fwTimer -= dt;
    if (fwTimer <= 0) fwTimer = darkness > 0.32 ? fwSpawn(darkness) : 0.5;
    fwMat.opacity = clamp((darkness - 0.25) / 0.7, 0, 1);
    {
      const drag = Math.max(0, 1 - 0.6 * dt);
      for (let i = 0; i < FW_N; i++) {
        if (fwLife[i] <= 0) continue;
        fwLife[i] -= dt;
        if (fwLife[i] <= 0) {
          fwPos[i * 3 + 1] = -999;
          fwCol[i * 3] = fwCol[i * 3 + 1] = fwCol[i * 3 + 2] = 0;
          continue;
        }
        fwVel[i * 3 + 1] -= 3.2 * dt;
        fwVel[i * 3] *= drag; fwVel[i * 3 + 1] *= drag; fwVel[i * 3 + 2] *= drag;
        fwPos[i * 3] += fwVel[i * 3] * dt;
        fwPos[i * 3 + 1] += fwVel[i * 3 + 1] * dt;
        fwPos[i * 3 + 2] += fwVel[i * 3 + 2] * dt;
        const fade = clamp(fwLife[i] / fwMaxLife[i], 0, 1);
        fwCol[i * 3] = fwBaseCol[i * 3] * fade;
        fwCol[i * 3 + 1] = fwBaseCol[i * 3 + 1] * fade;
        fwCol[i * 3 + 2] = fwBaseCol[i * 3 + 2] * fade;
      }
      fwGeo.attributes.position.needsUpdate = true;
      fwGeo.attributes.color.needsUpdate = true;
    }

    // 15. Searchlights
    searchSpin.rotation.y = t * 0.22;
    searchMat.opacity = 0.09 * darkness;
    searchGlowMat.opacity = 0.5 * darkness; // apex glow scaled by darkness

    // 16. Helicopter: orbit (0,58,0) r36 at 0.20 rad/s, tangent yaw, banked.
    {
      const a = 0.8 + t * 0.20;
      const r = 36 + 1.2 * Math.sin(t * 0.43 + 1.2); // gentle lateral sway
      heli.position.set(Math.cos(a) * r, 58 + 3 * Math.sin(t * 0.5) + 1.5 * Math.sin(t * 1.7), Math.sin(a) * r);
      heli.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a)); // tangent to orbit
      heli.rotation.z = 0.16; // bank into the turn
      heli.rotation.x = 0.05; // slight nose-down pitch
      heliMainRotor.rotation.y += dt * 22;
      heliTailRotor.rotation.x += dt * 80;
      heliBeaconMat.opacity = (Math.sin(t * 4) > 0 ? 0.9 : 0.05) * (0.3 + 0.7 * darkness);
      heliSpotlight.intensity = 300 * darkness;
    }

    // 17. Water overlays
    if (pondTex) pondTex.offset.x = (t * 0.02) % 1;
    fountainWater.rotation.z += dt * 0.15; // spin only; texture offset stays centred
  }

  // Initial pose so the scene is correct before the first update() call.
  update(0, { darkness: 0.5 });

  return { group, update, mats };
}
