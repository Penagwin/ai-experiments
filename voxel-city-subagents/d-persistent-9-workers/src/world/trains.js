// Aurelia rail — elevated rail network, nine stations, signals and live
// 6-train simulation. Public entry point: createTrainSystem(scene, options).
//
// Static infrastructure is merged into 5 draw calls (structure, rail metal,
// glow, name signs, signal lamps); rolling stock uses 10 meshes per train.

import * as THREE from 'three';
import { clamp } from '../shared/utils.js';
import { TRAFFIC, TRAIN_SPEC } from './trains/config.js';
import { TrafficController } from './trains/traffic.js';
import { buildInfrastructure } from './trains/buildInfrastructure.js';
import { createFleet } from './trains/buildTrains.js';

const ACTIVE_GREEN = new THREE.Color(0.08, 1.6, 0.55);
const ACTIVE_RED = new THREE.Color(1.5, 0.05, 0.04);
const DIM_GREEN = new THREE.Color(0x143326);
const DIM_RED = new THREE.Color(0x351717);

function buildSignalLamps(infra, group) {
  const count = infra.lampSpecs.length;
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const material = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.name = 'signalLamps';
  mesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  mesh.frustumCulled = false;
  mesh.castShadow = false;
  mesh.receiveShadow = false;

  const dummy = new THREE.Object3D();
  const basisMat = new THREE.Matrix4();
  const r = new THREE.Vector3();
  const u = new THREE.Vector3();
  const f = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const map = new Map();
  const off = new THREE.Color(0x202020);

  infra.lampSpecs.forEach((spec, i) => {
    r.set(spec.basis.right[0], spec.basis.right[1], spec.basis.right[2]);
    u.set(spec.basis.up[0], spec.basis.up[1], spec.basis.up[2]);
    f.set(spec.basis.fwd[0], spec.basis.fwd[1], spec.basis.fwd[2]);
    basisMat.makeBasis(r, u, f);
    q.setFromRotationMatrix(basisMat);
    dummy.position.set(spec.position[0], spec.position[1], spec.position[2]);
    dummy.quaternion.copy(q);
    dummy.scale.set(spec.scale[0], spec.scale[1], spec.scale[2]);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i, off);
    if (!map.has(spec.signalId)) map.set(spec.signalId, { red: [], green: [] });
    map.get(spec.signalId)[spec.kind].push(i);
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
  group.add(mesh);
  return { mesh, map };
}

export function createTrainSystem(scene, options = {}) {
  const group = new THREE.Group();
  group.name = 'railSystem';
  if (scene && typeof scene.add === 'function') scene.add(group);

  const controller = new TrafficController();
  const infra = buildInfrastructure();

  const structureMaterial = new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.78, metalness: 0.12,
  });
  const railMaterial = new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.34, metalness: 0.7,
  });
  const glowMaterial = new THREE.MeshBasicMaterial({ vertexColors: true });
  const signMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
  if (infra.signAtlas) {
    signMaterial.map = infra.signAtlas;
  } else {
    signMaterial.color.setHex(0x9fb7d4);
  }

  const structureMesh = new THREE.Mesh(infra.structureGeometry, structureMaterial);
  structureMesh.name = 'railStructure';
  structureMesh.castShadow = true;
  structureMesh.receiveShadow = true;

  const railMesh = new THREE.Mesh(infra.railGeometry, railMaterial);
  railMesh.name = 'railMetal';
  railMesh.castShadow = true;
  railMesh.receiveShadow = true;

  const glowMesh = new THREE.Mesh(infra.glowGeometry, glowMaterial);
  glowMesh.name = 'railGlow';
  glowMesh.castShadow = false;
  glowMesh.receiveShadow = false;

  const signMesh = new THREE.Mesh(infra.signGeometry, signMaterial);
  signMesh.name = 'stationSigns';
  signMesh.castShadow = false;
  signMesh.receiveShadow = false;

  group.add(structureMesh, railMesh, glowMesh, signMesh);

  const signalLamps = buildSignalLamps(infra, group);
  const fleet = createFleet(group, controller);

  const lastSignal = new Map();
  function updateSignalLamps(force = false) {
    const views = controller.getSignals();
    let any = false;
    for (const s of views) {
      if (!force && lastSignal.get(s.id) === s.clear) continue;
      lastSignal.set(s.id, s.clear);
      const entry = signalLamps.map.get(s.id);
      if (!entry) continue;
      for (const i of entry.red) signalLamps.mesh.setColorAt(i, s.clear ? DIM_RED : ACTIVE_RED);
      for (const i of entry.green) signalLamps.mesh.setColorAt(i, s.clear ? ACTIVE_GREEN : DIM_GREEN);
      any = true;
    }
    if (any && signalLamps.mesh.instanceColor) signalLamps.mesh.instanceColor.needsUpdate = true;
  }
  updateSignalLamps(true);

  let paused = false;
  let accumulator = 0;

  function applyEnvironment(env, elapsed) {
    const lightsOn = env && Number.isFinite(env.lightsOn)
      ? clamp(env.lightsOn, 0, 1)
      : 0.8;
    const gm = 0.45 + 1.35 * lightsOn;
    glowMaterial.color.setRGB(gm, gm, gm);
    const sm = 0.72 + 0.42 * lightsOn;
    signMaterial.color.setRGB(sm, sm, sm);
    fleet.update(lightsOn, elapsed);
  }

  function update(dt, elapsed, env) {
    const raw = paused ? 0 : (Number.isFinite(dt) ? clamp(dt, 0, TRAFFIC.maxFrameDt) : 0);
    if (raw > 0) {
      accumulator += raw;
      let steps = 0;
      while (accumulator + 1e-12 >= TRAFFIC.fixedDt && steps < TRAFFIC.maxSubsteps) {
        accumulator -= TRAFFIC.fixedDt;
        if (accumulator < 1e-9) accumulator = 0;
        controller.step(TRAFFIC.fixedDt);
        steps++;
      }
      if (steps >= TRAFFIC.maxSubsteps) accumulator = 0;
    }
    controller.syncViews();
    updateSignalLamps();
    applyEnvironment(env, Number.isFinite(elapsed) ? elapsed : 0);
  }

  function setPaused(value) {
    paused = !!value;
    if (paused) accumulator = 0;
  }

  // Initial visual + light state so the system looks correct before update().
  applyEnvironment(null, 0);

  const staticStats = infra.stats;
  const drawCallsApprox = 4 + 1 + fleet.trains.length * 10; // static 4 + signals 1 + 10 per train
  const triangles = staticStats.triangles + (fleet.trains.length * 4 * 1200);

  function getStats() {
    const base = controller.getStats();
    return {
      ...base,
      paused,
      drawCallsApprox,
      railDrawCalls: 5,
      trainDrawCalls: fleet.trains.length * 10,
      railTriangles: staticStats.triangles,
      signalLamps: staticStats.lampInstances,
    };
  }

  return {
    group,
    update,
    getTrains: () => controller.getTrains(),
    getSignals: () => controller.getSignals(),
    getStations: () => controller.getStations(),
    getStats,
    setPaused,
  };
}

export default createTrainSystem;
