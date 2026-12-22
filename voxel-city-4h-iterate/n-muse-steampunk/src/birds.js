import * as THREE from 'three';
import { mulberry32, rand, clamp, palette } from './utils.js';

// 60 seagull-like birds in two flocks. Each bird is a Group holding a
// cone body + sphere head and two wing planes on pivots at the body, so
// flapping is a rotation about the pivot (not a translation). Motion is
// classic boids (separation / alignment / cohesion, flock-local only)
// plus a seek toward a moving anchor that circles above a spire /
// chimney / shipyard centre, altitude and island avoidance, a speed cap
// and roll into turns. All per-frame math reuses pooled temporaries.

const FLOCK_SIZES = [30, 30]; // 60 birds total
const MAX_SPEED = 14;
const MIN_SPEED = 6;
const MAX_FORCE = 22;
const MIN_ALTITUDE = 22.5; // hard floor, just above the y<22 avoidance bound
const PERCEPTION_RADIUS = 9;
const SEPARATION_RADIUS = 3.2;

// Anchor centres per flock: [spire, chimney, chimney] for the main
// island flock and [shipyard, shipyard, shipyard] for the east flock.
// The anchor orbits one centre at a time (dwelling ~24 s per centre)
// and the flock seeks it, so birds circle above spires/chimneys and
// the shipyard instead of flying in a straight line.
const FLOCK_ANCHORS = [
  { centres: [[0, 55, 0], [18, 40, -18], [-16, 38, 14]], radius: 26, speed: 0.14, phase: 0 },
  { centres: [[95, 27, 20], [82, 32, 34], [108, 32, 8]], radius: 20, speed: -0.11, phase: 2.1 },
];
const ANCHOR_DWELL = 24;

// Main / east / west island tops (from CONTRACT.md); birds steer
// outward and up when they stray inside an island's radius + margin.
const ISLAND_CENTRES = [
  { x: 0, z: 0, r: 55 },
  { x: 95, z: 20, r: 34 },
  { x: -95, z: -10, r: 32 },
];

// Pooled temporaries shared by every bird update (no per-frame allocation).
const _accel = new THREE.Vector3();
const _diff = new THREE.Vector3();
const _sep = new THREE.Vector3();
const _alignSum = new THREE.Vector3();
const _cohesionSum = new THREE.Vector3();
const _toAnchor = new THREE.Vector3();
const _desired = new THREE.Vector3();
const _steer = new THREE.Vector3();
const _prevDir = new THREE.Vector3();
const _newDir = new THREE.Vector3();
const _turn = new THREE.Vector3();
const _targetQuat = new THREE.Quaternion();
// Forward axis: the cone tip and wing span are built around +Z.
const _forwardRef = new THREE.Vector3(0, 0, 1);

export function buildBirds(scene, state) {
  const rng = mulberry32(20240517);
  const group = new THREE.Group();
  group.name = 'birds';

  // Shared geometry / materials: built once, reused by all 60 birds.
  const bodyGeo = new THREE.ConeGeometry(0.22, 0.85, 8);
  bodyGeo.rotateX(Math.PI / 2); // cone tip (+Y) -> forward (+Z)
  const headGeo = new THREE.SphereGeometry(0.14, 8, 6);
  const wingGeo = new THREE.PlaneGeometry(1.35, 0.42);
  wingGeo.rotateX(-Math.PI / 2); // lay flat in the XZ plane
  const bodyMat = new THREE.MeshStandardMaterial({
    color: palette.cream, roughness: 0.9, metalness: 0.0,
  });
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xf5efe0, roughness: 0.85, metalness: 0.0,
  });
  const wingMat = new THREE.MeshStandardMaterial({
    color: palette.creamDark, roughness: 0.9, metalness: 0.0, side: THREE.DoubleSide,
  });

  const flockAnchors = FLOCK_ANCHORS.map(() => new THREE.Vector3());
  const birds = [];
  const records = []; // parallel to birds: {group, vel, prevDir, heading, flock, ...}

  let flockStart = 0;
  for (let f = 0; f < FLOCK_SIZES.length; f++) {
    const def = FLOCK_ANCHORS[f];
    const home = def.centres[0];
    for (let i = 0; i < FLOCK_SIZES[f]; i++) {
      const bird = new THREE.Group();
      bird.name = `bird-${flockStart + i}`;

      const body = new THREE.Mesh(bodyGeo, bodyMat);
      bird.add(body);
      const head = new THREE.Mesh(headGeo, headMat);
      head.position.set(0, 0.07, 0.42);
      bird.add(head);

      // Wing pivots sit on the body; the plane is offset outward so
      // rotating the pivot sweeps the wing tip without translating it.
      const wingL = new THREE.Group();
      wingL.position.set(-0.12, 0.07, 0);
      const leftPlane = new THREE.Mesh(wingGeo, wingMat);
      leftPlane.position.set(-0.75, 0, 0);
      wingL.add(leftPlane);
      const wingR = new THREE.Group();
      wingR.position.set(0.12, 0.07, 0);
      const rightPlane = new THREE.Mesh(wingGeo, wingMat);
      rightPlane.position.set(0.75, 0, 0);
      wingR.add(rightPlane);
      bird.add(wingL, wingR);

      // Start scattered around the flock's home anchor, heading
      // tangentially so the flock is already circling on frame one.
      const a = rand(rng, 0, Math.PI * 2);
      const r = rand(rng, 6, 18);
      bird.position.set(home[0] + Math.cos(a) * r, home[1] + rand(rng, -4, 4), home[2] + Math.sin(a) * r);
      const vel = new THREE.Vector3(-Math.sin(a), rand(rng, -0.1, 0.1), Math.cos(a))
        .multiplyScalar(rand(rng, 8, 12));
      const prevDir = vel.clone().normalize();
      const heading = new THREE.Quaternion().setFromUnitVectors(_forwardRef, prevDir);

      const record = {
        group: bird,
        vel,
        prevDir,
        heading,
        flock: f,
        phase: rand(rng, 0, Math.PI * 2),
        freq: rand(rng, 7, 9.5),
        flapAmp: rand(rng, 0.6, 0.85),
        wingL, wingR,
      };
      // Expose the same fields directly on the Group so callers can
      // read birds[i].vel / .flock / .wingL etc. without a wrapper.
      bird.vel = vel;
      bird.flock = f;
      bird.phase = record.phase;
      bird.freq = record.freq;
      bird.wingL = wingL;
      bird.wingR = wingR;
      bird.body = body;
      bird.userData = { flock: f, phase: record.phase, freq: record.freq, wingL, wingR, prevDir, heading };

      group.add(bird);
      birds.push(bird);
      records.push(record);
    }
    flockStart += FLOCK_SIZES[f];
  }

  if (scene) scene.add(group);

  let elapsed = 0;

  function animate(dt, t) {
    if (dt === 0) return;
    elapsed += dt;
    const now = (typeof t === 'number' && Number.isFinite(t)) ? t : elapsed;

    // Moving anchors: circle above the current centre of each flock.
    for (let f = 0; f < FLOCK_ANCHORS.length; f++) {
      const def = FLOCK_ANCHORS[f];
      const idx = Math.floor(now / ANCHOR_DWELL + f) % def.centres.length;
      const c = def.centres[idx];
      const angle = now * def.speed + def.phase;
      flockAnchors[f].set(
        c[0] + Math.cos(angle) * def.radius,
        c[1] + Math.sin(now * 0.7 + def.phase) * 3.5,
        c[2] + Math.sin(angle) * def.radius,
      );
    }

    for (let i = 0; i < records.length; i++) {
      const rec = records[i];
      const pos = rec.group.position;
      const vel = rec.vel;
      const flock = rec.flock;

      _accel.set(0, 0, 0);
      _sep.set(0, 0, 0);
      _alignSum.set(0, 0, 0);
      _cohesionSum.set(0, 0, 0);
      const first = flock === 0 ? 0 : FLOCK_SIZES[0];
      const last = first + FLOCK_SIZES[flock];
      let neighbours = 0;

      for (let j = first; j < last; j++) {
        if (j === i) continue;
        const other = records[j];
        _diff.subVectors(pos, other.group.position);
        const distSq = _diff.lengthSq();
        if (distSq >= PERCEPTION_RADIUS * PERCEPTION_RADIUS || distSq < 1e-9) continue;
        const dist = Math.sqrt(distSq);
        neighbours++;
        _alignSum.add(other.vel);
        _cohesionSum.add(other.group.position);
        if (dist < SEPARATION_RADIUS) {
          // Push away, stronger the closer the neighbour is.
          _sep.addScaledVector(_diff, (1 - dist / SEPARATION_RADIUS) / dist);
        }
      }
      if (neighbours > 0) {
        _accel.addScaledVector(_sep, 18); // separation
        _alignSum.multiplyScalar(1 / neighbours);
        // Alignment: steer toward the flock's average heading.
        _steer.subVectors(_alignSum, vel);
        _accel.addScaledVector(_steer, 0.45);
        // Cohesion: steer toward the flock's centroid.
        _cohesionSum.multiplyScalar(1 / neighbours);
        _steer.subVectors(_cohesionSum, pos).normalize().multiplyScalar(MAX_SPEED);
        _steer.sub(vel);
        _accel.addScaledVector(_steer, 0.35);
      }

      // Seek the flock's moving anchor.
      _toAnchor.subVectors(flockAnchors[flock], pos);
      const anchorDist = _toAnchor.length();
      if (anchorDist > 1e-6) {
        _desired.copy(_toAnchor).multiplyScalar(MAX_SPEED / anchorDist);
        _steer.subVectors(_desired, vel);
        if (_steer.lengthSq() > MAX_FORCE * MAX_FORCE) _steer.setLength(MAX_FORCE);
        _accel.addScaledVector(_steer, 1.1);
      }

      // Stay above the islands: steer up hard as the floor approaches.
      if (pos.y < 30) _accel.y += (30 - pos.y) * 1.6;
      if (pos.y < 24) _accel.y += (24 - pos.y) * 4;
      if (pos.y > 72) _accel.y -= (pos.y - 72) * 1.2;

      // Steer up / out when inside an island's footprint + margin,
      // but only low down: birds circling the spire at y~55 are well
      // clear of the island top and must not be pushed off their anchor.
      const lowFactor = clamp((34 - pos.y) / 10, 0, 1);
      if (lowFactor > 0) {
        for (let k = 0; k < ISLAND_CENTRES.length; k++) {
          const isl = ISLAND_CENTRES[k];
          const dx = pos.x - isl.x;
          const dz = pos.z - isl.z;
          const d = Math.hypot(dx, dz);
          const avoidR = isl.r + 10;
          if (d < avoidR && d > 1e-6) {
            const strength = (avoidR - d) / avoidR * lowFactor;
            _accel.x += (dx / d) * strength * 24;
            _accel.z += (dz / d) * strength * 24;
            _accel.y += strength * 9;
          }
        }
      }

      vel.addScaledVector(_accel, dt);
      const speed = vel.length();
      if (speed > MAX_SPEED) vel.multiplyScalar(MAX_SPEED / speed);
      else if (speed < MIN_SPEED && speed > 1e-6) vel.multiplyScalar(MIN_SPEED / speed);

      pos.addScaledVector(vel, dt);
      if (pos.y < MIN_ALTITUDE) {
        pos.y = MIN_ALTITUDE;
        if (vel.y < 0) vel.y = 0;
      }

      // Orient along velocity (forward = +Z), smoothed via quaternion
      // slerp so heading changes never snap.
      _newDir.copy(vel).normalize();
      _targetQuat.setFromUnitVectors(_forwardRef, _newDir);
      rec.heading.slerp(_targetQuat, clamp(1 - Math.exp(-8 * dt), 0, 1));
      rec.group.quaternion.copy(rec.heading);

      // Bank into the turn: cross(prev, new) points down when turning
      // right (right-hand rule), so negate it to roll into the turn.
      _prevDir.copy(rec.prevDir);
      _turn.crossVectors(_prevDir, _newDir);
      const bank = clamp(-_turn.y * (1 / Math.max(dt, 1e-4)) * 0.08, -0.65, 0.65);
      if (bank !== 0) rec.group.rotateZ(bank);
      rec.prevDir.copy(_newDir);

      // Flap: mirrored pivots, phase/frequency/amp are per-bird.
      const flap = Math.sin(now * rec.freq + rec.phase) * rec.flapAmp;
      rec.wingR.rotation.z = flap;
      rec.wingL.rotation.z = -flap;
    }
  }

  return { group, animate, birds };
}

export default buildBirds;
