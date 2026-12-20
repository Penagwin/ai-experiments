// Animated Ferris wheel on the Harbor south island, inside the reserved rect.
// Local frame: root at (x, 0, z) yawed by rotY; wheel plane is local XY, hub at y=hubY.
// The wheel group spins about local Z at ~0.16 rad/s while gondolas stay upright.

import * as THREE from 'three';
import { ATTRACTIONS } from '../core/layout.js';
import { TAU } from '../core/utils.js';
import { VoxelBatch, resolveRGB, buildGlowMesh, buildLitMesh } from '../core/voxel.js';
import { InstancedVoxels } from './instancer.js';

const IVORY = '#ecdcbf';
const CORAL = '#ff7559';
const TERRA = '#c97b64';
const TEAL = '#3fc7c2';
const STONE = '#3a3f5e';
const DECK = '#9c6f5e';
const DECK_TOP = '#b98a7a';
const INK = '#22263a';
const WARM = '#ffd27a';
const COOL = '#9fe8ff';

const RIM_Z = 0.46;
const RIM_THICK = 0.2;
const SPOKE_Z = 0.42;
const BULB_Z = 0.59;
const SPEED = 0.16; // rad/s
const INITIAL_ANGLE = 0.35;

const WARM_RGB = resolveRGB(WARM);
const COOL_RGB = resolveRGB(COOL);
const _color = new THREE.Color();
const _mat = new THREE.Matrix4();

const CABIN_COLORS = [CORAL, '#f2d8b8', TEAL, '#8d6fd1', '#ffb347', '#f6e3c8'];
const ROOF_COLORS = ['#f2d8b8', CORAL, '#f2d8b8', '#ffb347', '#8d6fd1', TEAL];

export function buildFerris() {
  const cfg = ATTRACTIONS.ferrisWheel;
  const hubY = cfg.hubY;
  const groundY = cfg.groundY;
  const sides = cfg.spokeCount; // 12
  const step = TAU / sides;
  // Derived radii stay inside the layout's outer radius (8.5).
  const rimR = cfg.radius - 0.22;
  const midR = 4.4;
  const bulbR = cfg.radius - 0.16;
  const pivotR = cfg.radius - 0.28;
  const gondolaCount = sides;

  const root = new THREE.Group();
  root.name = 'ferris-wheel';
  root.position.set(cfg.x, 0, cfg.z);
  root.rotation.y = cfg.rotY;

  // -------------------------------------------------------------------------
  // Static A-frame supports, hub axle, boarding deck and stairs (lit batch).
  const staticBatch = new VoxelBatch({ seed: 0xfe41 });
  let seed = 1;
  const groundLine = groundY + 0.2;
  const legSpan = hubY - groundLine;

  // Footings and A-frame legs at z = +/-0.76.
  for (let s = -1; s <= 1; s += 2) {
    const zSide = s * 0.76;
    for (let xSide = -1; xSide <= 1; xSide += 2) {
      staticBatch.addBox(xSide * 3.5, groundY, zSide, 1.0, 0.45, 0.26, STONE, { seed: seed++, jitter: 0.06 });
      staticBatch.addBeam(
        [xSide * 3.5, groundLine, zSide],
        [0, hubY, zSide],
        0.24,
        IVORY,
        { seed: seed++, height: 0.26, shade: 0.6 },
      );
    }
    // Horizontal ties across each A-frame.
    for (let t = 0; t < 2; t++) {
      const tieY = t === 0 ? 5.2 : 8.4;
      const frac = (tieY - groundLine) / legSpan;
      const halfX = 3.5 * (1 - frac);
      staticBatch.addBeam(
        [-halfX, tieY, zSide],
        [halfX, tieY, zSide],
        0.17,
        t === 0 ? CORAL : TEAL,
        { seed: seed++, height: 0.18 },
      );
    }
  }
  // Ties between the two A-frames along Z.
  for (let t = 0; t < 2; t++) {
    const tieY = t === 0 ? 5.2 : 8.4;
    const frac = (tieY - groundLine) / legSpan;
    const halfX = 3.5 * (1 - frac);
    for (let s = -1; s <= 1; s += 2) {
      staticBatch.addBeam(
        [s * halfX, tieY, -0.76],
        [s * halfX, tieY, 0.76],
        0.15,
        t === 0 ? IVORY : CORAL,
        { seed: seed++, height: 0.15 },
      );
    }
  }
  // Static hub axle and bearing collars.
  staticBatch.addOrientedBox([0, hubY, 0], [0.95, 0.95, 1.7], '#4b5378', null, { seed: seed++, jitter: 0.04 });
  staticBatch.addOrientedBox([0, hubY, 0.8], [0.62, 0.62, 0.1], CORAL, null, { seed: seed++ });
  staticBatch.addOrientedBox([0, hubY, -0.8], [0.62, 0.62, 0.1], CORAL, null, { seed: seed++ });

  // Boarding deck (top y = 1.6) and support posts.
  staticBatch.addBox(0, 1.4, 1.55, 4.8, 0.2, 1.2, DECK, { seed: seed++, jitter: 0.05 });
  staticBatch.addBox(0, 1.56, 2.16, 4.92, 0.08, 0.06, DECK_TOP, { seed: seed++ });
  for (let sx = -1; sx <= 1; sx += 2) {
    staticBatch.addBox(sx * 2.1, groundY, 1.1, 0.24, 0.4, 0.24, STONE, { seed: seed++ });
    staticBatch.addBox(sx * 2.1, groundY, 2.0, 0.24, 0.4, 0.24, STONE, { seed: seed++ });
  }
  // Two descending steps (tops 1.4 and 1.2).
  staticBatch.addBox(0, groundY, 2.45, 2.6, 0.4, 0.6, DECK_TOP, { seed: seed++, jitter: 0.04 });
  staticBatch.addBox(0, groundY, 3.05, 2.6, 0.2, 0.6, DECK_TOP, { seed: seed++, jitter: 0.04 });

  // Railings: posts plus top rails, leaving the centre boarding gap open.
  const railY = 1.6;
  const railH = 0.85;
  for (let sx = -1; sx <= 1; sx += 2) {
    staticBatch.addBox(sx * 2.34, railY, 1.08, 0.11, railH, 0.11, IVORY, { seed: seed++ });
    staticBatch.addBox(sx * 2.34, railY, 2.08, 0.11, railH, 0.11, IVORY, { seed: seed++ });
    staticBatch.addBox(sx * 1.25, railY, 2.08, 0.11, railH, 0.11, IVORY, { seed: seed++ });
    staticBatch.addBeam([sx * 2.34, 2.38, 1.08], [sx * 2.34, 2.38, 2.08], 0.09, IVORY, { seed: seed++, height: 0.1 });
    staticBatch.addBeam([sx * 2.34, 2.38, 2.08], [sx * 1.25, 2.38, 2.08], 0.09, IVORY, { seed: seed++, height: 0.1 });
  }

  const staticMesh = buildLitMesh(staticBatch, 'ferris-wheel-support', {
    roughness: 0.74,
    metalness: 0.05,
    castShadow: true,
    receiveShadow: true,
  });
  root.add(staticMesh);

  // -------------------------------------------------------------------------
  // Static glow accents on the deck and railings.
  const staticGlow = new VoxelBatch({ faceShade: false });
  const glowSeed = 500;
  for (let i = 0; i < 9; i++) {
    const x = -2.0 + i * 0.5;
    const warm = i % 3 !== 1;
    staticGlow.addBox(
      x,
      2.24,
      2.05,
      0.12,
      0.12,
      0.12,
      warm ? '#ffd27a' : '#9fe8ff',
      { shade: false, seed: glowSeed + i, intensity: warm ? 1.9 : 1.6 },
    );
  }
  for (let sx = -1; sx <= 1; sx += 2) {
    for (let z of [1.08, 2.08]) {
      staticGlow.addBox(sx * 2.34, railY + railH, z, 0.18, 0.16, 0.18, WARM, {
        shade: false,
        intensity: 2.2,
        seed: glowSeed + 20 + sx + z * 10,
      });
    }
  }
  staticGlow.addBox(0, 1.62, 2.19, 3.2, 0.05, 0.05, '#5fe6ff', { shade: false, intensity: 1.5, seed: glowSeed + 40 });
  const staticGlowMesh = buildGlowMesh(staticGlow, 'ferris-wheel-support-glow');
  root.add(staticGlowMesh);

  // -------------------------------------------------------------------------
  // Rotating wheel group at the hub.
  const wheel = new THREE.Group();
  wheel.name = 'ferris-wheel-rotor';
  wheel.position.set(0, hubY, 0);
  root.add(wheel);

  const wheelBatch = new VoxelBatch({ seed: 0xfe42 });
  let wseed = 1;
  for (let i = 0; i < sides; i++) {
    const a0 = i * step;
    const a1 = (i + 1) * step;
    const c0 = Math.cos(a0);
    const s0 = Math.sin(a0);
    const c1 = Math.cos(a1);
    const s1 = Math.sin(a1);
    const rimColor = i % 3 === 0 ? CORAL : IVORY;
    for (let s = -1; s <= 1; s += 2) {
      wheelBatch.addBeam(
        [rimR * c0, rimR * s0, s * RIM_Z],
        [rimR * c1, rimR * s1, s * RIM_Z],
        RIM_THICK,
        rimColor,
        { seed: wseed++, height: 0.18, shade: 0.65 },
      );
    }
    // Truss brace between the two rims.
    wheelBatch.addBeam(
      [rimR * c0, rimR * s0, -RIM_Z],
      [rimR * c1, rimR * s1, RIM_Z],
      0.09,
      TERRA,
      { seed: wseed++ },
    );

    // Radial spokes to both rims.
    for (let s = -1; s <= 1; s += 2) {
      wheelBatch.addBeam(
        [0.72 * c0, 0.72 * s0, s * SPOKE_Z],
        [8.1 * c0, 8.1 * s0, s * SPOKE_Z],
        0.12,
        IVORY,
        { seed: wseed++, height: 0.12 },
      );
      // Inner ring.
      wheelBatch.addBeam(
        [midR * c0, midR * s0, s * SPOKE_Z],
        [midR * c1, midR * s1, s * SPOKE_Z],
        0.1,
        TERRA,
        { seed: wseed++, height: 0.1 },
      );
    }
  }
  // Hub core and caps.
  wheelBatch.addOrientedBox([0, 0, 0], [1.55, 1.55, 1.38], CORAL, null, { seed: wseed++, jitter: 0.05 });
  wheelBatch.addOrientedBox([0, 0, 0.72], [1.12, 1.12, 0.2], IVORY, null, { seed: wseed++ });
  wheelBatch.addOrientedBox([0, 0, -0.72], [1.12, 1.12, 0.2], IVORY, null, { seed: wseed++ });
  wheelBatch.addOrientedBox([0, 0, 0.83], [0.56, 0.56, 0.08], TEAL, null, { seed: wseed++ });
  wheelBatch.addOrientedBox([0, 0, -0.83], [0.56, 0.56, 0.08], TEAL, null, { seed: wseed++ });

  const wheelMesh = buildLitMesh(wheelBatch, 'ferris-wheel-frame', {
    roughness: 0.72,
    metalness: 0.06,
    castShadow: true,
    receiveShadow: true,
  });
  wheel.add(wheelMesh);

  // Rim bulbs (instanced, chasing brightness, attached to the spinning wheel).
  const bulbGeo = new THREE.BoxGeometry(1, 1, 1);
  const bulbMat = new THREE.MeshBasicMaterial({ toneMapped: false, fog: true });
  const bulbCount = sides * 2;
  const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, bulbCount);
  bulbs.name = 'ferris-wheel-bulbs';
  bulbs.frustumCulled = false;
  bulbs.castShadow = false;
  bulbs.receiveShadow = false;
  for (let i = 0; i < sides; i++) {
    const a = i * step;
    for (let s = 0; s < 2; s++) {
      const idx = s * sides + i;
      _mat.makeScale(0.2, 0.2, 0.1);
      _mat.setPosition(bulbR * Math.cos(a), bulbR * Math.sin(a), s === 0 ? -BULB_Z : BULB_Z);
      bulbs.setMatrixAt(idx, _mat);
    }
  }
  bulbs.instanceMatrix.needsUpdate = true;
  wheel.add(bulbs);

  // -------------------------------------------------------------------------
  // Upright gondolas (instanced, one owner per gondola).
  const gondolaField = new InstancedVoxels('ferris-gondolas');
  for (let i = 0; i < gondolaCount; i++) {
    const owner = gondolaField.addOwner();
    const cabin = CABIN_COLORS[i % CABIN_COLORS.length];
    const roof = ROOF_COLORS[i % ROOF_COLORS.length];
    // Local origin = rim pivot; geometry hangs below and stays upright.
    gondolaField.addCenterBox(owner, 0, -0.28, 0, 0.12, 0.6, 0.12, STONE);
    gondolaField.addCenterBox(owner, 0, -0.97, 0, 0.96, 0.8, 0.84, cabin);
    gondolaField.addCenterBox(owner, 0, -0.5, 0, 1.06, 0.16, 0.94, roof);
    gondolaField.addCenterBox(owner, 0, -0.4, 0, 0.62, 0.06, 0.56, roof);
    gondolaField.addCenterBox(owner, 0, -1.39, 0, 1.0, 0.08, 0.86, INK);
    // Warm windows on all four sides + a small underside lamp.
    gondolaField.addCenterGlowBox(owner, 0, -0.93, 0.43, 0.6, 0.34, 0.04, WARM, 1.2);
    gondolaField.addCenterGlowBox(owner, 0, -0.93, -0.43, 0.6, 0.34, 0.04, WARM, 1.2);
    gondolaField.addCenterGlowBox(owner, 0.505, -0.93, 0, 0.04, 0.34, 0.5, WARM, 1.2);
    gondolaField.addCenterGlowBox(owner, -0.505, -0.93, 0, 0.04, 0.34, 0.5, WARM, 1.2);
    gondolaField.addCenterGlowBox(owner, 0, -1.48, 0, 0.2, 0.1, 0.2, WARM, 1.8);
  }
  gondolaField.build({ roughness: 0.68, metalness: 0.06, castShadow: true, receiveShadow: false });
  root.add(gondolaField.group);

  const state = { angle: INITIAL_ANGLE };

  const update = (time) => {
    const angle = INITIAL_ANGLE + time * SPEED;
    state.angle = angle;
    wheel.rotation.z = angle;

    // Counter-rotate gondolas: keep them upright under their rim pivots.
    for (let i = 0; i < gondolaCount; i++) {
      const a = angle + i * step;
      gondolaField.owner(i).makeTranslation(pivotR * Math.cos(a), hubY + pivotR * Math.sin(a), 0);
    }
    gondolaField.update();

    // Chasing warm/cool rim bulbs.
    for (let s = 0; s < 2; s++) {
      for (let i = 0; i < sides; i++) {
        const idx = s * sides + i;
        const warm = i % 2 === 0;
        const base = warm ? WARM_RGB : COOL_RGB;
        const chase = 0.5 + 0.5 * Math.sin(time * 2.6 - i * 0.55 + s * 0.6);
        const intensity = warm ? 1.1 + 1.7 * chase : 1.0 + 1.35 * chase;
        _color.setRGB(base[0] * intensity, base[1] * intensity, base[2] * intensity);
        bulbs.setColorAt(idx, _color);
      }
    }
    if (bulbs.instanceColor) bulbs.instanceColor.needsUpdate = true;
  };

  update(0);

  return {
    group: root,
    wheel,
    gondolaField,
    update,
    get angle() {
      return state.angle;
    },
  };
}
