// Voxel train car models (one merged lit + glow template per line, instanced per car)
// and the per-frame fleet layout that follows the simulation.

import * as THREE from 'three';
import { VoxelBatch, glow } from '../core/voxel.js';

const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _forward = new THREE.Vector3();
const _mat = new THREE.Matrix4();
const _one = new THREE.Vector3(1, 1, 1);

function addSidePair(batch, x, yBottom, z, w, h, d, color, opts) {
  batch.addBox(x, yBottom, z, w, h, d, color, opts);
  batch.addBox(-x, yBottom, z, w, h, d, color, opts);
}

function buildCloudlineCar(line, lit, glowBatch) {
  const coral = line.color;
  const coralDark = '#c94e42';
  const ivory = '#f4e7d2';
  const cream = '#fff2df';
  const dark = '#242a45';
  const glass = '#18203a';
  const roof = '#333b5c';
  const roofPod = '#2a304f';
  const chassis = '#1c2036';
  const metal = '#6a7291';
  const warmWindow = glow('#ffd27a', 1.95);
  const warmDoor = glow('#ffe3b0', 1.55);
  const coolHead = glow('#e8f6ff', 2.9);
  const redTail = glow('#ff3348', 2.7);
  const destGlow = glow('#ffcf7a', 1.8);
  const underGlow = glow(line.glowColor, 1.85);
  const podGlow = glow('#ffd9a0', 1.25);

  // Main body shell
  lit.addBox(0, 0.28, 0, 2.38, 2.28, 3.82, coral, { jitter: 0.015, seed: 11 });
  lit.addBox(0, 0.34, 0, 2.44, 0.3, 3.84, ivory, { jitter: 0.015, seed: 13 });
  lit.addBox(0, 1.26, 0, 2.43, 0.08, 3.86, cream, { jitter: 0.012, seed: 17 });
  lit.addBox(0, 1.36, 0, 2.42, 0.72, 3.88, dark, { jitter: 0.012, seed: 19 });
  lit.addBox(0, 0.2, 0, 2.3, 0.12, 3.7, coralDark, { jitter: 0.02, seed: 21 });
  lit.addBox(0, 0.14, 0, 2.06, 0.18, 4.05, chassis, { jitter: 0.02, seed: 23 });

  // Stepped nose and tail + windscreens / lamps
  for (const dir of [1, -1]) {
    const zc = (v) => dir * v;
    lit.addBox(0, 0.28, zc(2.03), 2.26, 2.14, 0.24, coral, {
      jitter: 0.015,
      seed: 31 + dir,
    });
    lit.addBox(0, 0.34, zc(2.04), 2.31, 0.3, 0.24, ivory, {
      jitter: 0.015,
      seed: 33 + dir,
    });
    lit.addBox(0, 0.34, zc(2.2), 1.92, 1.82, 0.18, coral, {
      jitter: 0.015,
      seed: 37 + dir,
    });
    lit.addBox(0, 0.38, zc(2.21), 1.97, 0.26, 0.18, ivory, {
      jitter: 0.015,
      seed: 41 + dir,
    });
    lit.addBox(0, 0.3, zc(2.27), 1.5, 0.3, 0.07, coralDark, {
      jitter: 0.02,
      seed: 43 + dir,
    });
    // windscreen
    lit.addBox(0, 1.38, zc(2.275), 1.44, 0.68, 0.05, glass, {
      jitter: 0.01,
      seed: 47 + dir,
    });
    // destination board above the cab
    glowBatch.addBox(0, 2.2, zc(2.13), 0.96, 0.13, 0.05, destGlow);
    // cab slide-window slivers on the step shoulders
    addSidePair(glowBatch, 1.1, 1.5, zc(2.12), 0.05, 0.38, 0.14, warmWindow);
  }
  // Headlights (front) and tail lamps (rear)
  addSidePair(glowBatch, 0.58, 0.74, 2.27, 0.26, 0.2, 0.07, coolHead);
  addSidePair(glowBatch, 0.72, 0.84, -2.27, 0.24, 0.18, 0.07, redTail);
  addSidePair(glowBatch, 0.96, 0.72, 2.275, 0.1, 0.08, 0.05, coolHead);

  // Side windows and doors
  const windowZ = [-1.15, -0.38, 0.38, 1.15];
  for (const z of windowZ) {
    addSidePair(glowBatch, 1.24, 1.45, z, 0.06, 0.56, 0.56, warmWindow);
    // thin dark mullion outline frame
    addSidePair(lit, 1.212, 1.38, z, 0.025, 0.7, 0.64, '#161b30');
  }
  for (const z of [-1.72, 1.72]) {
    addSidePair(lit, 1.235, 0.84, z, 0.05, 1.26, 0.38, cream, {
      jitter: 0.012,
      seed: 53,
    });
    addSidePair(glowBatch, 1.268, 1.12, z, 0.035, 0.62, 0.14, warmDoor);
  }

  // Roof cap, spine and dual roof pods
  lit.addBox(0, 2.58, 0, 2.34, 0.22, 3.86, ivory, { jitter: 0.015, seed: 61 });
  lit.addBox(0, 2.8, 0, 0.3, 0.1, 3.42, coral, { jitter: 0.015, seed: 63 });
  for (const side of [-1, 1]) {
    lit.addBox(side * 0.72, 2.8, -0.04, 0.46, 0.26, 2.36, roofPod, {
      topColor: roof,
      jitter: 0.02,
      seed: 67 + side,
    });
    lit.addBox(side * 0.72, 3.06, -0.04, 0.24, 0.045, 2.05, ivory, {
      jitter: 0.015,
      seed: 71 + side,
    });
    glowBatch.addBox(side * 0.955, 2.88, -0.04, 0.035, 0.06, 1.85, podGlow);
    // roof end vents
    lit.addBox(side * 0.72, 2.8, 1.42, 0.36, 0.14, 0.26, metal, {
      jitter: 0.02,
      seed: 73 + side,
    });
    lit.addBox(side * 0.72, 2.8, -1.5, 0.36, 0.14, 0.26, metal, {
      jitter: 0.02,
      seed: 79 + side,
    });
  }

  // Bogies, side frames and wheels (wheel bottoms touch rail top at y = -0.10)
  for (const zBogie of [-1.42, 1.42]) {
    lit.addBox(0, 0.02, zBogie, 1.92, 0.22, 0.72, '#141827', { jitter: 0.02, seed: 83 });
    addSidePair(lit, 0.97, 0.0, zBogie, 0.13, 0.26, 0.84, '#3d4463', {
      jitter: 0.02,
      seed: 87,
    });
    for (const axle of [-0.24, 0.24]) {
      for (const side of [-1, 1]) {
        lit.addBox(side * 1.04, -0.1, zBogie + axle, 0.12, 0.26, 0.4, '#2b304a', {
          jitter: 0.02,
          seed: 89 + side,
        });
        glowBatch.addBox(side * 1.105, 0.01, zBogie + axle, 0.03, 0.08, 0.16, underGlow);
      }
    }
  }

  // Underbody glow line
  addSidePair(glowBatch, 0.84, 0.09, 0, 0.1, 0.05, 3.6, underGlow);
}

function buildMeridianCar(line, lit, glowBatch) {
  const teal = '#0f7392';
  const tealDark = '#0a5670';
  const ivory = '#eef0e6';
  const cream = '#fff0d8';
  const dark = '#1d2540';
  const glass = '#16213a';
  const roofPod = '#283350';
  const chassis = '#181d33';
  const metal = '#7783a2';
  const warmWindow = glow('#ffd27a', 1.9);
  const warmDoor = glow('#ffe0ac', 1.55);
  const coolHead = glow('#e8f6ff', 2.85);
  const redTail = glow('#ff3348', 2.65);
  const destGlow = glow('#ffcf7a', 1.75);
  const underGlow = glow(line.glowColor, 1.9);
  const cyanLine = glow(line.color, 1.55);
  const podGlow = glow(line.glowColor, 1.5);

  // Main ivory body shell + teal lower band + dark window band
  lit.addBox(0, 0.28, 0, 2.26, 2.14, 3.5, ivory, { jitter: 0.015, seed: 201 });
  lit.addBox(0, 0.28, 0, 2.32, 0.54, 3.62, teal, { jitter: 0.015, seed: 203 });
  lit.addBox(0, 0.82, 0, 2.34, 0.12, 3.66, tealDark, { jitter: 0.015, seed: 205 });
  lit.addBox(0, 1.34, 0, 2.3, 0.7, 3.58, dark, { jitter: 0.012, seed: 207 });
  lit.addBox(0, 2.04, 0, 2.28, 0.27, 3.6, teal, { jitter: 0.015, seed: 208 });
  lit.addBox(0, 2.31, 0, 2.31, 0.08, 3.63, cream, { jitter: 0.012, seed: 210 });
  lit.addBox(0, 0.14, 0, 1.95, 0.2, 3.74, chassis, { jitter: 0.02, seed: 209 });
  lit.addBox(0, 2.42, 0, 2.2, 0.18, 3.6, teal, {
    topColor: '#249fc0',
    jitter: 0.015,
    seed: 211,
  });

  // Rounded stepped cab at both ends
  for (const dir of [1, -1]) {
    const zc = (v) => dir * v;
    lit.addBox(0, 0.3, zc(1.845), 2.12, 2.02, 0.18, ivory, {
      jitter: 0.015,
      seed: 221 + dir,
    });
    lit.addBox(0, 0.3, zc(1.85), 2.17, 0.52, 0.2, teal, {
      jitter: 0.015,
      seed: 223 + dir,
    });
    lit.addBox(0, 1.35, zc(1.85), 2.13, 0.64, 0.19, dark, {
      jitter: 0.012,
      seed: 227 + dir,
    });
    lit.addBox(0, 2.01, zc(1.845), 2.15, 0.24, 0.19, teal, {
      jitter: 0.015,
      seed: 228 + dir,
    });
    lit.addBox(0, 2.05, zc(2.005), 1.89, 0.09, 0.14, teal, {
      jitter: 0.015,
      seed: 230 + dir,
    });
    lit.addBox(0, 0.42, zc(2.0), 1.86, 1.72, 0.13, ivory, {
      jitter: 0.015,
      seed: 229 + dir,
    });
    lit.addBox(0, 0.42, zc(2.0), 1.9, 0.4, 0.14, teal, {
      jitter: 0.015,
      seed: 231 + dir,
    });
    lit.addBox(0, 0.5, zc(2.05), 1.5, 1.52, 0.07, ivory, {
      jitter: 0.015,
      seed: 233 + dir,
    });
    lit.addBox(0, 0.5, zc(2.055), 1.53, 0.34, 0.075, teal, {
      jitter: 0.015,
      seed: 237 + dir,
    });
    // windscreen (proud of the cab nose)
    lit.addBox(0, 1.4, zc(2.085), 1.16, 0.54, 0.03, glass, {
      jitter: 0.01,
      seed: 239 + dir,
    });
    // destination strip above the cab
    glowBatch.addBox(0, 2.03, zc(2.07), 0.86, 0.13, 0.04, destGlow);
    // cab side slivers
    addSidePair(glowBatch, 0.97, 1.46, zc(1.92), 0.045, 0.36, 0.12, warmWindow);
  }

  // Headlights / tail lamps
  addSidePair(glowBatch, 0.52, 0.72, 2.075, 0.24, 0.18, 0.05, coolHead);
  addSidePair(glowBatch, 0.62, 0.74, -2.075, 0.23, 0.17, 0.05, redTail);
  addSidePair(glowBatch, 0.86, 0.7, 2.07, 0.09, 0.07, 0.045, coolHead);

  // Three doors + two wide windows per side
  for (const zDoor of [-1.36, 0, 1.36]) {
    addSidePair(lit, 1.157, 0.84, zDoor, 0.045, 1.46, 0.46, '#dbe2de', {
      jitter: 0.012,
      seed: 251,
    });
    addSidePair(glowBatch, 1.188, 1.12, zDoor, 0.035, 0.62, 0.16, warmDoor);
  }
  for (const zWin of [-0.68, 0.68]) {
    addSidePair(glowBatch, 1.175, 1.43, zWin, 0.055, 0.54, 0.62, warmWindow);
    addSidePair(lit, 1.148, 1.38, zWin, 0.025, 0.66, 0.7, '#131a32');
  }
  // subtle cyan trim along the teal band
  addSidePair(glowBatch, 1.175, 0.86, 0, 0.035, 0.06, 3.42, cyanLine);

  // Single roof pod, cream cap and cyan vents
  lit.addBox(0, 2.6, 0, 1.15, 0.26, 1.95, roofPod, {
    topColor: '#3d4b70',
    jitter: 0.02,
    seed: 261,
  });
  lit.addBox(0, 2.86, 0, 0.52, 0.05, 1.65, cream, { jitter: 0.015, seed: 263 });
  addSidePair(glowBatch, 0.585, 2.68, 0, 0.035, 0.07, 1.5, podGlow);
  for (const side of [-1, 1]) {
    lit.addBox(side * 0.78, 2.6, 0.62, 0.26, 0.16, 0.42, metal, {
      jitter: 0.02,
      seed: 267 + side,
    });
    lit.addBox(side * 0.78, 2.6, -0.62, 0.26, 0.16, 0.42, metal, {
      jitter: 0.02,
      seed: 271 + side,
    });
  }

  // Bogies and wheels
  for (const zBogie of [-1.3, 1.3]) {
    lit.addBox(0, 0.02, zBogie, 1.86, 0.22, 0.68, '#131829', { jitter: 0.02, seed: 281 });
    addSidePair(lit, 0.93, 0.0, zBogie, 0.12, 0.24, 0.8, '#3d4463', {
      jitter: 0.02,
      seed: 283,
    });
    for (const axle of [-0.22, 0.22]) {
      for (const side of [-1, 1]) {
        lit.addBox(side * 1.0, -0.1, zBogie + axle, 0.12, 0.26, 0.38, '#2b304a', {
          jitter: 0.02,
          seed: 285 + side,
        });
        glowBatch.addBox(side * 1.065, 0.01, zBogie + axle, 0.03, 0.08, 0.15, underGlow);
      }
    }
  }

  // Underbody glow line
  addSidePair(glowBatch, 0.72, 0.08, 0, 0.08, 0.05, 3.45, underGlow);
}

function buildCarBatches(line) {
  const lit = new VoxelBatch();
  const glowBatch = new VoxelBatch({ faceShade: false });
  if (line.kind === 'sky') buildCloudlineCar(line, lit, glowBatch);
  else buildMeridianCar(line, lit, glowBatch);
  return { lit, glow: glowBatch };
}

export function createCarInstances(line, count) {
  const { lit, glow: glowBatch } = buildCarBatches(line);
  const litTemplate = lit.build({
    name: `${line.id}-car-lit`,
    castShadow: true,
    receiveShadow: true,
    roughness: 0.7,
    metalness: 0.14,
  });
  const glowTemplate = glowBatch.build({
    basic: true,
    name: `${line.id}-car-glow`,
    castShadow: false,
    receiveShadow: false,
  });

  const litMesh = new THREE.InstancedMesh(litTemplate.geometry, litTemplate.material, count);
  litMesh.name = `${line.id}-car-lit`;
  litMesh.castShadow = true;
  litMesh.receiveShadow = true;
  litMesh.frustumCulled = false;
  litMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  const glowMesh = new THREE.InstancedMesh(glowTemplate.geometry, glowTemplate.material, count);
  glowMesh.name = `${line.id}-car-glow`;
  glowMesh.castShadow = false;
  glowMesh.receiveShadow = false;
  glowMesh.frustumCulled = false;
  glowMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  return {
    lit: litMesh,
    glow: glowMesh,
    boxes: lit.boxCount + glowBatch.boxCount,
  };
}

export class TrainFleet {
  constructor(lines, pathsByLine, simulation) {
    this.group = new THREE.Group();
    this.group.name = 'transit-trains';
    this.entries = [];
    this.byId = new Map();

    for (const line of lines) {
      const count = line.trainCount * line.carCount;
      const instances = createCarInstances(line, count);
      this.group.add(instances.lit, instances.glow);
      const entry = {
        line,
        path: pathsByLine.get(line.id),
        lit: instances.lit,
        glow: instances.glow,
        count,
        carCount: line.carCount,
        carLength: line.carLength,
        carGap: line.carGap,
        trainCount: line.trainCount,
        boxes: instances.boxes,
      };
      this.entries.push(entry);
      for (let ti = 0; ti < line.trainCount; ti++) {
        const id = `${line.id}-${ti + 1}`;
        this.byId.set(id, {
          entry,
          trainIndex: ti,
          chase: {
            position: new THREE.Vector3(),
            forward: new THREE.Vector3(0, 0, 1),
          },
        });
      }
    }
    this.boxes = this.entries.reduce((sum, e) => sum + e.boxes, 0);
    this.update(simulation);
  }

  update(simulation) {
    for (let ei = 0; ei < this.entries.length; ei++) {
      const entry = this.entries[ei];
      const lineSim = simulation.byId.get(entry.line.id);
      if (!lineSim) continue;
      const { path, carCount, carLength, carGap } = entry;
      for (let ti = 0; ti < entry.trainCount; ti++) {
        const train = lineSim.trains[ti];
        if (!train) continue;
        const sHead = train.s;
        const chase = this.byId.get(train.id).chase;
        for (let ci = 0; ci < carCount; ci++) {
          const sCar = sHead - (ci + 0.5) * carLength - ci * carGap;
          path.sampleFrame(sCar, _pos, _quat);
          _mat.compose(_pos, _quat, _one);
          const instanceIndex = ti * carCount + ci;
          entry.lit.setMatrixAt(instanceIndex, _mat);
          entry.glow.setMatrixAt(instanceIndex, _mat);
          if (ci === 0) {
            chase.position.copy(_pos);
            _forward.set(0, 0, 1).applyQuaternion(_quat);
            chase.forward.copy(_forward);
          }
        }
      }
      entry.lit.instanceMatrix.needsUpdate = true;
      entry.glow.instanceMatrix.needsUpdate = true;
    }
  }

  getChaseTarget(trainId) {
    const record = this.byId.get(trainId);
    return record ? record.chase : null;
  }
}
