// Voxel trains: streamliner locomotives, lit coaches, station stops and voxel steam puffs.
import * as THREE from 'three';
import { MeshBuilder, lin } from './builder.js';
import { PAL } from './palette.js';
import { RAIL_TOP, makeFrame } from './rail.js';
import { mod, clamp, mulberry32, randRange, TAU } from './noise.js';

const LIVERY = {
  red: {
    primary: 0xb43b3d, dark: 0x77262f, secondary: 0xf3e2c0, roof: 0x272d42, under: 0x1f2330,
    gold: PAL.gold, brass: PAL.brass, stripe: 0xf4c56e,
  },
  teal: {
    primary: 0x1e6e7c, dark: 0x134856, secondary: 0xf3e2c0, roof: 0x242b3f, under: 0x1f2330,
    gold: PAL.gold, brass: PAL.brass, stripe: 0xf4c56e,
  },
};

function carBuilders() {
  return { matte: new MeshBuilder(), metal: new MeshBuilder(), glass: new MeshBuilder(), emissive: new MeshBuilder() };
}

function buildLoco(livery) {
  const { matte, metal, glass, emissive } = carBuilders();
  const L = livery;
  const W = L.warm || [2.25, 1.55, 0.7];
  const win = (k = 1) => [W[0] * k, W[1] * k, W[2] * k];

  // --- running gear ---
  matte.box(0, 0.54, 0, 1.68, 0.26, 3.72, L.under, { skipBottom: false });
  for (const z of [1.22, 0.5, -0.92]) {
    for (const sx of [-1, 1]) {
      matte.box(sx * 0.62, 0.3, z, 0.26, 0.6, 0.66, 0x191c26, { skipBottom: false });
      metal.box(sx * 0.76, 0.3, z, 0.07, 0.12, 0.76, L.brass, { skipBottom: false });
    }
  }
  for (const sx of [-1, 1]) {
    metal.box(sx * 0.8, 0.42, 0.15, 0.07, 0.14, 2.3, L.gold, { skipBottom: false });
  }

  // --- skirt and boiler ---
  matte.box(0, 0.98, 0.42, 1.76, 0.62, 2.75, L.primary, { skipBottom: false });
  matte.box(0, 0.72, 0.42, 1.8, 0.14, 2.8, L.dark, { skipBottom: false });
  matte.box(0, 1.5, 0.5, 1.56, 0.92, 2.15, L.primary, { skipBottom: false });
  matte.box(0, 1.64, 0.5, 1.61, 0.16, 2.2, L.secondary, { skipBottom: false });
  matte.box(0, 2.04, 0.38, 1.18, 0.26, 1.9, L.secondary, { skipBottom: false });
  for (const z of [1.12, -0.18]) metal.box(0, 1.52, z, 1.62, 0.94, 0.11, L.gold, { skipBottom: false });
  // side pinstripes
  metal.box(0.89, 1.26, 0.42, 0.04, 0.1, 2.7, L.stripe, { skipBottom: false });
  metal.box(-0.89, 1.26, 0.42, 0.04, 0.1, 2.7, L.stripe, { skipBottom: false });

  // --- smokebox and prow ---
  matte.box(0, 1.32, 1.76, 1.44, 1.2, 0.5, 0x272b38, { skipBottom: false });
  metal.box(0, 1.32, 2.02, 0.86, 0.86, 0.09, L.gold, { skipBottom: false });
  matte.box(0, 1.32, 2.07, 0.58, 0.58, 0.08, 0x1b1e28, { skipBottom: false });
  metal.box(0, 1.32, 2.12, 0.16, 0.16, 0.1, L.brass, { skipBottom: false });
  // streamlined nose under the smokebox
  matte.box(0, 1.0, 2.0, 1.66, 0.34, 0.36, L.primary, { skipBottom: false });
  matte.box(0, 0.84, 2.2, 1.3, 0.28, 0.36, L.primary, { skipBottom: false });
  matte.box(0, 0.68, 2.36, 0.92, 0.24, 0.3, L.dark, { skipBottom: false });
  metal.box(0, 1.15, 2.14, 1.68, 0.08, 0.12, L.gold, { skipBottom: false });
  // cowcatcher steps
  matte.box(0, 0.5, 2.12, 1.58, 0.22, 0.28, L.dark, { skipBottom: false });
  matte.box(0, 0.32, 2.24, 1.22, 0.2, 0.35, L.primary, { skipBottom: false });
  matte.box(0, 0.16, 2.34, 0.82, 0.18, 0.32, L.dark, { skipBottom: false });
  metal.box(0, 0.62, 2.24, 1.5, 0.08, 0.1, L.stripe, { skipBottom: false });
  // buffer beam + coupler
  metal.box(0, 0.84, 1.96, 1.86, 0.17, 0.16, L.brass, { skipBottom: false });
  matte.box(0, 0.62, 2.3, 0.2, 0.2, 0.4, 0x1b1e28, { skipBottom: false });

  // --- cab ---
  matte.box(0, 1.55, -1.24, 1.78, 1.62, 1.25, L.primary, { skipBottom: false });
  matte.box(0, 2.0, -1.24, 1.82, 0.34, 1.27, L.secondary, { skipBottom: false });
  matte.box(0, 1.02, -1.24, 1.82, 0.2, 1.28, L.dark, { skipBottom: false });
  metal.box(0, 2.09, -1.24, 1.85, 0.08, 1.3, L.gold, { skipBottom: false });
  // cab side windows
  for (const sx of [-1, 1]) {
    for (const z of [-1.48, -0.93]) {
      const x = sx * 0.9;
      if (sx > 0) emissive.facadeX(1, z, 1.76, x, 0.42, 0.56, win(1.02));
      else emissive.facadeX(-1, z, 1.76, x, 0.42, 0.56, win(0.96));
      metal.box(x, 2.1, z, 0.06, 0.08, 0.54, L.gold, { skipBottom: false });
      metal.box(x, 1.4, z, 0.06, 0.08, 0.54, L.gold, { skipBottom: false });
    }
  }
  // cab front windows
  for (const sx of [-0.42, 0.42]) {
    emissive.facadeZ(1, sx, 1.8, -0.612, 0.46, 0.52, win(0.95));
  }
  metal.box(0, 1.8, -0.6, 0.14, 0.64, 0.06, L.gold, { skipBottom: false });
  // cab roof
  matte.box(0, 2.42, -1.3, 1.92, 0.15, 1.55, L.roof, { skipBottom: false });
  matte.box(0, 2.56, -1.3, 1.1, 0.16, 0.95, L.secondary, { skipBottom: false });
  metal.box(0, 2.66, -1.3, 1.16, 0.06, 1.0, L.gold, { skipBottom: false });
  // end door details
  matte.box(0.45, 1.35, -1.9, 0.56, 1.1, 0.06, L.secondary, { skipBottom: false });
  metal.box(0.45, 1.35, -1.94, 0.14, 0.14, 0.05, L.gold, { skipBottom: false });
  // side steps
  for (const sx of [-1, 1]) {
    metal.box(sx * 0.9, 0.62, -1.35, 0.18, 0.08, 0.5, L.brass, { skipBottom: false });
  }

  // --- chimney, domes, whistle ---
  matte.box(0, 2.26, 1.02, 0.6, 0.26, 0.6, 0x252a38, { skipBottom: false });
  matte.box(0, 2.62, 1.02, 0.44, 0.52, 0.44, 0x252a38, { skipBottom: false });
  metal.box(0, 2.7, 1.02, 0.5, 0.1, 0.5, L.gold, { skipBottom: false });
  matte.box(0, 2.95, 1.02, 0.64, 0.18, 0.64, L.roof, { skipBottom: false });
  metal.box(0, 3.055, 1.02, 0.72, 0.07, 0.72, L.gold, { skipBottom: false });
  matte.box(0, 3.1, 1.02, 0.44, 0.05, 0.44, 0x14161d, { skipBottom: false });
  // steam dome
  metal.box(0, 2.32, 0.18, 0.52, 0.42, 0.56, L.brass, { skipBottom: false });
  metal.box(0, 2.56, 0.18, 0.6, 0.1, 0.64, L.gold, { skipBottom: false });
  // sand dome
  matte.box(0, 2.3, -0.32, 0.46, 0.34, 0.5, L.primary, { skipBottom: false });
  metal.box(0, 2.5, -0.32, 0.52, 0.08, 0.56, L.gold, { skipBottom: false });
  // whistle
  metal.box(0.46, 2.38, -0.42, 0.08, 0.5, 0.08, L.gold, { skipBottom: false });
  metal.box(0.46, 2.66, -0.42, 0.14, 0.12, 0.14, L.gold, { skipBottom: false });

  // --- headlamp ---
  metal.box(0, 2.26, 1.72, 0.58, 0.54, 0.44, L.brass, { skipBottom: false });
  metal.box(0, 2.56, 1.72, 0.66, 0.1, 0.52, L.gold, { skipBottom: false });
  emissive.box(0, 2.26, 1.965, 0.44, 0.4, 0.08, [4.4, 3.15, 1.5], { skipBottom: false });
  // marker lights low on the front
  for (const sx of [-1, 1]) {
    emissive.box(sx * 0.64, 1.0, 2.2, 0.18, 0.18, 0.08, [3.0, 1.8, 0.55], { skipBottom: false });
  }
  // little number plate on the cab
  metal.box(0, 1.5, -1.885, 0.5, 0.26, 0.06, L.gold, { skipBottom: false });

  return { matte: matte.build(), metal: metal.build(), glass: null, emissive: emissive.build() };
}

function buildCoach(livery) {
  const { matte, metal, glass, emissive } = carBuilders();
  const L = livery;
  const win = (k = 1) => [2.25 * k, 1.56 * k, 0.7 * k];
  const len = 3.6, W = 1.74;

  // running gear
  matte.box(0, 0.54, 0, 1.56, 0.24, 3.4, L.under, { skipBottom: false });
  for (const z of [-1.1, 1.1]) {
    matte.box(0, 0.36, z, 1.0, 0.22, 0.86, 0x1b1e28, { skipBottom: false });
    for (const sx of [-1, 1]) {
      matte.box(sx * 0.62, 0.3, z, 0.24, 0.58, 0.62, 0x191c26, { skipBottom: false });
      metal.box(sx * 0.75, 0.3, z, 0.07, 0.12, 0.7, L.brass, { skipBottom: false });
    }
  }
  // body
  matte.box(0, 1.14, 0, W, 0.96, len, L.primary, { skipBottom: false });
  matte.box(0, 1.84, 0, W, 0.46, len, L.secondary, { skipBottom: false });
  matte.box(0, 0.76, 0, W + 0.03, 0.2, len + 0.03, L.dark, { skipBottom: false });
  metal.box(0, 1.635, 0, W + 0.045, 0.075, len + 0.05, L.gold, { skipBottom: false });
  metal.box(0, 2.09, 0, W + 0.05, 0.06, len + 0.06, L.gold, { skipBottom: false });
  // roof
  matte.box(0, 2.19, 0, W + 0.12, 0.16, len + 0.1, L.roof, { skipBottom: false });
  matte.box(0, 2.34, 0, 1.02, 0.2, len - 0.85, L.secondary, { skipBottom: false });
  matte.box(0, 2.49, 0, 1.16, 0.1, len - 0.7, L.roof, { skipBottom: false });
  metal.box(0, 2.56, 0, 1.2, 0.05, len - 0.66, L.gold, { skipBottom: false });
  // roof vents
  for (const z of [-1.05, 1.05]) {
    matte.box(0, 2.62, z, 0.34, 0.12, 0.42, L.roof, { skipBottom: false });
  }
  // clerestory side lights
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const z = -1.05 + i * 0.525;
      if (sx > 0) emissive.facadeX(1, z, 2.34, 0.52, 0.26, 0.13, win(0.92));
      else emissive.facadeX(-1, z, 2.34, 0.52, 0.26, 0.13, win(0.86));
    }
  }
  // main side windows (5 bays per side) with gold mullions
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const z = -1.34 + i * 0.67;
      const kk = 0.9 + ((i * 7 + (sx > 0 ? 1 : 3)) % 4) * 0.05;
      if (sx > 0) emissive.facadeX(1, z, 1.66, W * 0.5 + 0.01, 0.5, 0.56, win(1.04 * kk));
      else emissive.facadeX(-1, z, 1.66, W * 0.5 + 0.01, 0.5, 0.56, win(0.96 * kk));
      // mullion + sill
      metal.box(sx * (W * 0.5 + 0.035), 1.66, z, 0.05, 0.62, 0.055, L.gold, { skipBottom: false });
      metal.box(sx * (W * 0.5 + 0.04), 1.36, z, 0.05, 0.06, 0.56, L.gold, { skipBottom: false });
      matte.box(sx * (W * 0.5 + 0.04), 1.33, z, 0.06, 0.06, 0.58, L.dark, { skipBottom: false });
    }
  }
  // end doors with warm windows and gangway bellows
  for (const e of [-1, 1]) {
    matte.box(0, 1.35, e * (len * 0.5 + 0.02), 0.68, 1.42, 0.06, L.secondary, { skipBottom: false });
    metal.box(0, 2.1, e * (len * 0.5 + 0.04), 0.82, 0.08, 0.1, L.gold, { skipBottom: false });
    emissive.facadeZ(e, 0, 1.72, e * (len * 0.5 + 0.055), 0.36, 0.42, win(1.0));
    emissive.facadeZ(e, 0.5, 1.2, e * (len * 0.5 + 0.055), 0.16, 0.2, e < 0 ? [2.8, 0.3, 0.2] : win(0.8));
    emissive.facadeZ(e, -0.5, 1.2, e * (len * 0.5 + 0.055), 0.16, 0.2, e < 0 ? [2.8, 0.3, 0.2] : win(0.8));
    matte.box(0, 1.3, e * (len * 0.5 + 0.14), 0.95, 1.25, 0.2, 0x1c1f29, { skipBottom: false });
  }
  // tiny gold crests
  for (const sx of [-1, 1]) {
    metal.box(sx * (W * 0.5 + 0.03), 1.95, 0, 0.05, 0.24, 0.38, L.gold, { skipBottom: false });
  }
  return { matte: matte.build(), metal: metal.build(), glass: null, emissive: emissive.build() };
}

function makeCarObject(geoms, mats) {
  const g = new THREE.Group();
  const refs = [
    [geoms.matte, mats.matte, true, true],
    [geoms.metal, mats.metal, true, true],
    [geoms.glass, mats.glass, false, false],
    [geoms.emissive, mats.emissive, false, false],
  ];
  for (const [geo, mat, cast, recv] of refs) {
    if (!geo) continue;
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = cast;
    m.receiveShadow = recv;
    g.add(m);
  }
  return g;
}

class SmokeSystem {
  constructor(scene) {
    this.max = 140;
    const geo = new THREE.BoxGeometry(1, 1, 1);
    this.mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, envMapIntensity: 0.35 });
    this.mesh = new THREE.InstancedMesh(geo, this.mat, this.max);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.castShadow = false;
    this.mesh.receiveShadow = false;
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.max * 3), 3);
    this.mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    scene.add(this.mesh);
    this.parts = [];
    this._m = new THREE.Matrix4();
    this._q = new THREE.Quaternion();
    this._e = new THREE.Euler();
    this._s = new THREE.Vector3();
    this._p = new THREE.Vector3();
    this._c = new THREE.Color();
  }

  emit(pos, tan, speed, size = 0.26) {
    if (this.parts.length >= this.max) this.parts.shift();
    this.parts.push({
      x: pos.x + (Math.random() - 0.5) * 0.2, y: pos.y, z: pos.z + (Math.random() - 0.5) * 0.2,
      vx: -tan.x * speed * 0.14 + (Math.random() - 0.5) * 0.55, vy: 1.25 + Math.random() * 0.75, vz: -tan.z * speed * 0.14 + (Math.random() - 0.5) * 0.55,
      age: 0, life: 0.82 + Math.random() * 0.5, size, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 1.8,
      shade: 0.9 + Math.random() * 0.1,
    });
  }

  update(dt, bright = 1, tint = [0.98, 0.95, 0.93]) {
    const parts = this.parts;
    let alive = 0;
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.age += dt;
      if (p.age >= p.life) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      p.vx *= 1 - 0.8 * dt; p.vz *= 1 - 0.8 * dt; p.vy *= 1 - 0.45 * dt;
      p.rot += p.vr * dt;
    }
    for (let i = 0; i < parts.length && i < this.max; i++) {
      const p = parts[i];
      const t = p.age / p.life;
      // grow fast, then shrink away at the end of life
      let sc = p.size * (0.85 + 2.1 * Math.pow(t, 0.6));
      if (t > 0.62) sc *= Math.max(0.001, 1 - (t - 0.62) / 0.38);
      this._e.set(p.rot * 0.7, p.rot, p.rot * 0.4);
      this._q.setFromEuler(this._e);
      this._p.set(p.x, p.y, p.z);
      this._s.set(sc, sc, sc);
      this._m.compose(this._p, this._q, this._s);
      this.mesh.setMatrixAt(i, this._m);
      const fade = 1 - Math.max(0, (t - 0.55) / 0.45) * 0.35;
      const k = p.shade * fade * bright;
      this._c.setRGB(tint[0] * k, tint[1] * k, tint[2] * k);
      this.mesh.setColorAt(i, this._c);
      alive++;
    }
    this.mesh.count = alive;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
}

export class TrainSystem {
  constructor(scene, loops, mats) {
    this.scene = scene;
    this.mats = mats;
    this.loops = loops;
    this.geoms = {};
    for (const name of ['red', 'teal']) {
      this.geoms[name] = { loco: buildLoco(LIVERY[name]), coach: buildCoach(LIVERY[name]) };
    }
    this.smoke = new SmokeSystem(scene);
    this.trains = [];
    this.rand = mulberry32(5150);
    this.frame = makeFrame();
    this._p = new THREE.Vector3();
    this._up = new THREE.Vector3();
    this._tan = new THREE.Vector3();
    this._m = new THREE.Matrix4();
    this._qb = new THREE.Quaternion();
    this._qs = new THREE.Quaternion();
    this._zAxis = new THREE.Vector3(0, 0, 1);
    this._v = new THREE.Vector3();

    for (const loop of loops) {
      const nCars = loop.livery === 'red' ? 4 : 5;
      const spacing = 4.12;
      const g = this.geoms[loop.livery];
      for (let k = 0; k < loop.trainCount; k++) {
        const cars = [];
        for (let i = 0; i < nCars; i++) {
          const obj = makeCarObject(i === 0 ? g.loco : g.coach, mats);
          scene.add(obj);
          cars.push(obj);
        }
        const starts = loop.name === 'inner' ? [loop.length - 10, 28] : [loop.stationS - 8, 42];
        const startS = starts[k % starts.length];
        const train = {
          loop, cars, nCars, spacing, livery: loop.livery,
          s: mod(startS, loop.length), v: loop.speed, dwell: 0,
          smokeTimer: this.rand() * 0.14, wasStopped: false,
          name: `${loop.livery}-${k}`,
        };
        this.trains.push(train);
      }
    }
  }

  update(dt, time, smokeTint = [0.98, 0.95, 0.93]) {
    for (const tr of this.trains) {
      const loop = tr.loop;
      const L = loop.length;
      // --- station stop logic (identical for all trains on a loop, so spacing is preserved) ---
      if (tr.dwell > 0) {
        tr.dwell -= dt;
        tr.v = 0;
        if (tr.dwell <= 0) tr.dwell = 0;
      } else {
        let dAhead = mod(loop.stationS - tr.s, L);
        if (dAhead < 0.05) dAhead = L;
        const brake = 17;
        if (dAhead < brake) {
          const t = dAhead / brake;
          tr.v = Math.min(tr.v, Math.max(0.5, loop.speed * Math.pow(t, 0.55)));
          if (dAhead < 0.32) {
            tr.s = loop.stationS;
            tr.v = 0;
            tr.dwell = loop.dwell;
          }
        } else {
          tr.v = Math.min(loop.speed, tr.v + 3.2 * dt);
        }
        tr.s = mod(tr.s + tr.v * dt, L);
      }

      // --- place every car along the curve ---
      for (let i = 0; i < tr.nCars; i++) {
        const car = tr.cars[i];
        const s = tr.s - i * tr.spacing;
        const f = loop.sample(s, this.frame);
        // slight bank into curves
        const curv = loop.curvatureAt(s);
        const bank = clamp(curv * 2.0, -0.06, 0.06) + Math.sin(time * 5.2 + i * 1.7 + tr.s) * 0.004 * Math.min(1, tr.v / 5);
        this._m.makeBasis(f.side, f.up, f.tan);
        this._qs.setFromRotationMatrix(this._m);
        this._qb.setFromAxisAngle(this._zAxis, bank);
        car.quaternion.copy(this._qs).multiply(this._qb);
        this._p.copy(f.pos).addScaledVector(f.up, RAIL_TOP + 0.015);
        // tiny bounce
        this._p.y += Math.sin(time * 7.0 + tr.s * 0.8 + i) * 0.006 * Math.min(1, tr.v / 6);
        car.position.copy(this._p);

        if (i === 0) {
          // emit steam from the chimney: local (0, 3.12, 1.02)
          tr.smokeTimer -= dt;
          if (tr.smokeTimer <= 0) {
            tr.smokeTimer += tr.v > 0.5 ? 0.085 : 0.17;
            this._v.set(0, 3.14, 1.02).applyQuaternion(car.quaternion).add(car.position);
            const tan = this._tan.copy(f.tan);
            this.smoke.emit(this._v, tan, tr.v, 0.2);
            if (this.rand() < 0.4) {
              this._v.set(0.18, 3.0, 1.02).applyQuaternion(car.quaternion).add(car.position);
              this.smoke.emit(this._v, tan, tr.v, 0.15);
            }
          }
        }
      }
    }
    this.smoke.update(dt, 1.0, smokeTint);
  }

  /** Index of the train currently closest to the main entrance for ride-along shots. */
  getTrainForRide(index = 0) {
    return this.trains[index % this.trains.length];
  }
}
