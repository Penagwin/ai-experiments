import * as THREE from 'three';
import { TRACK_LENGTH } from './layout.js';
import { BoxMeshBuilder, TAU, hdrColor, makeSoftDiscTexture, mulberry32 } from './utils.js';
import { trackFrame } from './rail.js';

const C = {
  crimson: 0xd2473b,
  crimsonDark: 0xa83836,
  cream: 0xf8e2bd,
  ivory: 0xfff1d8,
  gold: 0xf0b653,
  brightGold: 0xffd580,
  teal: 0x2b5568,
  tealLight: 0x3b7480,
  steam: 0x36365a,
  steel: 0x27264a,
  steelLight: 0x4a486e,
  coal: 0x29243a,
  brass: 0xe8aa4e,
};
const col = (hex, mul = 1) => new THREE.Color(hex).multiplyScalar(mul);
const HDR_WIN = hdrColor(0xffc46e, 1.9);
const HDR_WIN_B = hdrColor(0xffd993, 1.82);
const HDR_HEAD = hdrColor(0xfff3d6, 4.2);
const HDR_FIRE = hdrColor(0xff7a2e, 2.8);
const HDR_TAIL = hdrColor(0xff4b3e, 2.8);
const HDR_LANTERN = hdrColor(0xffc069, 2.15);

function addWheelPair(b, glowIgnored, z, xOff = 1.02, r = 0.56) {
  const y = r * 0.775; // wheel treads sit right on the rail head
  for (const sg of [-1, 1]) {
    b.box(sg * xOff, y, z, 0.34, r * 1.55, r * 1.55, col(C.steel));
    b.box(sg * (xOff + 0.17), y, z, 0.14, r * 0.82, r * 0.82, col(C.gold, 0.9));
    // axle stub
    b.box(sg * (xOff - 0.2), y, z, 0.4, 0.22, 0.22, col(C.steelLight));
  }
}

// ---------------------------------------------------------------------------
// Locomotive
// ---------------------------------------------------------------------------
function buildLocomotive() {
  const b = new BoxMeshBuilder();
  const g = new BoxMeshBuilder({ ao: false });
  // underframe
  b.box(0, 0.72, 0, 2.05, 0.5, 5.7, col(C.steel));
  b.box(0, 1.08, 0, 2.55, 0.16, 5.95, col(C.gold, 0.92));
  addWheelPair(b, g, 2.05, 1.05, 0.5);
  addWheelPair(b, g, 0.85, 1.05, 0.52);
  addWheelPair(b, g, -0.45, 1.05, 0.52);
  addWheelPair(b, g, -1.75, 1.05, 0.58);
  // side rods
  for (const sg of [-1, 1]) {
    b.box(sg * 1.29, 0.6, 0.6, 0.13, 0.17, 2.8, col(C.steelLight));
    b.box(sg * 1.3, 0.6, -0.2, 0.16, 0.3, 0.3, col(C.brass));
  }
  // cylinders at front
  for (const sg of [-1, 1]) {
    b.box(sg * 1.25, 0.9, 2.15, 0.55, 0.7, 1.15, col(C.steel));
    b.box(sg * 1.25, 0.9, 2.78, 0.42, 0.52, 0.22, col(C.brass));
  }
  // boiler (stepped voxel cylinder)
  b.box(0, 2.0, 1.35, 2.08, 1.58, 3.45, col(C.crimson));
  b.box(0, 2.86, 1.35, 1.72, 0.26, 3.3, col(C.crimson, 1.06));
  b.box(0, 1.26, 1.35, 1.8, 0.2, 3.3, col(C.crimsonDark));
  // boiler bands
  b.box(0, 2.02, 1.55, 2.16, 1.64, 0.26, col(C.cream));
  b.box(0, 2.02, 0.25, 2.16, 1.64, 0.22, col(C.gold, 0.95));
  b.box(0, 2.02, 2.8, 2.16, 1.64, 0.22, col(C.gold, 0.92));
  // smokebox
  b.box(0, 2.04, 3.22, 2.22, 1.7, 0.62, col(C.steam));
  b.box(0, 2.04, 3.58, 1.95, 1.38, 0.18, col(C.steel));
  b.box(0, 2.04, 3.7, 1.9, 0.32, 0.12, col(C.brass));
  b.box(0, 2.04, 3.7, 0.32, 1.34, 0.12, col(C.brass));
  b.box(0, 2.04, 3.72, 0.72, 0.72, 0.14, col(C.steelLight));
  // headlight on smokebox top
  b.box(0, 3.12, 3.2, 0.62, 0.58, 0.52, col(C.brass));
  b.box(0, 3.6, 3.2, 0.76, 0.16, 0.66, col(C.steam));
  g.box(0, 3.12, 3.5, 0.46, 0.42, 0.14, HDR_HEAD.clone());
  // buffer beam + cowcatcher
  b.box(0, 0.8, 3.42, 2.65, 0.34, 0.3, col(C.crimsonDark));
  for (const sg of [-1, 1]) {
    b.box(sg * 0.85, 0.8, 3.6, 0.52, 0.44, 0.22, col(C.gold));
    g.box(sg * 0.85, 0.58, 3.62, 0.3, 0.26, 0.16, HDR_LANTERN.clone());
  }
  // cowcatcher wedge
  for (let i = 0; i < 4; i++) {
    b.box(0, 0.32 - i * 0.035, 3.58 + i * 0.24, 2.35 - i * 0.5, 0.2, 0.3, col(i % 2 ? C.crimson : C.gold, 0.9));
  }
  b.box(0, 0.42, 3.55, 2.25, 0.16, 0.4, col(C.steel));
  // chimney
  b.box(0, 3.05, 2.25, 0.72, 0.42, 0.72, col(C.brass));
  b.box(0, 3.58, 2.25, 0.52, 0.76, 0.52, col(C.steam));
  b.box(0, 4.0, 2.25, 0.88, 0.22, 0.88, col(C.gold));
  b.box(0, 4.17, 2.25, 0.68, 0.16, 0.68, col(C.steam));
  g.box(0, 4.27, 2.25, 0.42, 0.1, 0.42, HDR_FIRE.clone());
  // steam dome + sand dome + whistle
  b.box(0, 3.18, 1.05, 0.76, 0.68, 0.9, col(C.brass));
  b.box(0, 3.56, 1.05, 0.5, 0.2, 0.62, col(C.gold));
  b.box(0, 3.03, 0.2, 0.56, 0.42, 0.6, col(C.gold, 0.94));
  b.box(0.38, 3.35, -0.25, 0.16, 0.52, 0.16, col(C.brass));
  // cab
  b.box(0, 2.5, -1.78, 2.46, 2.38, 2.42, col(C.crimson));
  b.box(0, 2.1, -1.78, 2.5, 0.34, 2.46, col(C.cream));
  b.box(0, 3.05, -1.78, 2.52, 0.16, 2.46, col(C.gold, 0.92));
  b.box(2 * 0 - 1.26, 2.72, -1.78, 0.12, 1.0, 1.8, col(C.crimsonDark));
  b.box(1.26, 2.72, -1.78, 0.12, 1.0, 1.8, col(C.crimsonDark));
  // cab side windows (facing +/-x)
  for (const sg of [-1, 1]) {
    g.box(sg * 1.27, 3.08, -1.2, 0.1, 0.72, 0.62, HDR_WIN.clone());
    g.box(sg * 1.27, 3.08, -2.22, 0.1, 0.72, 0.62, HDR_WIN_B.clone());
  }
  // cab front windows
  g.box(-0.62, 3.16, -0.55, 0.62, 0.72, 0.12, HDR_WIN.clone());
  g.box(0.62, 3.16, -0.55, 0.62, 0.72, 0.12, HDR_WIN_B.clone());
  // roof
  b.box(0, 3.82, -1.78, 2.72, 0.26, 2.72, col(C.teal));
  b.box(0, 4.02, -1.78, 2.2, 0.18, 2.4, col(C.tealLight));
  b.box(0, 4.16, -1.78, 0.5, 0.16, 2.3, col(C.gold, 0.95));
  b.box(0, 4.12, -2.9, 1.95, 0.2, 0.4, col(C.gold, 0.9));
  // rear coal bunker lip
  b.box(0, 1.35, -3.0, 2.3, 0.42, 0.3, col(C.steel));
  // side lanterns on cab
  for (const sg of [-1, 1]) g.box(sg * 1.31, 2.25, -0.45, 0.16, 0.3, 0.3, HDR_LANTERN.clone());
  // cab roof vents
  b.box(-0.7, 4.28, -1.7, 0.32, 0.2, 0.6, col(C.brass));
  b.box(0.7, 4.28, -1.7, 0.32, 0.2, 0.6, col(C.brass));
  return { opaque: b.buildGeometry(), glow: g.buildGeometry() };
}

// ---------------------------------------------------------------------------
// Tender
// ---------------------------------------------------------------------------
function buildTender() {
  const b = new BoxMeshBuilder();
  const g = new BoxMeshBuilder({ ao: false });
  b.box(0, 0.72, 0, 2.0, 0.48, 4.0, col(C.steel));
  b.box(0, 1.06, 0, 2.42, 0.16, 4.05, col(C.gold, 0.9));
  addWheelPair(b, g, 1.35, 1.0, 0.5);
  addWheelPair(b, g, -1.35, 1.0, 0.5);
  b.box(0, 2.0, 0, 2.38, 1.7, 3.95, col(C.crimson));
  b.box(0, 2.08, 0, 2.42, 0.34, 4.0, col(C.cream));
  b.box(0, 1.32, 0, 2.44, 0.16, 4.0, col(C.crimsonDark));
  // ribs
  for (const z of [-1.7, -0.6, 0.6, 1.7]) {
    b.box(-1.2, 2.0, z, 0.1, 1.6, 0.24, col(C.gold, 0.86));
    b.box(1.2, 2.0, z, 0.1, 1.6, 0.24, col(C.gold, 0.86));
  }
  b.box(0, 2.92, 0, 2.46, 0.2, 4.05, col(C.brass));
  // coal heap
  b.box(0, 3.1, 0.1, 1.9, 0.32, 3.2, col(C.coal));
  const rng = mulberry32(5150);
  for (let i = 0; i < 14; i++) {
    const s = rng.range(0.32, 0.58);
    b.box(rng.range(-0.75, 0.75), 3.28 + rng.range(0, 0.22), rng.range(-1.25, 1.3), s, s, s, col(rng.pick([0x2f2a42, 0x3b3450, 0x241f35]), rng.range(0.9, 1.12)));
  }
  // rear marker lamps
  for (const sg of [-1, 1]) g.box(sg * 0.85, 1.95, -2.08, 0.26, 0.3, 0.14, HDR_LANTERN.clone().multiplyScalar(0.9));
  return { opaque: b.buildGeometry(), glow: g.buildGeometry() };
}

// ---------------------------------------------------------------------------
// Passenger coach
// ---------------------------------------------------------------------------
function buildCoach({ tail = false } = {}) {
  const b = new BoxMeshBuilder();
  const g = new BoxMeshBuilder({ ao: false });
  // underframe + bogies
  b.box(0, 0.76, 0, 2.05, 0.48, 5.5, col(C.steel));
  b.box(0, 1.06, 0, 2.5, 0.16, 5.7, col(C.gold, 0.92));
  for (const bz of [-1.8, 1.8]) {
    b.box(0, 0.62, bz, 1.75, 0.36, 1.55, col(C.steelLight));
    addWheelPair(b, g, bz - 0.5, 1.0, 0.46);
    addWheelPair(b, g, bz + 0.5, 1.0, 0.46);
  }
  // body
  b.box(0, 1.68, 0, 2.46, 1.24, 5.62, col(C.crimson));
  b.box(0, 1.22, 0, 2.48, 0.14, 5.64, col(C.crimsonDark));
  b.box(0, 2.78, 0, 2.44, 1.02, 5.58, col(C.cream));
  b.box(0, 3.4, 0, 2.5, 0.34, 5.66, col(C.crimson));
  // paneling trims
  b.box(0, 2.2, 0, 2.5, 0.12, 5.66, col(C.gold, 0.95));
  b.box(0, 3.34, 0, 2.5, 0.1, 5.66, col(C.gold, 0.95));
  // vertical corner posts
  for (const sg of [-1, 1]) {
    for (const ez of [-2.74, 2.74]) {
      b.box(sg * 1.21, 2.66, ez, 0.2, 2.8, 0.24, col(C.crimsonDark));
    }
  }
  // side windows: 5 bays
  const zs = [-2.08, -1.04, 0, 1.04, 2.08];
  for (const sg of [-1, 1]) {
    for (let i = 0; i < zs.length; i++) {
      const z = zs[i];
      // window frame
      b.box(sg * 1.235, 2.78, z, 0.08, 0.9, 0.86, col(C.steel));
      g.box(sg * 1.27, 2.78, z, 0.08, 0.72, 0.68, (i % 2 ? HDR_WIN_B : HDR_WIN).clone().multiplyScalar(0.95 + 0.05 * ((i + (sg > 0 ? 1 : 0)) % 3)));
      // sill
      b.box(sg * 1.26, 2.28, z, 0.1, 0.12, 0.95, col(C.gold, 0.9));
    }
    // doors at both ends
    for (const dz of [-2.48, 2.48]) {
      b.box(sg * 1.24, 2.58, dz, 0.08, 2.3, 0.36, col(C.teal));
      g.box(sg * 1.28, 3.0, dz, 0.07, 0.62, 0.2, HDR_WIN.clone().multiplyScalar(0.75));
    }
  }
  // roof
  b.box(0, 3.72, 0, 2.62, 0.28, 5.76, col(C.teal));
  b.box(0, 3.98, 0, 2.08, 0.28, 5.52, col(C.tealLight));
  b.box(0, 4.2, 0, 1.06, 0.2, 5.3, col(C.teal));
  b.box(0, 4.34, 0, 0.34, 0.16, 5.2, col(C.gold, 0.95));
  // roof vents
  for (const vz of [-1.65, 0, 1.65]) {
    b.box(0, 4.48, vz, 0.56, 0.24, 0.72, col(C.brass));
    b.box(0, 4.64, vz, 0.8, 0.12, 0.96, col(C.gold, 0.9));
  }
  // end walls: gangway + lamps
  for (const ez of [-2.86, 2.86]) {
    b.box(0, 2.3, ez, 1.65, 2.2, 0.18, col(C.crimsonDark));
    b.box(0, 2.78, ez, 1.1, 0.7, 0.2, col(C.cream));
    b.box(0, 2.78, ez, 0.72, 0.54, 0.22, col(C.steel));
    b.box(0, 3.65, ez, 2.15, 0.18, 0.32, col(C.teal));
  }
  // tail lamps and lanterns
  if (tail) {
    for (const sg of [-1, 1]) g.box(sg * 0.86, 1.55, -2.98, 0.28, 0.3, 0.14, HDR_TAIL.clone());
    g.box(0, 3.5, -2.98, 0.38, 0.38, 0.14, HDR_WIN.clone().multiplyScalar(0.9));
  } else {
    for (const sg of [-1, 1]) g.box(sg * 0.86, 1.55, 2.98, 0.22, 0.24, 0.12, HDR_LANTERN.clone().multiplyScalar(0.75));
  }
  return { opaque: b.buildGeometry(), glow: g.buildGeometry() };
}

// ---------------------------------------------------------------------------
// Train system
// ---------------------------------------------------------------------------
export function createTrains(scene, { glowMat, solidMat, cloudTextures, count = 3 } = {}) {
  const rng = mulberry32(1907);
  const L = TRACK_LENGTH;
  const bodyMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.48, metalness: 0.18 });
  const trainGlowMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: true });

  const geos = {
    loco: buildLocomotive(),
    tender: buildTender(),
    coach: buildCoach({ tail: false }),
    tailCoach: buildCoach({ tail: true }),
  };

  // Car layout: [type, offset along the curve behind the locomotive center]
  // Offsets are computed from the front (locomotive) toward the rear.
  const carDefs = [
    { type: 'loco', len: 6.4, gap: 0.62 },
    { type: 'tender', len: 4.3, gap: 0.62 },
    { type: 'coach', len: 5.9, gap: 0.62 },
    { type: 'coach', len: 5.9, gap: 0.62 },
    { type: 'tailCoach', len: 5.9, gap: 0 },
  ];
  const offsets = [0];
  for (let i = 1; i < carDefs.length; i++) {
    offsets.push(offsets[i - 1] + carDefs[i - 1].len / 2 + carDefs[i - 1].gap + carDefs[i].len / 2);
  }

  const headTex = makeSoftDiscTexture(64, 'rgba(255,245,225,1)', 'rgba(255,220,170,0)');
  const headMat = new THREE.SpriteMaterial({
    map: headTex,
    color: new THREE.Color(2.0, 1.8, 1.35),
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const trains = [];
  const SMOKE_POOL = 72;
  const smokeTex = cloudTextures ? cloudTextures[2] : headTex;
  const smokePool = [];
  for (let i = 0; i < SMOKE_POOL; i++) {
    const mat = new THREE.SpriteMaterial({
      map: smokeTex,
      color: new THREE.Color(0xffeadc),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      rotation: rng.range(0, TAU),
    });
    const sp = new THREE.Sprite(mat);
    sp.visible = false;
    sp.renderOrder = 5;
    scene.add(sp);
    smokePool.push({ sp, alive: false, age: 0, life: 1, vel: new THREE.Vector3(), scale0: 1, scale1: 3, spin: 0, baseOpacity: 0.8 });
  }
  let smokeCursor = 0;

  const speed = 10.2;

  for (let ti = 0; ti < count; ti++) {
    const group = new THREE.Group();
    group.name = `train-${ti}`;
    const cars = [];
    for (let ci = 0; ci < carDefs.length; ci++) {
      const def = carDefs[ci];
      const g = geos[def.type];
      const car = new THREE.Group();
      const om = new THREE.Mesh(g.opaque, bodyMat);
      om.castShadow = true;
      om.receiveShadow = true;
      const gm = new THREE.Mesh(g.glow, trainGlowMat);
      car.add(om, gm);
      if (def.type === 'loco') {
        const halo = new THREE.Sprite(headMat);
        halo.scale.set(3.0, 3.0, 1);
        halo.position.set(0, 3.12, 3.95);
        car.add(halo);
        const halo2 = new THREE.Sprite(headMat);
        halo2.scale.set(1.35, 1.35, 1);
        halo2.position.set(0, 3.12, 3.85);
        halo2.material = headMat;
        car.add(halo2);
      }
      group.add(car);
      cars.push({ node: car, def, offset: offsets[ci] });
    }
    scene.add(group);
    trains.push({
      group,
      cars,
      phase: ti / count,
      smokeAccum: rng() * 0.2,
      lastHeadS: 0,
      chimneyWorld: new THREE.Vector3(),
    });
  }

  function frameAtS(s) {
    return trackFrame(s / L);
  }

  function poseTrains(time) {
    for (const tr of trains) {
      const headS = (time * speed + tr.phase * L + 0.12 * L) % L;
      tr.lastHeadS = headS;
      for (const car of tr.cars) {
        const s = headS - car.offset;
        const fr = frameAtS(s);
        car.node.position.copy(fr.p).addScaledVector(fr.up, 0.43);
        car.node.quaternion.copy(fr.q);
      }
      // chimney world position for smoke
      const loco = tr.cars[0].node;
      loco.updateMatrixWorld(true);
      tr.chimneyWorld.set(0, 4.48, 2.25).applyMatrix4(loco.matrixWorld);
    }
  }

  function emitSmoke(tr) {
    const p = smokePool[smokeCursor];
    smokeCursor = (smokeCursor + 1) % smokePool.length;
    p.alive = true;
    p.age = 0;
    p.life = rng.range(2.1, 3.2);
    p.sp.position.copy(tr.chimneyWorld);
    p.sp.position.x += rng.range(-0.15, 0.15);
    p.sp.position.z += rng.range(-0.15, 0.15);
    p.sp.position.y += 0.1;
    p.vel.set(rng.range(-0.25, 0.25) + 1.15, rng.range(1.8, 2.8), rng.range(-0.15, 0.25) + 0.35);
    p.scale0 = rng.range(0.9, 1.4);
    p.scale1 = rng.range(3.8, 5.6);
    p.spin = rng.range(-0.5, 0.5);
    p.baseOpacity = rng.range(0.58, 0.8);
    p.sp.material.rotation = rng.range(0, TAU);
    p.sp.material.color.setHex(rng() < 0.35 ? 0xf0d9ea : 0xffe8d9);
    p.sp.material.opacity = p.baseOpacity;
    p.sp.scale.set(p.scale0, p.scale0 * 0.8, 1);
    p.sp.visible = true;
  }

  function updateSmoke(dt) {
    if (dt > 0) {
      for (const tr of trains) {
        tr.smokeAccum += dt;
        const interval = 0.19;
        let guard = 0;
        while (tr.smokeAccum > interval && guard < 4) {
          tr.smokeAccum -= interval;
          guard++;
          emitSmoke(tr);
        }
      }
    }
    for (const p of smokePool) {
      if (!p.alive) continue;
      p.age += dt;
      if (p.age >= p.life) {
        p.alive = false;
        p.sp.visible = false;
        continue;
      }
      const t = p.age / p.life;
      p.sp.position.addScaledVector(p.vel, dt);
      p.vel.y *= 1 - 0.16 * dt;
      p.vel.x += 0.22 * dt;
      const s = p.scale0 + (p.scale1 - p.scale0) * Math.pow(t, 0.72);
      p.sp.scale.set(s, s * 0.8, 1);
      p.sp.material.rotation += p.spin * dt;
      p.sp.material.opacity = p.baseOpacity * (1 - t) * (1 - t) * Math.min(1, t * 8 + 0.35);
    }
  }

  const state = { time: 0 };
  function update(time, dt) {
    state.time = time;
    poseTrains(time);
    updateSmoke(dt);
  }

  /** Deterministic pre-roll used for paused stills and shot jumps. */
  function settle(time) {
    for (const p of smokePool) {
      p.alive = false;
      p.sp.visible = false;
    }
    for (const tr of trains) tr.smokeAccum = 0;
    const start = Math.max(0, time - 3.4);
    const step = 0.06;
    let t = start;
    while (t < time) {
      poseTrains(t);
      updateSmoke(step);
      t += step;
    }
    poseTrains(time);
    state.time = time;
  }

  function trainHeadWorld(i = 0, out = new THREE.Vector3()) {
    return out.copy(trains[i % trains.length].cars[0].node.position);
  }

  return { trains, update, settle, trainHeadWorld, offsets, length: L, speed, carDefs };
}
