// Two private floating sky-turbine islands (private rock + tower + 3-blade rotor).
// Each root sits at (x, topY, z) with the nacelle yawed toward the hero camera.
// Rotor angles spin continuously; red aviation lamps blink out of phase.

import * as THREE from 'three';
import { SKY_TURBINES } from '../core/layout.js';
import { TAU } from '../core/utils.js';
import { VoxelBatch, resolveRGB, buildGlowMesh, buildLitMesh } from '../core/voxel.js';

const IVORY = '#e9e2d4';
const CORAL = '#ff7559';
const TEAL = '#3fc7c2';
const ROCK_A = '#4b5378';
const ROCK_B = '#55506f';
const ROCK_C = '#5d5a7a';
const ROCK_D = '#4a4568';
const ROCK_E = '#514a6e';
const ROCK_F = '#474063';
const ROCK_G = '#3d3758';
const ROCK_H = '#353050';
const ROCK_I = '#2c2744';
const DARK = '#2a2d44';
const RED = resolveRGB('#ff3b4a');

const Z_AXIS = new THREE.Vector3(0, 0, 1);
const _q = new THREE.Quaternion();
const _color = new THREE.Color();

// Per-turbine rotor tuning: north gets the larger rotor, east spin a touch faster.
const TURBINE_TUNING = {
  'turbine-north': { rotY: 0.35, speed: 0.58, depthScale: 1.0, widthScale: 1.0 },
  'turbine-east': { rotY: -0.6, speed: 0.72, depthScale: 0.94, widthScale: 0.96 },
};

// Rock layer template, listed top to bottom. `y` is the bottom relative to topY.
const ROCK_LAYERS = [
  { y: -0.35, h: 0.35, w: 7.8, d: 7.8, ox: 0, oz: 0, c: '#4e8a6d', top: '#6ea887' },
  { y: -1.25, h: 0.9, w: 8.2, d: 8.2, ox: 0, oz: 0, c: ROCK_A },
  { y: -2.25, h: 1.0, w: 7.4, d: 7.6, ox: 0.25, oz: -0.15, c: ROCK_B },
  { y: -3.35, h: 1.1, w: 6.4, d: 6.2, ox: -0.2, oz: 0.25, c: ROCK_C },
  { y: -4.45, h: 1.1, w: 5.4, d: 5.6, ox: 0.15, oz: -0.3, c: ROCK_D },
  { y: -5.65, h: 1.2, w: 4.4, d: 4.6, ox: -0.25, oz: 0.1, c: ROCK_E },
  { y: -6.85, h: 1.2, w: 3.4, d: 3.2, ox: 0.2, oz: 0.2, c: ROCK_F },
  { y: -8.05, h: 1.2, w: 2.4, d: 2.6, ox: -0.1, oz: -0.2, c: ROCK_G },
  { y: -9.05, h: 1.0, w: 1.6, d: 1.4, ox: 0.1, oz: 0.05, c: ROCK_H },
  { y: -9.75, h: 0.7, w: 0.8, d: 0.8, ox: 0, oz: 0, c: ROCK_I },
];

const ROCK_CHUNKS = [
  { x: -3.2, y: -3.4, z: 1.0, w: 1.2, h: 0.9, d: 1.0, c: ROCK_D },
  { x: 2.8, y: -6.0, z: -1.0, w: 1.0, h: 1.1, d: 1.0, c: ROCK_F },
  { x: -1.4, y: -5.9, z: 0.8, w: 1.4, h: 1.2, d: 1.0, c: ROCK_E },
  { x: 1.1, y: -7.6, z: 1.4, w: 1.0, h: 0.9, d: 0.9, c: ROCK_G },
];

export function buildTurbines() {
  const group = new THREE.Group();
  group.name = 'sky-turbines';
  const entries = [];
  const angles = [0, 0];

  for (let ti = 0; ti < SKY_TURBINES.length; ti++) {
    const cfg = SKY_TURBINES[ti];
    const tune = TURBINE_TUNING[cfg.id] ?? TURBINE_TUNING['turbine-north'];
    const root = new THREE.Group();
    root.name = cfg.id;
    root.position.set(cfg.x, cfg.topY, cfg.z);
    root.rotation.y = tune.rotY;
    group.add(root);

    const lit = new VoxelBatch({ seed: 0x7b00 + ti * 131 });
    let seed = 1;

    // Tapered floating rock layers.
    for (let i = 0; i < ROCK_LAYERS.length; i++) {
      const layer = ROCK_LAYERS[i];
      const w = layer.w * tune.widthScale;
      const d = layer.d * tune.widthScale;
      const yBottom = layer.y * tune.depthScale;
      const h = layer.h * tune.depthScale;
      if (i === 0) {
        // Patchwork moss cap keeps the plateau top exactly at topY with colour variation.
        const moss = ['#4e8a6d', '#467e66', '#579474', '#4b846a'];
        const mossTop = ['#6ea887', '#62a07e', '#7bb391', '#69a883'];
        let qi = 0;
        for (let sx = -1; sx <= 1; sx += 2) {
          for (let sz = -1; sz <= 1; sz += 2) {
            lit.addBox(sx * w * 0.25, yBottom, sz * d * 0.25, w * 0.5, h, d * 0.5, moss[qi], {
              seed: seed++,
              jitter: 0.05,
              topColor: mossTop[qi],
            });
            qi++;
          }
        }
      } else {
        lit.addBox(layer.ox * tune.widthScale, yBottom, layer.oz * tune.widthScale, w, h, d, layer.c, {
          seed: seed++,
          jitter: 0.1,
          topColor: layer.top,
        });
      }
    }
    for (let i = 0; i < ROCK_CHUNKS.length; i++) {
      const ch = ROCK_CHUNKS[i];
      lit.addBox(ch.x * tune.widthScale, ch.y * tune.depthScale, ch.z * tune.widthScale, ch.w, ch.h, ch.d, ch.c, {
        seed: seed++,
        jitter: 0.12,
      });
    }

    // Tower: stone plinth + four tapering ivory shafts separated by painted bands.
    lit.addBox(0, 0, 0, 1.95, 0.5, 1.95, '#5a5f7a', { seed: seed++, jitter: 0.05 });
    const towerBase = 0.5;
    const towerHeight = cfg.towerHeight;
    const span = towerHeight - towerBase;
    const fracs = [0.3, 0.28, 0.24, 0.18];
    const widths = [1.32, 1.12, 0.94, 0.78];
    const bands = [CORAL, TEAL, CORAL];
    let y = towerBase;
    for (let i = 0; i < 4; i++) {
      const h = span * fracs[i];
      lit.addBox(0, y, 0, widths[i], h, widths[i], IVORY, { seed: seed++, jitter: 0.04 });
      y += h;
      if (i < 3) {
        lit.addBox(0, y - 0.09, 0, widths[i] + 0.12, 0.18, widths[i] + 0.12, bands[i], { seed: seed++ });
      }
    }

    // Nacelle centred at towerHeight + 0.2, facing local +Z (hero camera side).
    const nacelleY = towerHeight + 0.2;
    lit.addBox(0, towerHeight - 0.35, 0.1, 1.15, 1.1, 1.85, IVORY, { seed: seed++, jitter: 0.03 });
    lit.addBox(0, towerHeight + 0.75, 0.05, 0.85, 0.18, 1.4, DARK, { seed: seed++ });
    lit.addBox(0, towerHeight - 0.02, 0.15, 1.21, 0.24, 1.5, TEAL, { seed: seed++ });
    lit.addBox(0, towerHeight - 0.12, 1.0, 0.75, 0.75, 0.35, DARK, { seed: seed++ });

    const staticMesh = buildLitMesh(lit, `${cfg.id}-body`, {
      roughness: 0.82,
      metalness: 0.04,
      castShadow: true,
      receiveShadow: true,
    });
    root.add(staticMesh);

    // Static teal accents and glowing rock crystals.
    const glowBatch = new VoxelBatch({ faceShade: false });
    let gseed = 900 + ti * 20;
    glowBatch.addBox(-0.6, towerHeight + 0.1, 0.15, 0.07, 0.16, 1.0, '#5fe6ff', { shade: false, intensity: 1.8, seed: gseed++ });
    glowBatch.addBox(0.6, towerHeight + 0.1, 0.15, 0.07, 0.16, 1.0, '#5fe6ff', { shade: false, intensity: 1.8, seed: gseed++ });
    glowBatch.addBox(0, towerHeight - 0.12, 0.95, 0.42, 0.07, 0.07, '#9fe8ff', { shade: false, intensity: 1.5, seed: gseed++ });
    glowBatch.addBox(-3.0 * tune.widthScale, -1.3 * tune.depthScale, 1.6 * tune.widthScale, 0.28, 0.55, 0.28, '#5fe6ff', { shade: false, intensity: 1.7, seed: gseed++ });
    glowBatch.addBox(2.9 * tune.widthScale, -2.4 * tune.depthScale, -1.3 * tune.widthScale, 0.24, 0.45, 0.24, '#5fe6ff', { shade: false, intensity: 1.6, seed: gseed++ });
    glowBatch.addBox(0.9 * tune.widthScale, -5.0 * tune.depthScale, 2.4 * tune.widthScale, 0.22, 0.45, 0.22, '#5fe6ff', { shade: false, intensity: 1.7, seed: gseed++ });
    const staticGlow = buildGlowMesh(glowBatch, `${cfg.id}-glow`);
    root.add(staticGlow);

    // Rotor group at hub, spinning about local Z.
    const rotor = new THREE.Group();
    rotor.name = `${cfg.id}-rotor`;
    rotor.position.set(0, nacelleY, 1.32);
    root.add(rotor);

    const rotorBatch = new VoxelBatch({ seed: 0x7c00 + ti * 57 });
    let rseed = 1;
    const tipR = cfg.bladeRadius - 0.1;
    const rootR = 0.42;
    const bladeSpan = tipR - rootR;
    const segFracs = [0.34, 0.34, 0.32];
    const chords = [0.68, 0.56, 0.44];
    const segColors = [IVORY, IVORY, ti === 0 ? CORAL : TEAL];
    for (let b = 0; b < 3; b++) {
      const a = (b / 3) * TAU;
      const sinA = Math.sin(a);
      const cosA = Math.cos(a);
      _q.setFromAxisAngle(Z_AXIS, a);
      let r = rootR;
      for (let s = 0; s < 3; s++) {
        const len = bladeSpan * segFracs[s];
        const rMid = r + len / 2;
        const cx = -sinA * rMid;
        const cy = cosA * rMid;
        rotorBatch.addOrientedBox([cx, cy, 0], [chords[s], len * 1.02, 0.18], segColors[s], _q, {
          seed: rseed++,
          jitter: 0.04,
          shade: 0.7,
        });
        // Dark leading spine keeps each blade readable where it crosses the tower.
        rotorBatch.addOrientedBox([cx, cy, 0.1], [chords[s] * 0.32, len * 1.0, 0.04], '#3a3f5e', _q, {
          seed: rseed++,
          shade: 0.5,
        });
        r += len;
      }
    }
    // Spinner hub + nose cap (symmetric about the spin axis).
    rotorBatch.addOrientedBox([0, 0, 0.04], [0.86, 0.86, 0.3], IVORY, null, { seed: rseed++, jitter: 0.03 });
    rotorBatch.addOrientedBox([0, 0, 0.26], [0.5, 0.5, 0.26], CORAL, null, { seed: rseed++ });
    rotorBatch.addOrientedBox([0, 0, 0.42], [0.24, 0.24, 0.16], TEAL, null, { seed: rseed++ });

    const rotorMesh = buildLitMesh(rotorBatch, `${cfg.id}-rotor-mesh`, {
      roughness: 0.66,
      metalness: 0.08,
      castShadow: true,
      receiveShadow: false,
    });
    rotor.add(rotorMesh);

    entries.push({ cfg, tune, rotor, phase: cfg.phase });
  }

  // Blinking red aviation lamps (one per turbine), positioned in world space.
  const lampGeo = new THREE.BoxGeometry(0.28, 0.28, 0.28);
  const lampMat = new THREE.MeshBasicMaterial({ toneMapped: false, fog: true });
  const lamps = new THREE.InstancedMesh(lampGeo, lampMat, entries.length);
  lamps.name = 'turbine-nav-lamps';
  lamps.frustumCulled = false;
  lamps.castShadow = false;
  lamps.receiveShadow = false;
  const _mat = new THREE.Matrix4();
  for (let i = 0; i < entries.length; i++) {
    const { cfg } = entries[i];
    _mat.makeTranslation(cfg.x, cfg.topY + cfg.towerHeight + 1.05, cfg.z);
    lamps.setMatrixAt(i, _mat);
  }
  lamps.instanceMatrix.needsUpdate = true;
  group.add(lamps);

  const update = (time) => {
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      const angle = e.phase + e.tune.speed * time;
      e.rotor.rotation.z = angle;
      angles[i] = angle;
      const blink = Math.max(0, Math.sin(time * 2.6 + e.phase * 2.0));
      const intensity = 0.3 + 2.7 * blink * blink;
      _color.setRGB(RED[0] * intensity, RED[1] * intensity, RED[2] * intensity);
      lamps.setColorAt(i, _color);
    }
    if (lamps.instanceColor) lamps.instanceColor.needsUpdate = true;
  };

  update(0);

  return {
    group,
    entries,
    lamps,
    update,
    get angles() {
      return angles;
    },
  };
}
