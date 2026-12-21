/**
 * Bird system — voxel boid flocks circling the sky-city.
 *
 * 3 flocks x 20 birds = 60 birds. Rendering uses exactly 3 draw calls:
 * one InstancedMesh for merged voxel bodies (body+head+beak) and two
 * InstancedMeshes for left/right wings, all matrices refreshed per frame.
 * At night (nightFactor > 0.55) most birds roost on lamp tops
 * (city.anchors.dockLights) with folded wings until dawn.
 */
import * as THREE from 'three';

const FLOCK_COUNT = 3;
const BIRDS_PER_FLOCK = 20;
const BIRD_COUNT = FLOCK_COUNT * BIRDS_PER_FLOCK;

const MIN_SPEED = 3.5;
const MAX_SPEED = 11;
const MIN_Y = 15;
const MAX_Y = 70;

// ---- geometry helpers ----------------------------------------------------

/** Merge axis-aligned boxes into one non-indexed BufferGeometry (no utils import needed). */
function mergeBoxes(boxes) {
  const pos = [];
  const norm = [];
  for (const b of boxes) {
    const g = new THREE.BoxGeometry(b.w, b.h, b.d).toNonIndexed();
    g.translate(b.x, b.y, b.z);
    pos.push(...g.attributes.position.array);
    norm.push(...g.attributes.normal.array);
    g.dispose();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
  return geo;
}

// ---- module --------------------------------------------------------------

export function createBirds(sim) {
  const rng = sim.rng;
  const islands = sim.city.islands;
  const dockLights = sim.city.anchors.dockLights;

  // ---- meshes (3 draws total) ----
  const bodyGeo = mergeBoxes([
    { w: 0.36, h: 0.34, d: 0.72, x: 0, y: 0, z: 0 },       // body
    { w: 0.30, h: 0.28, d: 0.30, x: 0, y: 0.09, z: 0.42 }, // head
    { w: 0.10, h: 0.08, d: 0.22, x: 0, y: 0.05, z: 0.64 }, // beak
  ]);
  // wing pivot at inner edge so it can flap around the forward (local z) axis
  const wingGeoR = new THREE.BoxGeometry(0.62, 0.06, 0.3);
  wingGeoR.translate(0.31, 0, 0);
  const wingGeoL = new THREE.BoxGeometry(0.62, 0.06, 0.3);
  wingGeoL.translate(-0.31, 0, 0);

  const bodyMat = new THREE.MeshLambertMaterial({ color: 0x3b4048 });
  const wingMat = new THREE.MeshLambertMaterial({ color: 0x4a4438 });

  const bodyMesh = new THREE.InstancedMesh(bodyGeo, bodyMat, BIRD_COUNT);
  const wingMeshR = new THREE.InstancedMesh(wingGeoR, wingMat, BIRD_COUNT);
  const wingMeshL = new THREE.InstancedMesh(wingGeoL, wingMat, BIRD_COUNT);
  bodyMesh.castShadow = true;
  bodyMesh.frustumCulled = false;
  wingMeshR.frustumCulled = false;
  wingMeshL.frustumCulled = false;

  // slight per-bird color variation (set once)
  const tint = new THREE.Color();
  for (let i = 0; i < BIRD_COUNT; i++) {
    const k = rng();
    tint.setHex(k < 0.5 ? 0x353a42 : k < 0.8 ? 0x4a3a2c : 0x565e66);
    bodyMesh.setColorAt(i, tint);
  }
  if (bodyMesh.instanceColor) bodyMesh.instanceColor.needsUpdate = true;

  sim.engine.scene.add(bodyMesh, wingMeshR, wingMeshL);

  // ---- flock state ----
  // Each flock has a wander anchor orbiting the city so birds circle instead of oscillating.
  const flocks = [];
  for (let f = 0; f < FLOCK_COUNT; f++) {
    flocks.push({
      angle: (f / FLOCK_COUNT) * Math.PI * 2 + rng() * 0.8,
      angleSpeed: (0.045 + rng() * 0.03) * (rng() < 0.5 ? 1 : -1),
      radius: 60 + rng() * 30,
      baseY: 24 + rng() * 30,
      pos: new THREE.Vector3(),
    });
  }

  const birds = [];
  for (let i = 0; i < BIRD_COUNT; i++) {
    const f = i % FLOCK_COUNT;
    const a = flocks[f].angle;
    const r = flocks[f].radius;
    birds.push({
      flock: f,
      pos: new THREE.Vector3(
        Math.cos(a) * r + (rng() - 0.5) * 14,
        flocks[f].baseY + (rng() - 0.5) * 10,
        Math.sin(a) * r + (rng() - 0.5) * 14,
      ),
      vel: new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(6),
      acc: new THREE.Vector3(),
      accSmooth: 0,
      scale: 0.85 + rng() * 0.3,
      flapPhase: rng() * Math.PI * 2,
      flapFreq: 9 + rng() * 4,
      flapAmp: 0.55,
      mode: 'fly',          // 'fly' | 'seekRoost' | 'roost'
      roostLight: -1,
      yaw: 0,
      pitch: 0,
      flap: 0,
    });
  }

  // ---- scratch (no per-frame allocation) ----
  const _sep = new THREE.Vector3();
  const _ali = new THREE.Vector3();
  const _coh = new THREE.Vector3();
  const _tmp = new THREE.Vector3();
  const _mBody = new THREE.Matrix4();
  const _mWing = new THREE.Matrix4();
  const _mOff = new THREE.Matrix4();
  const _mFlap = new THREE.Matrix4();
  const _quat = new THREE.Quaternion();
  const _euler = new THREE.Euler(0, 0, 0, 'YXZ');
  const _one = new THREE.Vector3(1, 1, 1);
  const _anchorV = new THREE.Vector3();

  let startleTimer = 4 + rng() * 8;
  let seenStrikes = sim.state.strikeCount || 0;
  let roosting = false;

  function nearestLight(p) {
    let best = -1;
    let bestD = Infinity;
    for (let i = 0; i < dockLights.length; i++) {
      const d = dockLights[i].distanceToSquared(p);
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  function beginRoost() {
    roosting = true;
    for (let i = 0; i < BIRD_COUNT; i++) {
      const b = birds[i];
      if (b.mode !== 'fly') continue;
      // ~1 in 10 birds per flock keeps flying (flocks "shrink" at night)
      if (i % 10 === 0) continue;
      b.roostLight = nearestLight(b.pos);
      b.mode = 'seekRoost';
    }
  }

  function endRoost() {
    roosting = false;
    for (const b of birds) {
      if (b.mode === 'roost' || b.mode === 'seekRoost') {
        b.mode = 'fly';
        b.vel.set((rng() - 0.5) * 4, 5 + rng() * 3, (rng() - 0.5) * 4);
        b.roostLight = -1;
      }
    }
  }

  // ---- update ----
  function update(dt, t) {
    void t;
    const state = sim.state;
    const wind = state.wind;

    // night / dawn transitions with hysteresis
    // storms send birds to roost as well as dusk
    if (!roosting && (state.nightFactor > 0.55 || state.weather === 'storm')) beginRoost();
    else if (roosting && state.nightFactor < 0.45 && state.weather !== 'storm') endRoost();

    // flock wander anchors (orbit the city)
    for (const f of flocks) {
      f.angle += f.angleSpeed * dt;
      const r = f.radius + Math.sin(t * 0.11 + f.angle * 3) * 12;
      const y = f.baseY + Math.sin(t * 0.17 + f.angle * 2) * 9;
      f.pos.set(Math.cos(f.angle) * r, THREE.MathUtils.clamp(y, 20, 60), Math.sin(f.angle) * r);
    }

    // a lightning strike during a storm scatters the flocks at once
    if ((state.strikeCount || 0) !== seenStrikes) {
      seenStrikes = state.strikeCount || 0;
      startleTimer = 0;
    }
    // occasional startle: one bird bursts upward, nearby flockmates react
    startleTimer -= dt;
    let startledBird = null;
    if (startleTimer <= 0) {
      startleTimer = 7 + rng() * 10;
      const candidates = birds.filter((b) => b.mode === 'fly');
      if (candidates.length > 0) {
        startledBird = candidates[(rng() * candidates.length) | 0];
        startledBird.vel.y += 6.5;
      }
    }

    const nbRadiusSq = 7 * 7;
    const sepRadiusSq = 2.2 * 2.2;

    for (let i = 0; i < BIRD_COUNT; i++) {
      const b = birds[i];

      if (b.mode === 'roost') {
        // sitting on the lamp: still, wings folded
        const lp = dockLights[b.roostLight];
        b.pos.set(lp.x, lp.y + 0.42, lp.z);
        b.flap = Math.sin(t * 1.2 + b.flapPhase) * 0.05 + 0.12;
        b.yaw = b.flapPhase;
        b.pitch = 0;
        continue;
      }

      b.acc.set(0, 0, 0);

      if (b.mode === 'seekRoost') {
        // glide to the lamp and settle
        const lp = dockLights[b.roostLight];
        _tmp.copy(lp).add(_anchorV.set(0, 0.42, 0)).sub(b.pos);
        const dist = _tmp.length();
        if (dist < 0.9) {
          b.mode = 'roost';
          b.vel.set(0, 0, 0);
          continue;
        }
        _tmp.multiplyScalar(1 / dist);
        b.acc.addScaledVector(_tmp, 14);
        b.acc.y -= 3.5; // slight glide-down toward the lamp
        b.vel.addScaledVector(b.acc, dt);
        b.vel.multiplyScalar(1 - 1.2 * dt);
        const sp = b.vel.length();
        if (sp > MAX_SPEED) b.vel.multiplyScalar(MAX_SPEED / sp);
        b.pos.addScaledVector(b.vel, dt);
        if (b.pos.y < 3) b.pos.y = 3;
        b.flapAmp = 0.85;
      } else {
        // ---------------- flying boids ----------------
        _sep.set(0, 0, 0);
        _ali.set(0, 0, 0);
        _coh.set(0, 0, 0);
        let nAli = 0;
        let nCoh = 0;
        const flock = flocks[b.flock];

        for (let j = 0; j < BIRD_COUNT; j++) {
          if (j === i) continue;
          const o = birds[j];
          if (o.mode !== 'fly') continue;
          const dx = b.pos.x - o.pos.x;
          const dy = b.pos.y - o.pos.y;
          const dz = b.pos.z - o.pos.z;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 > nbRadiusSq) continue;
          if (d2 < sepRadiusSq && d2 > 1e-6) {
            const inv = 1 / d2;
            _sep.x += dx * inv; _sep.y += dy * inv; _sep.z += dz * inv;
          }
          if (o.flock === b.flock) {
            _ali.add(o.vel);
            _coh.add(o.pos);
            nAli++; nCoh++;
          }
        }
        b.acc.addScaledVector(_sep, 9);
        if (nAli > 0) {
          _ali.multiplyScalar(1 / nAli).sub(b.vel);
          b.acc.addScaledVector(_ali, 0.9);
          _coh.multiplyScalar(1 / nCoh).sub(b.pos);
          b.acc.addScaledVector(_coh, 0.25);
        }

        // seek flock wander anchor (keeps them circling the city)
        _tmp.copy(flock.pos).sub(b.pos);
        b.acc.addScaledVector(_tmp, 0.06);

        // gentle swirl: tangential force around origin so flocks circle
        const hr = Math.hypot(b.pos.x, b.pos.z) || 1;
        b.acc.x += (-b.pos.z / hr) * 1.6;
        b.acc.z += (b.pos.x / hr) * 1.6;

        // wind
        b.acc.x += (wind.x - b.vel.x) * 0.12;
        b.acc.z += (wind.z - b.vel.z) * 0.12;

        // island repulsion: push out horizontally and stay above topY+6
        for (const isl of islands) {
          const dx = b.pos.x - isl.cx;
          const dz = b.pos.z - isl.cz;
          const d = Math.hypot(dx, dz);
          const safeR = isl.r + 8;
          if (d < safeR && d > 1e-4) {
            const push = (1 - d / safeR) * 14;
            b.acc.x += (dx / d) * push;
            b.acc.z += (dz / d) * push;
          }
          if (d < isl.r + 2 && b.pos.y < isl.topY + 6) {
            b.acc.y += (isl.topY + 6 - b.pos.y) * 6;
          }
        }

        // ring rail corridor (y 5..12 within radius 34..46): push up
        if (b.pos.y < 13 && b.pos.y > 4 && hr > 33 && hr < 47) {
          b.acc.y += (13 - b.pos.y) * 4;
        }

        // altitude band 15..70
        if (b.pos.y < MIN_Y + 3) b.acc.y += (MIN_Y + 3 - b.pos.y) * 3;
        if (b.pos.y > MAX_Y - 4) b.acc.y -= (b.pos.y - (MAX_Y - 4)) * 3;

        // startle reaction: neighbors of the startled bird scatter/upward burst
        if (startledBird && startledBird !== b) {
          const dx = b.pos.x - startledBird.pos.x;
          const dy = b.pos.y - startledBird.pos.y;
          const dz = b.pos.z - startledBird.pos.z;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 < 144) {
            const d = Math.sqrt(d2) || 1;
            b.acc.x += (dx / d) * 6;
            b.acc.z += (dz / d) * 6;
            b.acc.y += 3;
          }
        }

        b.vel.addScaledVector(b.acc, dt);
        const sp = b.vel.length();
        if (sp > MAX_SPEED) b.vel.multiplyScalar(MAX_SPEED / sp);
        else if (sp < MIN_SPEED && sp > 1e-4) b.vel.multiplyScalar(MIN_SPEED / sp);
        b.pos.addScaledVector(b.vel, dt);

        // hard clamps — guarantees no clipping into islands/buildings
        if (b.pos.y < MIN_Y) { b.pos.y = MIN_Y; if (b.vel.y < 0) b.vel.y = 0; }
        if (b.pos.y > MAX_Y) { b.pos.y = MAX_Y; if (b.vel.y > 0) b.vel.y = 0; }
        for (const isl of islands) {
          const dx = b.pos.x - isl.cx;
          const dz = b.pos.z - isl.cz;
          const d = Math.hypot(dx, dz);
          if (d < isl.r + 3 && d > 1e-4) {
            const k = (isl.r + 3) / d;
            b.pos.x = isl.cx + dx * k;
            b.pos.z = isl.cz + dz * k;
          }
          if (d < isl.r + 3 && b.pos.y < isl.topY + 5) {
            b.pos.y = isl.topY + 5;
          }
        }
        if (b.pos.y > 4 && b.pos.y < 13.5 && hr > 33 && hr < 47) b.pos.y = 13.5;

        // maneuvering drives flap amplitude
        const accLen = b.acc.length();
        b.accSmooth += (accLen - b.accSmooth) * Math.min(1, 3 * dt);
        const maneuver = THREE.MathUtils.clamp(b.accSmooth / 10, 0, 1);
        b.flapAmp = 0.45 + maneuver * 0.55;
        b.flap += dt * b.flapFreq;
      }

      // orientation from velocity
      const vx = b.vel.x;
      const vz = b.vel.z;
      if (vx * vx + vz * vz > 1e-6) {
        b.yaw = Math.atan2(vx, vz);
        b.pitch = -Math.atan2(b.vel.y, Math.hypot(vx, vz));
      }
    }

    // ---- write instance matrices (3 draws) ----
    for (let i = 0; i < BIRD_COUNT; i++) {
      const b = birds[i];
      _euler.set(b.pitch, b.yaw, 0);
      _quat.setFromEuler(_euler);
      _one.setScalar(b.scale);
      _mBody.compose(b.pos, _quat, _one);
      bodyMesh.setMatrixAt(i, _mBody);

      const flapAng = Math.sin(b.flap) * b.flapAmp;
      // right wing
      _mOff.makeTranslation(0.16 * b.scale, 0.1 * b.scale, 0.08 * b.scale);
      _mFlap.makeRotationZ(flapAng);
      _mWing.copy(_mBody).multiply(_mOff).multiply(_mFlap);
      wingMeshR.setMatrixAt(i, _mWing);
      // left wing (mirrored)
      _mOff.makeTranslation(-0.16 * b.scale, 0.1 * b.scale, 0.08 * b.scale);
      _mFlap.makeRotationZ(-flapAng);
      _mWing.copy(_mBody).multiply(_mOff).multiply(_mFlap);
      wingMeshL.setMatrixAt(i, _mWing);
    }
    bodyMesh.instanceMatrix.needsUpdate = true;
    wingMeshR.instanceMatrix.needsUpdate = true;
    wingMeshL.instanceMatrix.needsUpdate = true;
  }

  return {
    name: 'birds',
    update,
    list: [{ count: BIRD_COUNT, flocks: FLOCK_COUNT }],
    debug: () => {
      const modes = {};
      for (const b of birds) modes[b.mode] = (modes[b.mode] || 0) + 1;
      return { modes, roosting };
    },
  };
}