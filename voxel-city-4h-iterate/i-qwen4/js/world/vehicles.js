// vehicles.js — zeppelins, a courier plane and a bird flock circling the
// island. Air lanes are keep-out bands agreed with clouds.js and islands.js:
//   zeppelins: radius 145..205, y 34..70
//   plane:     radius 95..125,  y 16..28 (below zeppelins, above rooftops)
//   birds:     radius 40..96,   y 46..72 (over the island only)
import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { makeRng, clamp, lerp, wrap01 } from '../util.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

function colored(geo, hex) {
  const c = new THREE.Color(hex);
  const n = geo.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return geo;
}

function zeppelinGeometry(envHex, stripeHex) {
  const parts = [];
  // envelope: stretched icosahedron, flat shaded
  const env = new THREE.IcosahedronGeometry(1, 1);
  env.scale(9.5, 3.1, 3.1);
  parts.push(colored(env, envHex));
  // stripe ring
  const ring = new THREE.CylinderGeometry(3.16, 3.16, 1.5, 10, 1, true);
  ring.rotateZ(Math.PI / 2);
  ring.translate(1.2, 0, 0);
  parts.push(colored(ring, stripeHex));
  // tail fins
  const finV = new THREE.BoxGeometry(2.6, 3.4, 0.24);
  finV.translate(-8.6, 0, 0);
  parts.push(colored(finV, stripeHex));
  const finH = new THREE.BoxGeometry(2.6, 0.24, 3.4);
  finH.translate(-8.6, 0, 0);
  parts.push(colored(finH, stripeHex));
  // nose cone accent
  const nose = new THREE.ConeGeometry(1.1, 2.2, 8);
  nose.rotateZ(-Math.PI / 2);
  nose.translate(10.2, 0, 0);
  parts.push(colored(nose, 0x2e3238));
  // gondola
  const gond = new THREE.BoxGeometry(4.6, 1.5, 1.7);
  gond.translate(0.6, -3.6, 0);
  parts.push(colored(gond, 0x3a3f46));
  const gondWin = new THREE.BoxGeometry(4.7, 0.5, 1.75);
  gondWin.translate(0.6, -3.5, 0);
  parts.push(colored(gondWin, 0xffe9b8));
  // fin pods
  for (const sx of [-1, 1]) {
    const pod = new THREE.CylinderGeometry(0.55, 0.55, 2.6, 8);
    pod.rotateZ(Math.PI / 2);
    pod.translate(-1.5, -3.4, sx * 2.4);
    parts.push(colored(pod, 0x2e3238));
  }
  const norm = parts.map((p) => (p.index ? p.toNonIndexed() : p));
  const merged = mergeGeometries(norm, false);
  norm.forEach((p) => p.dispose());
  return merged;
}

function planeGeometry() {
  const parts = [];
  const fus = new THREE.BoxGeometry(5.4, 1.1, 1.1);
  parts.push(colored(fus, 0xd8dde2));
  const wing = new THREE.BoxGeometry(1.7, 0.16, 7.6);
  wing.translate(0.3, 0.35, 0);
  parts.push(colored(wing, 0xc2c8ce));
  const tailV = new THREE.BoxGeometry(1.1, 1.5, 0.16);
  tailV.translate(-2.5, 0.9, 0);
  parts.push(colored(tailV, 0xd8433a));
  const tailH = new THREE.BoxGeometry(1.0, 0.14, 2.8);
  tailH.translate(-2.5, 0.3, 0);
  parts.push(colored(tailH, 0xc2c8ce));
  const canopy = new THREE.BoxGeometry(1.6, 0.5, 0.9);
  canopy.translate(1.2, 0.6, 0);
  parts.push(colored(canopy, 0x37627f));
  const prop = new THREE.BoxGeometry(0.12, 2.2, 0.3);
  prop.translate(2.85, 0, 0);
  parts.push(colored(prop, 0x22262c));
  const norm = parts.map((p) => (p.index ? p.toNonIndexed() : p));
  const merged = mergeGeometries(norm, false);
  norm.forEach((p) => p.dispose());
  return merged;
}

export function createVehicles(ctx) {
  const { scene, config } = ctx;
  const rng = makeRng(config.seed + 77);
  const group = new THREE.Group();
  group.name = 'vehicles';
  scene.add(group);

  const bodyMat = new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.55, metalness: 0.15, flatShading: true,
  });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });

  // ------------------------------------------------------------- zeppelins
  const zeps = [];
  const zeppelinDefs = [
    { r: 158, y: 42, speed: 0.030, phase: 0.4, dir: 1, bob: 2.2, env: 0xc8452e, stripe: 0xf2e8d8 },
    { r: 192, y: 62, speed: 0.021, phase: 3.4, dir: -1, bob: 3.0, env: 0x3a6ea8, stripe: 0xe8eef4 },
  ];
  const zeppelinGeos = [];
  for (const def of zeppelinDefs) {
    const geo = zeppelinGeometry(def.env, def.stripe);
    zeppelinGeos.push(geo);
    const mesh = new THREE.Mesh(geo, bodyMat);
    mesh.castShadow = true;
    const g = new THREE.Group();
    g.add(mesh);
    group.add(g);
    zeps.push({ def, g, angle: def.phase });
  }
  // nav strobes: one instanced mesh (2 per zeppelin: red port, green starboard)
  const strobeGeo = new THREE.BoxGeometry(0.34, 0.34, 0.34);
  const strobeMesh = new THREE.InstancedMesh(strobeGeo, glowMat, zeps.length * 2);
  strobeMesh.frustumCulled = false;
  strobeMesh.name = 'zep-strobes';
  group.add(strobeMesh);
  strobeMesh.setColorAt(0, new THREE.Color(2.2, 0.15, 0.1));
  strobeMesh.setColorAt(1, new THREE.Color(0.2, 2.0, 0.3));
  strobeMesh.setColorAt(2, new THREE.Color(2.2, 0.15, 0.1));
  strobeMesh.setColorAt(3, new THREE.Color(0.2, 2.0, 0.3));

  // ----------------------------------------------------------------- plane
  const planeGeo = planeGeometry();
  const planeMesh = new THREE.Mesh(planeGeo, bodyMat);
  planeMesh.castShadow = true;
  const plane = new THREE.Group();
  plane.add(planeMesh);
  group.add(plane);
  const planeState = { r: 108, y: 21, speed: 0.085, phase: 1.9 };
  const planeBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), glowMat.clone());
  planeBeacon.material.color.setRGB(2.0, 0.2, 0.15);
  planeBeacon.position.set(-2.5, 1.8, 0);
  plane.add(planeBeacon);

  // ----------------------------------------------------------------- birds
  const BIRD_COUNT = 42;
  const birdGeo = new THREE.BufferGeometry();
  // two triangles forming a chevron in the XZ plane (wings along Z)
  const v = new Float32Array([
    0, 0, 0, -0.5, 0, -1.1, -0.5, 0, 0,
    0, 0, 0, -0.5, 0, 0, -0.5, 0, 1.1,
  ]);
  birdGeo.setAttribute('position', new THREE.BufferAttribute(v, 3));
  const birdMat = new THREE.MeshBasicMaterial({ color: 0x1c2026, side: THREE.DoubleSide });
  const birds = new THREE.InstancedMesh(birdGeo, birdMat, BIRD_COUNT);
  birds.frustumCulled = false;
  birds.name = 'birds';
  group.add(birds);
  const birdState = [];
  // Lattice of orbit slots (6 altitude layers x 7 radii) with small jitter:
  // birds are flat chevrons, so any nonzero vertical gap makes intersection
  // impossible no matter how the phases drift.
  for (let layer = 0; layer < 6; layer++) {
    for (let slot = 0; slot < 7; slot++) {
      birdState.push({
        r: 44 + slot * 8 + rng.range(-1.0, 1.0),
        y: 48 + layer * 4.5 + rng.range(-0.5, 0.5),
        speed: rng.range(0.05, 0.11) * (rng.chance(0.5) ? 1 : -1),
        phase: rng.range(0, Math.PI * 2),
        flap: rng.range(6, 10),
        bobAmp: rng.range(0.4, 0.9),
        scale: rng.range(0.8, 1.5),
      });
    }
  }

  // scratch objects (no per-frame allocation)
  const _m = new THREE.Matrix4();
  const _q = new THREE.Quaternion();
  const _e = new THREE.Euler();
  const _p = new THREE.Vector3();
  const _s = new THREE.Vector3();
  const _t = new THREE.Vector3();
  const _up = new THREE.Vector3(0, 1, 0);

  function update(dt, elapsed, env) {
    // zeppelins: circular lanes with gentle bob and heading-aligned yaw
    for (let i = 0; i < zeps.length; i++) {
      const z = zeps[i];
      z.angle += z.def.speed * z.def.dir * dt;
      const a = z.angle;
      const x = Math.cos(a) * z.def.r;
      const zz = Math.sin(a) * z.def.r;
      const y = z.def.y + Math.sin(elapsed * 0.3 + z.def.phase) * z.def.bob;
      z.g.position.set(x, y, zz);
      // tangent direction of the circle
      const tx = -Math.sin(a) * z.def.dir;
      const tz = Math.cos(a) * z.def.dir;
      _e.set(0, Math.atan2(tx, tz), Math.sin(elapsed * 0.25 + z.def.phase) * 0.04);
      z.g.quaternion.setFromEuler(_e);
      // strobes: red port, green starboard, under the gondola
      z.g.updateMatrix();
      for (let sIdx = 0; sIdx < 2; sIdx++) {
        _p.set(0, -3.6, sIdx === 0 ? -1.0 : 1.0);
        _s.set(1, 1, 1);
        _m.compose(_p, _q.identity(), _s);
        _m.premultiply(z.g.matrix);
        strobeMesh.setMatrixAt(i * 2 + sIdx, _m);
      }
    }
    strobeMesh.instanceMatrix.needsUpdate = true;

    // plane: tighter, faster lane with banked turns
    planeState.phase += planeState.speed * dt;
    {
      const a = planeState.phase;
      const x = Math.cos(a) * planeState.r;
      const z = Math.sin(a) * planeState.r;
      const y = planeState.y + Math.sin(elapsed * 0.5) * 1.4;
      plane.position.set(x, y, z);
      const tx = -Math.sin(a), tz = Math.cos(a);
      _e.set(0, Math.atan2(tx, tz), -0.28); // banked into the turn
      plane.quaternion.setFromEuler(_e);
      const blink = Math.pow(Math.max(0, Math.sin(elapsed * 3.1)), 10);
      planeBeacon.material.color.setRGB(0.3 + blink * 2.0, 0.05 + blink * 0.2, 0.04 + blink * 0.15);
    }

    // birds: chevrons on circular paths, wing flap via roll oscillation
    for (let i = 0; i < BIRD_COUNT; i++) {
      const b = birdState[i];
      const a = b.phase + elapsed * b.speed;
      const x = Math.cos(a) * b.r;
      const z = Math.sin(a) * b.r;
      const y = b.y + Math.sin(elapsed * 0.7 + b.phase * 3) * b.bobAmp;
      _p.set(x, y, z);
      const tx = -Math.sin(a) * Math.sign(b.speed);
      const tz = Math.cos(a) * Math.sign(b.speed);
      _e.set(Math.sin(elapsed * b.flap + b.phase) * 0.55, Math.atan2(tx, tz), 0, 'YXZ');
      _q.setFromEuler(_e);
      _s.set(b.scale, b.scale, b.scale);
      _m.compose(_p, _q, _s);
      birds.setMatrixAt(i, _m);
    }
    birds.instanceMatrix.needsUpdate = true;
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
    zeppelinGeos.forEach((g) => g.dispose());
  }

  return { update, dispose };
}
