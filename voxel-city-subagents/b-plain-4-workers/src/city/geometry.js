// Assembles the city geometry batches into THREE meshes and owns the dynamic
// accents (spire beacon, orbit rings, blinking warning lights, billboard shimmer).

import * as THREE from 'three';
import { VoxelBatch, glow } from '../core/voxel.js';
import { PALETTE } from '../core/layout.js';
import { TAU, clamp } from '../core/utils.js';
import { buildIslands, buildBasins, buildProps } from './land.js';
import { buildSpireAndBuildings } from './architecture.js';

const Y_AXIS = new THREE.Vector3(0, 1, 0);
const BEACON_Y = 73.6;
const BEACON_TOP = BEACON_Y + 0.95; // 74.55
const SATELLITE_CAP = 12.2;
const INNER_CAP = 42;
const OUTER_CAP = 24;
const SPIRE_ABOVE_50_RADIUS = 8.5;
const RING_LIMIT = 11.5;

function makeOrbitRing(radius, y, segments, bodyColor, lampColor, seed, lamps) {
  const batch = new VoxelBatch({ seed, faceShade: false });
  const quat = new THREE.Quaternion();
  const segLen = ((TAU * radius) / segments) * 1.12;
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * TAU;
    quat.setFromAxisAngle(Y_AXIS, -a);
    batch.addOrientedBox([Math.cos(a) * radius, y, Math.sin(a) * radius], [0.22, 0.22, segLen], bodyColor, quat, {
      seed: seed + i,
    });
  }
  let maxRadius = radius + 0.12;
  for (let k = 0; k < lamps; k++) {
    const a = (k / lamps) * TAU + 0.4;
    const px = Math.cos(a) * radius;
    const pz = Math.sin(a) * radius;
    batch.addOrientedBox([px, y, pz], [0.42, 0.42, 0.42], lampColor, quat, { seed: seed + 50 + k });
    batch.addBox(px, y + 0.24, pz, 0.28, 0.16, 0.28, lampColor, { seed: seed + 70 + k });
    maxRadius = Math.max(maxRadius, radius + 0.3);
  }
  const mesh = batch.build({ basic: true, name: 'city-orbit-ring' });
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return { mesh, boxCount: batch.boxCount, maxRadius, radius };
}

function makeBeacon() {
  const batch = new VoxelBatch({ seed: 909, faceShade: false });
  const core = glow('#ffd27a', 2.25);
  const hot = glow('#ff9a5c', 2.1);
  const white = glow('#fff1e4', 1.85);
  batch.addBox(0, -0.65, 0, 1.3, 1.3, 1.3, core, { seed: 9101 });
  batch.addBox(0, -0.35, 0, 1.7, 0.7, 1.7, hot, { seed: 9102 });
  batch.addBox(0, -0.12, 0, 2.1, 0.24, 0.24, white, { seed: 9103 });
  batch.addBox(0, -0.12, 0, 0.24, 0.24, 2.1, white, { seed: 9104 });
  batch.addBox(0, -0.8, 0, 0.24, 1.75, 0.24, hot, { seed: 9105 });
  batch.addBox(0, 0.45, 0, 0.5, 0.5, 0.5, white, { seed: 9106 });
  const mesh = batch.build({ basic: true, name: 'city-beacon' });
  mesh.position.set(0, BEACON_Y, 0);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return { mesh, mat: mesh.material, boxCount: batch.boxCount };
}

export function buildCityGeometry(plan) {
  const ctx = {
    rock: new VoxelBatch({ seed: 101 }),
    lit: new VoxelBatch({ seed: 102 }),
    foliage: new VoxelBatch({ seed: 103 }),
    water: new VoxelBatch({ seed: 104 }),
    window: new VoxelBatch({ seed: 105, faceShade: false }),
    neon: new VoxelBatch({ seed: 106, faceShade: false }),
    warn: [
      new VoxelBatch({ seed: 201, faceShade: false }),
      new VoxelBatch({ seed: 202, faceShade: false }),
      new VoxelBatch({ seed: 203, faceShade: false }),
    ],
    windowCount: 0,
    counts: { trees: 0, lamps: 0, benches: 0, planters: 0, crates: 0, billboards: 0 },
    billboards: [],
    groupExtras: [],
    violations: [],
    maxTops: { inner: 0, outer: 0, satellite: 0, spire: 0 },
    spireTop: 0,
    maxAbove50: 0,
  };

  buildIslands(ctx, plan);
  buildBasins(ctx, plan);
  buildProps(ctx, plan);
  buildSpireAndBuildings(ctx, plan);

  const root = new THREE.Group();
  root.name = 'city-visuals';

  // --- Static batches ---
  const rockMesh = ctx.rock.build({
    name: 'city-rock',
    roughness: 0.94,
    metalness: 0.03,
    castShadow: true,
    receiveShadow: true,
  });
  root.add(rockMesh);

  const litMesh = ctx.lit.build({
    name: 'city-structures',
    roughness: 0.78,
    metalness: 0.07,
    castShadow: true,
    receiveShadow: true,
  });
  root.add(litMesh);

  const foliageMesh = ctx.foliage.build({
    name: 'city-foliage',
    roughness: 0.9,
    metalness: 0.0,
    castShadow: true,
    receiveShadow: true,
  });
  root.add(foliageMesh);

  const waterMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.16,
    metalness: 0.3,
    emissive: new THREE.Color('#0e4a5a'),
    emissiveIntensity: 0.32,
  });
  const waterMesh = ctx.water.build({
    name: 'city-water',
    material: waterMat,
    castShadow: false,
    receiveShadow: true,
  });
  root.add(waterMesh);

  const windowsMesh = ctx.window.build({ basic: true, name: 'city-windows' });
  root.add(windowsMesh);

  const neonMesh = ctx.neon.build({ basic: true, name: 'city-neon' });
  root.add(neonMesh);

  // --- Blinking aviation warning lights (3 phase groups) ---
  const warningMats = [];
  for (let i = 0; i < ctx.warn.length; i++) {
    if (ctx.warn[i].boxCount === 0) continue;
    const mesh = ctx.warn[i].build({ basic: true, name: `city-warning-${i}` });
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    warningMats.push(mesh.material);
    root.add(mesh);
  }

  // --- Orbit rings around the spire ---
  const ringA = makeOrbitRing(9.75, 54.6, 40, glow(PALETTE.neonCyan, 1.8), glow(PALETTE.windowWarm, 1.7), 9200, 4);
  const ringB = makeOrbitRing(10.35, 59.2, 44, glow(PALETTE.windowWarm, 1.45), glow(PALETTE.neonPink, 2.5), 9300, 4);
  root.add(ringA.mesh);
  root.add(ringB.mesh);
  ringA.mesh.rotation.y = 0.4;
  ringB.mesh.rotation.y = 1.1;
  if (ringA.maxRadius > RING_LIMIT || ringB.maxRadius > RING_LIMIT) {
    ctx.violations.push('orbit ring exceeds r < 11.5');
  }
  if (ringA.maxRadius > 10.8 || ringB.maxRadius > 10.8) {
    ctx.violations.push('orbit ring outer extent exceeds 10.8');
  }
  if (ringA.radius < 9.2 || ringA.radius > 10.8 || ringB.radius < 9.2 || ringB.radius > 10.8) {
    ctx.violations.push('orbit ring radius outside 9.2..10.8');
  }

  // --- Beacon ---
  const beacon = makeBeacon();
  root.add(beacon.mesh);

  // --- Text planes (billboards) ---
  for (const extra of ctx.groupExtras) {
    if (extra.isMesh) {
      extra.castShadow = false;
      extra.receiveShadow = false;
      root.add(extra);
    }
  }

  // --- Final self checks ---
  if (ctx.maxTops.inner > INNER_CAP + 1e-6) {
    ctx.violations.push(`inner building top ${ctx.maxTops.inner.toFixed(2)} > ${INNER_CAP}`);
  }
  if (ctx.maxTops.outer > OUTER_CAP + 1e-6) {
    ctx.violations.push(`outer building top ${ctx.maxTops.outer.toFixed(2)} > ${OUTER_CAP}`);
  }
  if (ctx.maxTops.satellite > SATELLITE_CAP + 1e-6) {
    ctx.violations.push(`satellite building top ${ctx.maxTops.satellite.toFixed(2)} > ${SATELLITE_CAP}`);
  }
  if (ctx.maxAbove50 > SPIRE_ABOVE_50_RADIUS + 1e-6) {
    ctx.violations.push(`spire geometry above y=50 reaches r ${ctx.maxAbove50.toFixed(2)} > 8.5`);
  }
  const spireTopY = Math.max(ctx.spireTop, BEACON_TOP);
  if (spireTopY < 72 || spireTopY > 76) {
    ctx.violations.push(`spire top ${spireTopY.toFixed(2)} outside 72..76`);
  }

  // --- Stats ---
  const ringBoxes = ringA.boxCount + ringB.boxCount;
  const warnBoxes = ctx.warn.reduce((sum, b) => sum + b.boxCount, 0);
  const boxes =
    ctx.rock.boxCount +
    ctx.lit.boxCount +
    ctx.foliage.boxCount +
    ctx.water.boxCount +
    ctx.window.boxCount +
    ctx.neon.boxCount +
    ringBoxes +
    beacon.boxCount +
    warnBoxes;
  let drawCalls = 0;
  root.traverse((obj) => {
    if (obj.isMesh) drawCalls++;
  });

  const stats = {
    boxes,
    buildings: plan.buildings.length + 1,
    windows: ctx.windowCount,
    drawCalls,
    islands: 4,
    innerBuildings: plan.buildings.filter((b) => b.district === 'inner').length,
    outerBuildings: plan.buildings.filter((b) => b.district === 'outer').length,
    satelliteBuildings: plan.buildings.filter((b) => b.island !== 'central').length,
    trees: ctx.counts.trees,
    lamps: ctx.counts.lamps,
    planters: ctx.counts.planters,
    benches: ctx.counts.benches,
    crates: ctx.counts.crates,
    billboards: ctx.counts.billboards,
    orbitRings: 2,
    spireTopY,
  };

  const state = {
    spireTopY,
    maxSatelliteTop: ctx.maxTops.satellite,
    maxInnerTop: ctx.maxTops.inner,
    maxOuterTop: ctx.maxTops.outer,
    maxSpireAbove50Radius: ctx.maxAbove50,
    orbitRingRadii: [9.75, 10.35],
    beaconY: BEACON_Y,
  };

  const clock = { t: 0 };
  const update = (dt = 0, elapsed) => {
    if (!Number.isFinite(elapsed)) clock.t += Number.isFinite(dt) ? dt : 0;
    const t = Number.isFinite(elapsed) ? elapsed : clock.t;

    ringA.mesh.rotation.y = t * 0.3 + 0.4;
    ringB.mesh.rotation.y = -t * 0.22 + 1.1;

    const pulse = 0.5 + 0.5 * Math.sin(t * 2.1);
    beacon.mat.color.setScalar(0.78 + 0.42 * pulse + 0.06 * Math.sin(t * 5.3));
    beacon.mesh.scale.setScalar(0.94 + 0.1 * pulse);

    for (let i = 0; i < warningMats.length; i++) {
      const phase = i / Math.max(1, warningMats.length);
      const s = Math.max(0, Math.sin(t * (TAU / 1.7) + phase * TAU));
      const on = 0.16 + 1.1 * s * s * s;
      warningMats[i].color.setScalar(clamp(on, 0.1, 1.3));
    }
    for (let i = 0; i < ctx.billboards.length; i++) {
      const b = ctx.billboards[i];
      const k = b.base * (1 - b.amp * (0.5 + 0.5 * Math.sin(t * b.speed + b.phase)));
      b.mesh.material.color.setScalar(k);
    }
    waterMat.emissiveIntensity = 0.32 + 0.05 * Math.sin(t * 1.3);
  };

  return {
    root,
    stats,
    state,
    violations: ctx.violations,
    update,
  };
}
