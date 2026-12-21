// clouds.js — cloud sea below the island + drifting voxel cloud clusters.
// Keep-outs respected: never inside radius 105 with y > -25 (city volume),
// never inside the zeppelin band (radius 140..210 AND y 30..75).
import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { makeRng } from '../util.js';

export function createClouds(ctx) {
  const { scene } = ctx;
  const rng = makeRng(4242);
  const group = new THREE.Group();
  group.name = 'clouds';
  scene.add(group);

  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 1,
    metalness: 0,
    emissive: 0x2a3550,
    emissiveIntensity: 0.07, // small floor so night never goes pure black
  });

  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const vPos = new THREE.Vector3();
  const vScale = new THREE.Vector3();
  const col = new THREE.Color();

  // ------------------------------------------------------------- cloud sea
  // Three concentric instanced rings rotating at slightly different speeds
  // for parallax drift. Puffs are flattened boxes, y around -55..-72.
  const seaRings = [];
  const rings = [
    { r0: 55, r1: 250, count: 260, speed: 0.0038 },
    { r0: 250, r1: 480, count: 300, speed: 0.0052 },
    { r0: 480, r1: 730, count: 340, speed: 0.0068 },
  ];
  for (const ring of rings) {
    const geo = new THREE.BoxGeometry(1, 1, 1);
    // two instances per puff: a wide base slab plus a smaller stacked bump,
    // so the sea reads as cumulus rather than flat tiles
    const mesh = new THREE.InstancedMesh(geo, cloudMat, ring.count * 2);
    mesh.frustumCulled = false;
    for (let i = 0; i < ring.count; i++) {
      const a = rng.range(0, Math.PI * 2);
      // density falls off with radius so the far edge melts into fog
      const rr = ring.r0 + (ring.r1 - ring.r0) * Math.pow(rng.range(0, 1), 0.72);
      const x = Math.cos(a) * rr;
      const z = Math.sin(a) * rr;
      const y = -56 - rng.range(0, 16) - Math.sin(rr * 0.02 + a * 3) * 3;
      const sx = rng.range(16, 42) * (0.7 + rr / 900);
      const sz = rng.range(16, 42) * (0.7 + rr / 900);
      const sy = rng.range(4, 9);
      vPos.set(x, y, z);
      vScale.set(sx, sy, sz);
      m4.compose(vPos, q, vScale);
      mesh.setMatrixAt(i * 2, m4);
      const shade = 0.72 + rng.range(0, 0.14);
      col.setRGB(shade * 0.96, shade * 0.98, Math.min(1, shade * 1.04));
      mesh.setColorAt(i * 2, col);
      // bump: narrower, slightly offset, sitting on top of the base
      const bsx = sx * rng.range(0.45, 0.7);
      const bsz = sz * rng.range(0.45, 0.7);
      const bsy = sy * rng.range(0.7, 1.1);
      vPos.set(
        x + rng.range(-0.18, 0.18) * sx,
        y + sy * 0.5 + bsy * 0.4,
        z + rng.range(-0.18, 0.18) * sz,
      );
      vScale.set(bsx, bsy, bsz);
      m4.compose(vPos, q, vScale);
      mesh.setMatrixAt(i * 2 + 1, m4);
      const shade2 = shade * rng.range(0.94, 1.06);
      col.setRGB(Math.min(1, shade2 * 0.96), Math.min(1, shade2 * 0.98), Math.min(1, shade2 * 1.04));
      mesh.setColorAt(i * 2 + 1, col);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    group.add(mesh);
    seaRings.push({ mesh, speed: ring.speed });
  }

  // -------------------------------------------------------- cloud clusters
  // Each cluster: a loose blob of puffs orbiting the island. Two kinds of
  // meshes: normal (no shadows) and shadow-casting (low, near the city).
  function makeClusterMesh(clusters, castShadow) {
    let total = 0;
    for (const c of clusters) total += c.puffCount;
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), cloudMat, total);
    mesh.frustumCulled = false;
    mesh.castShadow = castShadow;
    mesh.receiveShadow = false;
    let idx = 0;
    for (const c of clusters) {
      c.start = idx;
      for (let i = 0; i < c.puffCount; i++) {
        const shade = 0.88 + rng.range(0, 0.12);
        col.setRGB(shade * 0.97, shade * 0.98, Math.min(1, shade * 1.05));
        mesh.setColorAt(c.start + i, col);
      }
      idx += c.puffCount;
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    group.add(mesh);
    return mesh;
  }

  function puffBlob(count, spread, flat) {
    const puffs = [];
    for (let i = 0; i < count; i++) {
      puffs.push({
        ox: rng.range(-spread, spread),
        oy: rng.range(-spread * 0.35, spread * 0.35),
        oz: rng.range(-spread, spread),
        sx: rng.range(9, 20),
        sy: rng.range(4, 8) * flat,
        sz: rng.range(9, 20),
      });
    }
    return puffs;
  }

  // Mid-level clusters: outside the city volume, outside the zeppelin band.
  const midClusters = [];
  for (let i = 0; i < 10; i++) {
    const radius = rng.range(270, 460);
    midClusters.push({
      radius,
      y: rng.range(-6, 55),
      angle: rng.range(0, Math.PI * 2),
      angSpeed: rng.range(0.004, 0.011) * (i % 2 === 0 ? 1 : -1),
      bobAmp: rng.range(0.6, 1.6),
      bobFreq: rng.range(0.05, 0.12),
      phase: rng.range(0, Math.PI * 2),
      puffCount: 16,
      puffs: puffBlob(16, rng.range(8, 13), 1),
    });
  }
  // High wisps.
  for (let i = 0; i < 3; i++) {
    midClusters.push({
      radius: rng.range(170, 380),
      y: rng.range(95, 135),
      angle: rng.range(0, Math.PI * 2),
      angSpeed: rng.range(0.003, 0.008) * (i % 2 === 0 ? -1 : 1),
      bobAmp: rng.range(0.4, 1.0),
      bobFreq: rng.range(0.04, 0.09),
      phase: rng.range(0, Math.PI * 2),
      puffCount: 10,
      puffs: puffBlob(10, rng.range(10, 16), 0.55),
    });
  }
  // Two low clusters that drift cloud shadows over the city
  // (r 110..135 keeps them clear of the zeppelin band at r >= 140).
  const shadowClusters = [];
  for (let i = 0; i < 2; i++) {
    shadowClusters.push({
      radius: rng.range(112, 134),
      y: rng.range(52, 66),
      angle: rng.range(0, Math.PI * 2) + i * Math.PI,
      angSpeed: rng.range(0.006, 0.01) * (i === 0 ? 1 : -1),
      bobAmp: rng.range(0.5, 1.2),
      bobFreq: rng.range(0.05, 0.1),
      phase: rng.range(0, Math.PI * 2),
      puffCount: 18,
      puffs: puffBlob(18, rng.range(8, 12), 0.9),
    });
  }

  const midMesh = makeClusterMesh(midClusters, false);
  const shadowMesh = makeClusterMesh(shadowClusters, true);

  function updateClusters(mesh, clusters, dt, elapsed) {
    for (const c of clusters) {
      c.angle += c.angSpeed * dt;
      const cy = c.y + Math.sin(elapsed * c.bobFreq * Math.PI * 2 + c.phase) * c.bobAmp;
      const cx = Math.cos(c.angle) * c.radius;
      const cz = Math.sin(c.angle) * c.radius;
      for (let i = 0; i < c.puffCount; i++) {
        const p = c.puffs[i];
        vPos.set(cx + p.ox, cy + p.oy, cz + p.oz);
        vScale.set(p.sx, p.sy, p.sz);
        m4.compose(vPos, q, vScale);
        mesh.setMatrixAt(c.start + i, m4);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  // Seed initial matrices so the first frame is correct.
  updateClusters(midMesh, midClusters, 0, 0);
  updateClusters(shadowMesh, shadowClusters, 0, 0);

  // ---------------------------------------------------------------- update
  function update(dt, elapsed /*, env */) {
    for (const r of seaRings) r.mesh.rotation.y += r.speed * dt;
    updateClusters(midMesh, midClusters, dt, elapsed);
    updateClusters(shadowMesh, shadowClusters, dt, elapsed);
  }

  function dispose() {
    scene.remove(group);
    for (const r of seaRings) r.mesh.geometry.dispose();
    midMesh.geometry.dispose();
    shadowMesh.geometry.dispose();
    cloudMat.dispose();
  }

  return { update, dispose };
}