import * as THREE from 'three';
import { Path3 } from '../core/math.js';

const GRID = [-30, -18, -6, 6, 18, 30];
function nearStreet(x, z) {
  if (Math.abs(x) > 39 || Math.abs(z) > 39) return false;
  for (const g of GRID) {
    if (Math.abs(x - g) <= 2.6 && Math.abs(z) <= 38) return true;
    if (Math.abs(z - g) <= 2.6 && Math.abs(x) <= 38) return true;
  }
  return false;
}

/**
 * Builds all rail infrastructure: viaduct decks (voxels), piers, the truss
 * bridge to the industrial island, sleepers + rails (instanced), and returns
 * Path3 objects + key station positions for the train simulation.
 */
export function buildRailNetwork(world, city) {
  const R = city.rail;
  const UP = new THREE.Vector3(0, 1, 0);

  const ringPath = new Path3(R.ringPoints, { closed: true, step: 1 });

  const fpRaw = R.freightPoints.filter((p, i, a) => i === 0 || p.distanceTo(a[i - 1]) > 0.6);
  const bridgePath = new Path3(R.bridgePoints, { step: 0.7, fillet: 3 });
  const freightPath = new Path3(fpRaw, { step: 0.7, fillet: 5 });

  const deckCol = new THREE.Color(0x57524b);
  const deckCol2 = new THREE.Color(0x4c4741);
  const stoneCol = new THREE.Color(0x6e675e);
  const ironCol = new THREE.Color(0x3c3c42);

  const tmpP = new THREE.Vector3(), tmpT = new THREE.Vector3(), tmpL = new THREE.Vector3();

  // ---- deck ----
  function layDeckSingle(path, from, to) {
    for (let s = from; s <= to; s += 0.55) {
      path.pointAt(s, tmpP);
      path.tangentAt(s, tmpT);
      tmpL.crossVectors(UP, tmpT).normalize();
      const col = (Math.round(s * 2) % 3 === 0) ? deckCol2 : deckCol;
      for (let k = -2; k <= 2; k++) {
        const x = Math.round(tmpP.x + tmpL.x * k);
        const z = Math.round(tmpP.z + tmpL.z * k);
        world.set(x, 5, z, col);
      }
    }
  }

  layDeckSingle(ringPath, 0, ringPath.length);
  layDeckSingle(bridgePath, 0, bridgePath.length);
  layDeckSingle(freightPath, 0, freightPath.length);

  // ---- piers under ring (skip streets) ----
  for (let s = 2; s < ringPath.length; s += 7) {
    ringPath.pointAt(s, tmpP);
    if (nearStreet(tmpP.x, tmpP.z)) continue;
    const px = Math.round(tmpP.x), pz = Math.round(tmpP.z);
    for (let y = 0; y <= 4; y++) {
      world.set(px, y, pz, stoneCol);
      world.set(px + 1, y, pz, stoneCol);
      world.set(px, y, pz + 1, stoneCol);
      world.set(px + 1, y, pz + 1, stoneCol);
    }
  }
  // piers under bridge island-approach sections + freight path on islands
  function pierFor(path, s, maxR) {
    path.pointAt(s, tmpP);
    if (maxR && tmpP.length() > maxR) return;
    if (nearStreet(tmpP.x, tmpP.z)) return;
    const px = Math.round(tmpP.x), pz = Math.round(tmpP.z);
    for (let y = 0; y <= 4; y++) {
      world.set(px, y, pz, stoneCol);
      world.set(px + 1, y, pz, stoneCol);
      world.set(px, y, pz + 1, stoneCol);
      world.set(px + 1, y, pz + 1, stoneCol);
    }
  }
  for (let s = 2; s < bridgePath.length; s += 6) pierFor(bridgePath, s, 48);
  for (let s = 2; s < freightPath.length; s += 6) {
    freightPath.pointAt(s, tmpP);
    const dInd = Math.hypot(tmpP.x + 96, tmpP.z - 40);
    if (dInd < 26 || tmpP.length() < 46) pierFor(freightPath, s, 0);
  }

  // ---- truss bridge between the outlying spans ----
  {
    const indC = new THREE.Vector3(-96, 0, 40);
    let sA = -1, sB = -1;
    for (let s = 0; s <= bridgePath.length; s += 0.5) {
      bridgePath.pointAt(s, tmpP);
      const dMain = Math.hypot(tmpP.x, tmpP.z);
      const dInd = Math.hypot(tmpP.x - indC.x, tmpP.z - indC.z);
      if (sA < 0 && dMain > 47.5) sA = s;
      if (dInd < 25) sB = s;
    }
    if (sA >= 0 && sB > sA) {
      const BOT = 1; // bottom chord voxel y
      let flip = false;
      let prev = null;
      for (let s = sA; s <= sB + 0.01; s += 2.4) {
        const ss = Math.min(s, sB);
        bridgePath.pointAt(ss, tmpP);
        const px = Math.round(tmpP.x), pz = Math.round(tmpP.z);
        // post
        for (let y = BOT; y <= 4; y++) world.set(px, y, pz, ironCol);
        if (prev) {
          // diagonal brace (alternating) + bottom chord segment
          const x0 = prev.px, z0 = prev.pz;
          const y0 = flip ? BOT : 4, y1 = flip ? 4 : BOT;
          const steps = Math.max(Math.abs(px - x0), Math.abs(pz - z0), Math.abs(y1 - y0), 1);
          for (let i = 1; i <= steps; i++) {
            const t = i / steps;
            world.set(
              Math.round(x0 + (px - x0) * t),
              Math.round(y0 + (y1 - y0) * t),
              Math.round(z0 + (pz - z0) * t),
              ironCol
            );
          }
          // bottom chord
          const csteps = Math.max(Math.abs(px - x0), Math.abs(pz - z0), 1);
          for (let i = 1; i <= csteps; i++) {
            const t = i / csteps;
            world.set(Math.round(x0 + (px - x0) * t), BOT, Math.round(z0 + (pz - z0) * t), ironCol);
          }
        }
        prev = { px, pz };
        flip = !flip;
        if (ss >= sB) break;
      }
      // abutments at both ends
      for (const sEnd of [sA, sB]) {
        bridgePath.pointAt(sEnd, tmpP);
        const px = Math.round(tmpP.x), pz = Math.round(tmpP.z);
        for (let y = -6; y <= 4; y++) {
          for (let dx = -1; dx <= 1; dx++)
            for (let dz = -1; dz <= 1; dz++)
              world.set(px + dx, y, pz + dz, stoneCol);
        }
      }
    }
  }

  // ---- occupied-point index (to avoid duplicate sleepers at junctions) ----
  const occupied = new Set();
  function markPath(path, stepSize) {
    for (let s = 0; s < path.length; s += stepSize) {
      path.pointAt(s, tmpP);
      occupied.add(Math.round(tmpP.x) + ',' + Math.round(tmpP.z));
    }
  }
  markPath(ringPath, 0.9);
  markPath(bridgePath, 0.9);

  // ---- sleepers + rails (instanced) ----
  const sleeperXf = [], railPos = [], railQuat = [];
  const mBasis = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const zAxis = new THREE.Vector3();
  const one = new THREE.Vector3(1, 1, 1);

  function addTrack(path, skipOccupied) {
    for (let s = 0.4; s < path.length - 0.2; s += 1.15) {
      path.pointAt(s, tmpP);
      path.tangentAt(s, tmpT);
      if (skipOccupied && occupied.has(Math.round(tmpP.x) + ',' + Math.round(tmpP.z))) continue;
      tmpL.crossVectors(tmpT, UP).normalize();
      zAxis.crossVectors(tmpT, tmpL).normalize();
      mBasis.makeBasis(tmpT, UP, zAxis);
      q.setFromRotationMatrix(mBasis);
      sleeperXf.push({ p: new THREE.Vector3(tmpP.x, tmpP.y - 0.91, tmpP.z), q: q.clone() });
      for (const side of [-0.78, 0.78]) {
        railPos.push(new THREE.Vector3().copy(tmpP).addScaledVector(tmpL, side).add(new THREE.Vector3(0, -0.72, 0)));
        railQuat.push(q.clone());
      }
    }
  }
  addTrack(ringPath, false);
  addTrack(bridgePath, true);
  addTrack(freightPath, true);

  // ---- marshalling yard (Cinderbank end): 4 parallel stubs + throat fan ----
  // Deck/piers are laid by city.js; here we only add sleepers, rails and buffers.
  if (city.yard) {
    const vd = city.yard;
    const Y = R.railY;
    for (const z of vd.stubZ) {
      addTrack(new Path3([
        new THREE.Vector3(vd.stubX0, Y, z),
        new THREE.Vector3(vd.stubX1, Y, z),
      ], { step: 0.7 }), false);
    }
    for (const z of vd.stubZ) { // fan from the approach to every stub head
      addTrack(new Path3([
        new THREE.Vector3(vd.throatFrom[0], Y, vd.throatFrom[1]),
        new THREE.Vector3(vd.throatToX, Y, z),
      ], { step: 0.7 }), false);
    }
    // buffer stops at the west (dead) ends of the stubs
    for (const z of vd.stubZ) {
      const bx = vd.bufferX;
      world.box(bx - 1, 6, z - 1, bx + 1, 7, z + 1, ironCol);
      world.set(bx, 8, z, new THREE.Color(0x8a3d2f));
    }
  }

  const sleeperGeo = new THREE.BoxGeometry(0.55, 0.18, 2.3);
  const sleeperMat = new THREE.MeshLambertMaterial({ color: 0x4a3a28 });
  const sleepers = new THREE.InstancedMesh(sleeperGeo, sleeperMat, sleeperXf.length);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < sleeperXf.length; i++) {
    m4.compose(sleeperXf[i].p, sleeperXf[i].q, one);
    sleepers.setMatrixAt(i, m4);
  }
  sleepers.instanceMatrix.needsUpdate = true;
  sleepers.castShadow = true; sleepers.receiveShadow = true;
  world.scene.add(sleepers);

  const railGeo = new THREE.BoxGeometry(1.3, 0.2, 0.14);
  const railMat = new THREE.MeshLambertMaterial({ color: 0x6a6a72 });
  const rails = new THREE.InstancedMesh(railGeo, railMat, railPos.length);
  for (let i = 0; i < railPos.length; i++) {
    m4.compose(railPos[i], railQuat[i], one);
    rails.setMatrixAt(i, m4);
  }
  rails.instanceMatrix.needsUpdate = true;
  rails.castShadow = true;
  world.scene.add(rails);

  // ---- buffer stops at freight ends ----
  for (const [sEnd, dirSign] of [[0.6, 1], [freightPath.length - 0.6, -1]]) {
    freightPath.pointAt(sEnd, tmpP);
    freightPath.tangentAt(sEnd, tmpT);
    tmpT.multiplyScalar(dirSign);
    const bx = Math.round(tmpP.x + tmpT.x * 1.2), bz = Math.round(tmpP.z + tmpT.z * 1.2);
    world.box(bx - 1, 6, bz - 1, bx + 1, 7, bz + 1, ironCol);
    world.set(bx, 8, bz, new THREE.Color(0x8a3d2f));
    void dirSign;
  }

  // ---- key positions ----
  function nearestS(path, target) {
    let best = 0, bd = 1e9;
    const p = new THREE.Vector3();
    for (let s = 0; s < path.length; s += 0.4) {
      path.pointAt(s, p);
      const d = p.distanceToSquared(target);
      if (d < bd) { bd = d; best = s; }
    }
    return best;
  }
  const junctionS = nearestS(ringPath, R.junction);
  const stationS = R.stations.map(st => {
    const a = st.angle * Math.PI / 180;
    return nearestS(ringPath, new THREE.Vector3(Math.cos(a) * R.ringRadius, R.railY, Math.sin(a) * R.ringRadius));
  });

  return {
    ringPath, bridgePath, freightPath,
    junctionS, stationS,
    freightYardS: 0.6,
    freightStationS: freightPath.length - 2,
    sleeperCount: sleeperXf.length,
  };
}