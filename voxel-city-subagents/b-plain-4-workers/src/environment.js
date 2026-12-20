// AURELIA atmosphere: golden-hour sky dome, drifting cloud sea, pastel voxel cloud
// clusters, rim waterfalls with mist/foam, three cruising airships, six hot-air
// balloons, two flapping bird flocks, and ambient motes.
//
// Owns no lights, fog, camera or post-processing; the parent shell supplies those.
// Every per-frame update writes into existing objects/instance buffers (no allocation).

import * as THREE from 'three';
import { PALETTE, CLOUD_SEA_Y } from './core/layout.js';
import { TAU, smoothstep } from './core/utils.js';
import { VoxelBatch, glow } from './core/voxel.js';
import { makeTextPlane } from './core/sign.js';
import { createAtmosphereMaterials } from './environment/shaders.js';
import {
  CLOUD_CLUSTERS,
  CLOUD_BANKS,
  CLOUD_BASE_Y,
  cloudClusterX,
  cloudWrapFade,
} from './environment/cloudLayout.js';
import {
  AIRSHIP_PATHS,
  HULL_HALF_EXTENTS,
  sampleAirship,
  BALLOON_PATHS,
  BALLOON_HALF_EXTENT,
  BALLOON_TOP_LOCAL,
  BALLOON_BOTTOM_LOCAL,
  sampleBalloon,
  BIRD_FLOCKS,
  BIRD_COUNT,
  sampleBird,
  WATERFALL_DATA,
  DROPS_PER_FALL,
  MIST_PER_FALL,
  FOAM_PER_FALL,
  sampleWaterfallDrop,
  sampleWaterfallMist,
  sampleWaterfallFoam,
  MOTE_COUNT,
  MOTE_DATA,
  sampleMote,
} from './environment/paths.js';

// Shared scratch objects (module-scope, only touched synchronously inside update).
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vScale = new THREE.Vector3();
const _qA = new THREE.Quaternion();
const _qB = new THREE.Quaternion();
const _qC = new THREE.Quaternion();
const _mat = new THREE.Matrix4();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');
const _color = new THREE.Color();
const _ONE = new THREE.Vector3(1, 1, 1);
const _IDENTITY_Q = new THREE.Quaternion();
const _Y_AXIS = new THREE.Vector3(0, 1, 0);
const _Z_AXIS = new THREE.Vector3(0, 0, 1);

const _shipOut = { x: 0, y: 0, z: 0, radius: 0, yaw: 0, pitch: 0, roll: 0, theta: 0, vx: 0, vy: 0, vz: 0 };
const _balloonOut = { x: 0, y: 0, z: 0, radius: 0, theta: 0, yaw: 0 };
const _birdOut = { x: 0, y: 0, z: 0, radius: 0, theta: 0, yaw: 0, pitch: 0, roll: 0, flap: 0, size: 1 };
const _dropOut = { x: 0, y: 0, z: 0, sx: 0, sy: 0, sz: 0, u: 0 };
const _mistOut = { x: 0, y: 0, z: 0, scale: 0, alpha: 0, u: 0 };
const _foamOut = { x: 0, y: 0, z: 0, scale: 0, u: 0 };
const _moteOut = { x: 0, y: 0, z: 0, radius: 0, alpha: 0 };

const AIRSHIP_STYLES = {
  aurelia: {
    hull: '#f2d8b8',
    band: '#ff7559',
    trim: '#2a2f4f',
    belly: '#c96c4d',
    glowAccent: '#ffb347',
    textColor: '#fff1e4',
  },
  cloudline: {
    hull: '#efe6d8',
    band: '#52dcff',
    trim: '#232b4a',
    belly: '#4b5378',
    glowAccent: '#5fe6ff',
    textColor: '#eafcff',
  },
  solstice: {
    hull: '#ffd9b0',
    band: '#a47bff',
    trim: '#463553',
    belly: '#6d5c86',
    glowAccent: '#ffb347',
    textColor: '#fff1e4',
  },
};

const BALLOON_STYLES = [
  { main: '#ff7559', accent: '#ffd27a', alt: '#f2d8b8', basket: '#9c5348', trim: '#3a3f5e', glow: '#ffb347' },
  { main: '#5fe6ff', accent: '#ff5fa2', alt: '#f2d8b8', basket: '#6d5c86', trim: '#232b4a', glow: '#ffd27a' },
  { main: '#a47bff', accent: '#ffd2a1', alt: '#ffe9d0', basket: '#9c5348', trim: '#2a2f4f', glow: '#ffb347' },
  { main: '#8dffb0', accent: '#ff7559', alt: '#f2d8b8', basket: '#9c5348', trim: '#3a3f5e', glow: '#ffd27a' },
  { main: '#ffb347', accent: '#6d5c86', alt: '#fff1e4', basket: '#9c5348', trim: '#463553', glow: '#ffb347' },
  { main: '#ff5fa2', accent: '#9fe8ff', alt: '#f2d8b8', basket: '#6d5c86', trim: '#232b4a', glow: '#ffb347' },
];

const BALLOON_BANDS = [
  [-3.8, 0.62, 2.2],
  [-3.18, 0.72, 3.5],
  [-2.46, 0.8, 4.7],
  [-1.66, 0.84, 5.7],
  [-0.82, 0.86, 6.5],
  [0.04, 0.86, 7.0],
  [0.9, 0.84, 6.8],
  [1.74, 0.78, 6.0],
  [2.52, 0.66, 4.8],
  [3.18, 0.46, 3.2],
];

const AIRSHIP_STATIONS = [
  [-10.6, 1.6, 2.2, 2.0, 'trim'],
  [-9.2, 1.8, 3.4, 3.0, 'band'],
  [-7.4, 2.0, 4.6, 4.0, 'hull'],
  [-5.2, 2.4, 5.6, 4.8, 'hull'],
  [-2.8, 2.6, 6.2, 5.4, 'hull'],
  [-0.2, 2.6, 6.6, 5.8, 'band'],
  [2.4, 2.6, 6.5, 5.7, 'hull'],
  [5.0, 2.6, 6.0, 5.4, 'hull'],
  [7.3, 2.0, 5.4, 4.8, 'hull'],
  [9.2, 1.8, 4.4, 3.8, 'band'],
  [10.8, 1.4, 3.2, 2.8, 'trim'],
  [11.7, 0.8, 2.0, 1.8, 'trim'],
];

const AIRSHIP_PROP_POSITIONS = [
  [4.55, -1.3, -3.24],
  [-4.55, -1.3, -3.24],
];

// Sail/port/starboard/tail/beacon/nose lamps: local position, size, linear base colour, kind.
const AIRSHIP_NAV_LAMPS = [
  { position: [3.42, 0.42, 1.5], size: 0.3, rgb: [1.0, 0.06, 0.04], kind: 'red' },
  { position: [-3.42, 0.42, 1.5], size: 0.3, rgb: [0.05, 1.0, 0.22], kind: 'green' },
  { position: [0, 0.12, -11.55], size: 0.3, rgb: [1.0, 0.55, 0.2], kind: 'tail' },
  { position: [0, 2.76, 0.5], size: 0.32, rgb: [1.0, 0.9, 0.75], kind: 'beacon' },
  { position: [0, 0.1, 12.24], size: 0.28, rgb: [1.0, 0.75, 0.45], kind: 'nose' },
];

const DROP_COLORS = [
  ['#d6f7ff', 1.25],
  ['#9fe8ff', 1.05],
  ['#5fe6ff', 0.88],
  ['#f2fdff', 1.45],
];

const MIST_COLORS = [
  ['#d6f2ff', 0.36],
  ['#aee8ff', 0.3],
  ['#f2fcff', 0.42],
];

const FOAM_COLORS = ['#fff6e8', '#fff0dc', '#e8fbff'];

function linearColor(hex, intensity = 1, out = new THREE.Color()) {
  out.set(hex);
  out.multiplyScalar(intensity);
  return out;
}

function addPairX(batch, x, y, z, w, h, d, color, opts = {}) {
  batch.addBox(x, y, z, w, h, d, color, opts);
  batch.addBox(-x, y, z, w, h, d, color, opts);
}

export function createEnvironment(scene, options = {}) {
  const group = new THREE.Group();
  group.name = 'environment';

  // -------------------------------------------------------------------------
  // Sky dome, cloud sea and upper wisp layer (shared uTime uniform)
  // -------------------------------------------------------------------------
  const materials = createAtmosphereMaterials();
  const uTime = materials.uTime;

  const skyGeo = new THREE.SphereGeometry(1020, 48, 28);
  const skyMesh = new THREE.Mesh(skyGeo, materials.sky);
  skyMesh.name = 'sky-dome';
  skyMesh.renderOrder = -100;
  skyMesh.frustumCulled = false;
  skyMesh.matrixAutoUpdate = false;
  skyMesh.castShadow = false;
  skyMesh.receiveShadow = false;
  group.add(skyMesh);

  const seaGeo = new THREE.PlaneGeometry(2800, 2800, 1, 1);
  seaGeo.rotateX(-Math.PI / 2);
  const seaMesh = new THREE.Mesh(seaGeo, materials.sea);
  seaMesh.name = 'cloud-sea';
  seaMesh.position.y = CLOUD_SEA_Y;
  seaMesh.frustumCulled = false;
  seaMesh.castShadow = false;
  seaMesh.receiveShadow = false;
  group.add(seaMesh);

  const wispGeo = new THREE.PlaneGeometry(2800, 2800, 1, 1);
  wispGeo.rotateX(-Math.PI / 2);
  const wispMesh = new THREE.Mesh(wispGeo, materials.wisp);
  wispMesh.name = 'cloud-sea-wisps';
  wispMesh.position.y = CLOUD_SEA_Y + 0.95;
  wispMesh.renderOrder = 1;
  wispMesh.frustumCulled = false;
  wispMesh.castShadow = false;
  wispMesh.receiveShadow = false;
  group.add(wispMesh);

  // -------------------------------------------------------------------------
  // Shared unit box geometry + instanced materials
  // -------------------------------------------------------------------------
  const unitBox = new THREE.BoxGeometry(1, 1, 1);

  const cloudMaterial = new THREE.MeshStandardMaterial({
    roughness: 0.98,
    metalness: 0,
    flatShading: true,
    dithering: true,
  });

  const dropsMaterial = new THREE.MeshBasicMaterial({
    toneMapped: false,
  });

  const mistMaterial = new THREE.MeshBasicMaterial({
    toneMapped: false,
    transparent: true,
    opacity: 1,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });

  const foamMaterial = new THREE.MeshBasicMaterial({
    toneMapped: false,
  });

  const navMaterial = new THREE.MeshBasicMaterial({
    toneMapped: false,
  });

  // -------------------------------------------------------------------------
  // Voxel cloud clusters + far cloud banks
  // -------------------------------------------------------------------------
  const cloudsGroup = new THREE.Group();
  cloudsGroup.name = 'voxel-clouds';
  group.add(cloudsGroup);

  function buildCloudMesh(cluster, name) {
    const mesh = new THREE.InstancedMesh(unitBox, cloudMaterial, cluster.cubes.length);
    mesh.name = name;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.frustumCulled = true;
    for (let i = 0; i < cluster.cubes.length; i++) {
      const cube = cluster.cubes[i];
      _vA.set(cube.x, cube.y + cube.h / 2, cube.z);
      _vScale.set(cube.w, cube.h, cube.d);
      _mat.compose(_vA, _IDENTITY_Q, _vScale);
      mesh.setMatrixAt(i, _mat);
      _color.set(cube.color);
      mesh.setColorAt(i, _color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    cloudsGroup.add(mesh);
    return mesh;
  }

  const cloudRefs = [];
  for (const cluster of CLOUD_CLUSTERS) {
    const mesh = buildCloudMesh(cluster, 'cloud-cluster');
    cloudRefs.push({ cluster, mesh, baseY: CLOUD_BASE_Y, isBank: false });
  }
  for (const bank of CLOUD_BANKS) {
    const mesh = buildCloudMesh(bank, 'cloud-bank');
    cloudRefs.push({ cluster: bank, mesh, baseY: bank.baseY, isBank: true });
  }

  let cloudCubeTopMax = -Infinity;
  let cloudBankTopMax = -Infinity;
  let mainCloudCubes = 0;
  let bankCubes = 0;
  for (const cluster of CLOUD_CLUSTERS) {
    for (const cube of cluster.cubes) {
      mainCloudCubes++;
      cloudCubeTopMax = Math.max(cloudCubeTopMax, CLOUD_BASE_Y + cube.y + cube.h);
    }
  }
  for (const bank of CLOUD_BANKS) {
    for (const cube of bank.cubes) {
      bankCubes++;
      cloudBankTopMax = Math.max(cloudBankTopMax, bank.baseY + cube.y + cube.h);
    }
  }

  // -------------------------------------------------------------------------
  // Waterfalls: one instanced mesh each for drops, additive mist, and foam
  // -------------------------------------------------------------------------
  const totalDrops = WATERFALL_DATA.length * DROPS_PER_FALL;
  const totalMist = WATERFALL_DATA.length * MIST_PER_FALL;
  const totalFoam = WATERFALL_DATA.length * FOAM_PER_FALL;

  const dropsMesh = new THREE.InstancedMesh(unitBox, dropsMaterial, totalDrops);
  dropsMesh.name = 'waterfall-drops';
  dropsMesh.frustumCulled = false;
  dropsMesh.castShadow = false;
  dropsMesh.receiveShadow = false;
  dropsMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  {
    const dropPalette = DROP_COLORS.map(([hex, intensity]) => linearColor(hex, intensity));
    let idx = 0;
    for (const data of WATERFALL_DATA) {
      for (const drop of data.drops) {
        _color.copy(dropPalette[drop.colorIndex % dropPalette.length]);
        dropsMesh.setColorAt(idx, _color);
        idx++;
      }
    }
    if (dropsMesh.instanceColor) dropsMesh.instanceColor.needsUpdate = true;
  }
  group.add(dropsMesh);

  const mistMesh = new THREE.InstancedMesh(unitBox, mistMaterial, totalMist);
  mistMesh.name = 'waterfall-mist';
  mistMesh.frustumCulled = false;
  mistMesh.renderOrder = 2;
  mistMesh.castShadow = false;
  mistMesh.receiveShadow = false;
  mistMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const mistBaseColors = new Float32Array(totalMist * 3);
  {
    const mistPalette = MIST_COLORS.map(([hex, intensity]) => linearColor(hex, intensity));
    let idx = 0;
    for (const data of WATERFALL_DATA) {
      for (const mist of data.mists) {
        const c = mistPalette[mist.colorIndex % mistPalette.length];
        mistBaseColors[idx * 3] = c.r;
        mistBaseColors[idx * 3 + 1] = c.g;
        mistBaseColors[idx * 3 + 2] = c.b;
        _color.setRGB(0, 0, 0);
        mistMesh.setColorAt(idx, _color);
        idx++;
      }
    }
    if (mistMesh.instanceColor) mistMesh.instanceColor.needsUpdate = true;
  }
  group.add(mistMesh);

  const foamMesh = new THREE.InstancedMesh(unitBox, foamMaterial, totalFoam);
  foamMesh.name = 'waterfall-foam';
  foamMesh.frustumCulled = false;
  foamMesh.castShadow = false;
  foamMesh.receiveShadow = false;
  foamMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  {
    const foamPalette = FOAM_COLORS.map((hex) => linearColor(hex, 0.86));
    let idx = 0;
    for (const data of WATERFALL_DATA) {
      for (const foam of data.foams) {
        _color.copy(foamPalette[foam.colorIndex % foamPalette.length]);
        foamMesh.setColorAt(idx, _color);
        idx++;
      }
    }
    if (foamMesh.instanceColor) foamMesh.instanceColor.needsUpdate = true;
  }
  group.add(foamMesh);

  // -------------------------------------------------------------------------
  // Airships: shared propeller template + per-ship hull/glow/nav/name groups
  // -------------------------------------------------------------------------
  const propTemplate = (() => {
    const batch = new VoxelBatch({ seed: 0x7071 });
    batch.addBox(0, -0.2, 0, 0.42, 0.4, 0.36, '#2a2f4f', { shade: 0.85 });
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU;
      const q = new THREE.Quaternion().setFromAxisAngle(_Z_AXIS, a);
      const cx = -Math.sin(a) * 0.74;
      const cy = Math.cos(a) * 0.74;
      batch.addOrientedBox([cx, cy, 0], [0.34, 1.16, 0.1], '#f2d8b8', q, { shade: 0.8, seed: 0x710 + i });
      const tx = -Math.sin(a) * 1.26;
      const ty = Math.cos(a) * 1.26;
      batch.addOrientedBox([tx, ty, 0], [0.28, 0.26, 0.12], '#ffb347', q, { shade: 0.9, seed: 0x720 + i });
    }
    const mesh = batch.build({
      name: 'airship-propeller-template',
      roughness: 0.58,
      metalness: 0.14,
      castShadow: false,
      receiveShadow: false,
    });
    return { geometry: mesh.geometry, material: mesh.material };
  })();

  function buildAirship(path) {
    const style = AIRSHIP_STYLES[path.id];
    const colMap = { hull: style.hull, band: style.band, trim: style.trim, belly: style.belly };
    const ship = new THREE.Group();
    ship.name = `airship-${path.id}`;
    ship.scale.setScalar(path.scale);

    const lit = new VoxelBatch({ seed: 0x100 + Math.floor(path.phase * 100) });
    const glowB = new VoxelBatch({ seed: 0x200 + Math.floor(path.phase * 100), defaultShade: false });

    // Stepped, rounded envelope stations (core + narrow top/bottom shoulders).
    for (let i = 0; i < AIRSHIP_STATIONS.length; i++) {
      const [zc, len, w, h, key] = AIRSHIP_STATIONS[i];
      const color = colMap[key];
      const coreH = h * 0.56;
      const shoulderH = h * 0.16;
      const opts = { jitter: 0.025, seed: 0x300 + i };
      lit.addBox(0, -coreH / 2, zc, w, coreH, len, color, opts);
      lit.addBox(0, coreH / 2, zc, w * 0.74, shoulderH, len, color, opts);
      lit.addBox(0, -coreH / 2 - shoulderH, zc, w * 0.74, shoulderH, len, color, opts);
    }

    // Keel and dorsal walkway.
    lit.addBox(0, -2.86, 0.2, 1.15, 0.34, 11.0, colMap.trim, { jitter: 0.02, seed: 0x320 });
    lit.addBox(0, 2.44, 0.8, 0.8, 0.16, 3.6, colMap.trim, { jitter: 0.02, seed: 0x321 });

    // Tail fins: vertical (top/bottom) and horizontal side fins with trim tips.
    lit.addBox(0, 1.2, -8.9, 0.36, 2.52, 3.3, colMap.band, { jitter: 0.03, seed: 0x401 });
    lit.addBox(0, 3.5, -9.7, 0.3, 0.4, 1.7, colMap.trim, { jitter: 0.02, seed: 0x402 });
    lit.addBox(0, -3.4, -9.4, 0.34, 1.9, 2.9, colMap.band, { jitter: 0.03, seed: 0x403 });
    addPairX(lit, 3.0, -0.17, -8.8, 2.5, 0.34, 3.1, colMap.band, { jitter: 0.03, seed: 0x404 });
    addPairX(lit, 4.13, -0.19, -9.2, 0.44, 0.38, 1.7, colMap.trim, { jitter: 0.02, seed: 0x405 });

    // Side engine pods with brackets, ridges, intakes and under-pod glow strips.
    for (const side of [1, -1]) {
      const px = 4.55 * side;
      lit.addBox(3.45 * side, -1.55, -1.5, 1.15, 0.36, 1.1, colMap.trim, { jitter: 0.02, seed: 0x410 });
      lit.addBox(px, -1.95, -1.5, 1.15, 1.25, 2.9, colMap.trim, { jitter: 0.03, seed: 0x411 });
      lit.addBox(px, -0.7, -1.5, 0.88, 0.24, 2.4, colMap.band, { jitter: 0.02, seed: 0x412 });
      lit.addBox(px, -1.55, 0.1, 0.85, 0.8, 0.35, colMap.trim, { jitter: 0.02, seed: 0x413 });
      glowB.addBox(px, -2.07, -1.5, 0.62, 0.12, 2.0, glow(style.glowAccent, 1.8), {
        shade: false,
      });
    }

    // Envelope portholes near the bow.
    const warmWin = glow(PALETTE.windowWarm, 2.15);
    const coolWin = glow(PALETTE.windowCool, 1.75);
    const portholes = [
      [5.0, 3.07],
      [6.2, 2.9],
      [7.4, 2.72],
    ];
    for (let i = 0; i < portholes.length; i++) {
      const [z, halfW] = portholes[i];
      addPairX(glowB, halfW + 0.05, 0.42, z, 0.12, 0.4, 0.48, warmWin, { shade: false });
    }

    // Roof pylons bridging hull and gondola.
    for (const sx of [-1.05, 1.05]) {
      for (const sz of [-2.2, 2.4]) {
        lit.addBox(sx, -3.0, sz, 0.34, 0.65, 0.5, colMap.trim, { jitter: 0.02, seed: 0x420 });
      }
    }

    // Gondola: roof, cabin, belly keel, nose observation cab, roof trim, skids.
    lit.addBox(0, -3.3, 0.2, 2.95, 0.42, 7.0, colMap.band, { jitter: 0.03, seed: 0x430 });
    lit.addBox(0, -4.62, 0.2, 2.55, 1.42, 8.4, colMap.trim, { jitter: 0.03, seed: 0x431 });
    lit.addBox(0, -5.06, 0.1, 1.75, 0.48, 6.4, colMap.belly, { jitter: 0.03, seed: 0x432 });
    lit.addBox(0, -4.35, 4.93, 2.05, 1.1, 1.25, colMap.trim, { jitter: 0.03, seed: 0x433 });
    lit.addBox(0, -3.3, 4.9, 2.25, 0.28, 1.15, colMap.band, { jitter: 0.02, seed: 0x434 });
    addPairX(lit, 1.02, -5.06, 0.1, 0.32, 0.2, 4.8, colMap.trim, { jitter: 0.02, seed: 0x435 });

    // Cockpit glazing + side cabin windows.
    glowB.addBox(0, -4.12, 5.56, 1.5, 0.55, 0.12, glow(PALETTE.windowCool, 1.9), {
      shade: false,
    });
    const windowZ = [-3.35, -2.3, -1.25, -0.2, 0.85, 1.9, 2.95];
    for (let i = 0; i < windowZ.length; i++) {
      const winCol = i === 2 || i === 5 ? coolWin : warmWin;
      addPairX(glowB, 1.335, -4.16, windowZ[i], 0.12, 0.66, 0.72, winCol, { shade: false });
    }

    // Mast + yard arm on the bow.
    lit.addBox(0, 2.38, 3.3, 0.12, 1.05, 0.12, colMap.trim, { jitter: 0.02, seed: 0x440 });
    lit.addBox(0, 3.18, 3.3, 0.7, 0.1, 0.1, colMap.trim, { jitter: 0.02, seed: 0x441 });

    const litMesh = lit.build({
      name: `airship-${path.id}-hull`,
      roughness: 0.6,
      metalness: 0.12,
      castShadow: false,
      receiveShadow: false,
    });
    const glowMesh = glowB.build({
      basic: true,
      name: `airship-${path.id}-glow`,
      castShadow: false,
      receiveShadow: false,
    });
    ship.add(litMesh, glowMesh);

    // Spinning propellers (2 instances of the shared 3-blade template).
    const propMesh = new THREE.InstancedMesh(propTemplate.geometry, propTemplate.material, 2);
    propMesh.name = `airship-${path.id}-propellers`;
    propMesh.frustumCulled = false;
    propMesh.castShadow = false;
    propMesh.receiveShadow = false;
    propMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const propPositions = AIRSHIP_PROP_POSITIONS.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
    ship.add(propMesh);

    // Navigation lamps (5 instances, blinking via per-instance colour).
    const navMesh = new THREE.InstancedMesh(unitBox, navMaterial, AIRSHIP_NAV_LAMPS.length);
    navMesh.name = `airship-${path.id}-nav-lights`;
    navMesh.frustumCulled = false;
    navMesh.castShadow = false;
    navMesh.receiveShadow = false;
    for (let i = 0; i < AIRSHIP_NAV_LAMPS.length; i++) {
      const lamp = AIRSHIP_NAV_LAMPS[i];
      _vA.set(lamp.position[0], lamp.position[1], lamp.position[2]);
      _vScale.setScalar(lamp.size);
      _mat.compose(_vA, _IDENTITY_Q, _vScale);
      navMesh.setMatrixAt(i, _mat);
      const rgb = lamp.rgb;
      _color.setRGB(rgb[0], rgb[1], rgb[2]);
      navMesh.setColorAt(i, _color);
    }
    navMesh.instanceMatrix.needsUpdate = true;
    if (navMesh.instanceColor) navMesh.instanceColor.needsUpdate = true;
    ship.add(navMesh);

    // Ship name boards on both flanks (readable from either side of the orbit).
    const textOpts = {
      height: 1.22,
      fontSize: 92,
      weight: 800,
      letterSpacing: 9,
      padX: 28,
      padY: 16,
      background: 'rgba(23,26,51,0.66)',
      color: style.textColor,
      accent: style.band,
      name: `airship-${path.id}-name`,
      renderOrder: 4,
    };
    const namePlus = makeTextPlane(path.name, textOpts);
    namePlus.position.set(3.38, 0.42, 0.2);
    namePlus.rotation.y = Math.PI / 2;
    ship.add(namePlus);
    const nameMinus = makeTextPlane(path.name, textOpts);
    nameMinus.position.set(-3.38, 0.42, 0.2);
    nameMinus.rotation.y = -Math.PI / 2;
    ship.add(nameMinus);

    group.add(ship);
    return {
      path,
      ship,
      propMesh,
      propPositions,
      navMesh,
      radius: 0,
      x: 0,
      y: 0,
      z: 0,
    };
  }

  const airshipRefs = AIRSHIP_PATHS.map((path) => buildAirship(path));

  // -------------------------------------------------------------------------
  // Hot-air balloons
  // -------------------------------------------------------------------------
  function buildBalloon(style, path, index) {
    const balloon = new THREE.Group();
    balloon.name = `balloon-${path.id}`;
    const lit = new VoxelBatch({ seed: 0xb100 + index * 37 });
    const glowB = new VoxelBatch({ seed: 0xb200 + index * 37, defaultShade: false });

    const bandColors = [
      style.main,
      style.main,
      style.accent,
      style.accent,
      style.main,
      style.alt,
      style.main,
      style.accent,
      style.accent,
      style.main,
    ];

    for (let i = 0; i < BALLOON_BANDS.length; i++) {
      const [y, h, w] = BALLOON_BANDS[i];
      const sideCol = bandColors[i];
      const centerCol = i === 5 ? style.accent : style.alt;
      const centerW = w * 0.68;
      const sideThick = w * 0.16 + 0.005;
      const sideLen = w * 0.6;
      const sideCenter = centerW / 2 + sideThick / 2;
      const opts = { jitter: 0.022, seed: 0xb300 + i };

      lit.addBox(0, y, 0, centerW, h, centerW, centerCol, opts);
      lit.addBox(sideCenter, y, 0, sideThick, h, sideLen, sideCol, opts);
      lit.addBox(-sideCenter, y, 0, sideThick, h, sideLen, sideCol, opts);
      lit.addBox(0, y, sideCenter, sideLen, h, sideThick, sideCol, opts);
      lit.addBox(0, y, -sideCenter, sideLen, h, sideThick, sideCol, opts);
    }

    // Mouth ring just under the envelope skirt.
    lit.addBox(0, -4.04, 0, 1.7, 0.28, 1.7, style.trim, { jitter: 0.02, seed: 0xb350 });

    // Suspension ropes from the mouth to the basket rim.
    for (const sx of [-0.62, 0.62]) {
      for (const sz of [-0.62, 0.62]) {
        lit.addBox(sx, -5.05, sz, 0.09, 1.3, 0.09, style.trim, { jitter: 0.02, seed: 0xb351 });
      }
    }

    // Wicker basket with pale rim band and a small lantern.
    lit.addBox(0, -5.94, 0, 1.48, 0.78, 1.48, style.basket, { jitter: 0.035, seed: 0xb360 });
    lit.addBox(0, -5.18, 0, 1.72, 0.16, 1.72, style.accent, { jitter: 0.02, seed: 0xb361 });
    lit.addBox(0, -5.68, 0, 1.54, 0.14, 1.54, style.alt, { jitter: 0.02, seed: 0xb362 });
    glowB.addBox(0, -5.12, 0.86, 0.18, 0.22, 0.16, glow(PALETTE.windowWarm, 1.9), { shade: false });

    // Burner frame + glowing flame block under the mouth.
    lit.addBox(0, -4.55, 0, 0.34, 0.55, 0.34, style.trim, { jitter: 0.02, seed: 0xb363 });
    glowB.addBox(0, -4.36, 0, 0.52, 0.34, 0.52, glow(style.glow, 2.4), { shade: false });

    const litMesh = lit.build({
      name: `balloon-${path.id}-envelope`,
      roughness: 0.86,
      metalness: 0.0,
      castShadow: false,
      receiveShadow: false,
    });
    const glowMesh = glowB.build({
      basic: true,
      name: `balloon-${path.id}-glow`,
      castShadow: false,
      receiveShadow: false,
    });
    balloon.add(litMesh, glowMesh);
    group.add(balloon);
    return { path, balloon, x: 0, y: 0, z: 0 };
  }

  const balloonRefs = BALLOON_PATHS.map((path, i) => buildBalloon(BALLOON_STYLES[i % BALLOON_STYLES.length], path, i));

  // -------------------------------------------------------------------------
  // Birds: shared body mesh instanced once per bird + wing mesh instanced twice
  // -------------------------------------------------------------------------
  const birdBodyTemplate = (() => {
    const batch = new VoxelBatch({ seed: 0xb1d });
    const white = [1, 1, 1];
    batch.addBox(0, -0.16, 0, 0.36, 0.32, 0.96, white, { shade: false });
    batch.addBox(0, -0.07, 0.56, 0.24, 0.26, 0.3, white, { shade: false });
    batch.addBox(0, -0.02, -0.62, 0.2, 0.1, 0.4, white, { shade: false });
    const mesh = batch.build({
      name: 'bird-body-template',
      roughness: 0.95,
      metalness: 0,
      castShadow: false,
      receiveShadow: false,
    });
    return { geometry: mesh.geometry, material: mesh.material };
  })();

  const birdWingGeo = new THREE.BoxGeometry(1.08, 0.075, 0.5);
  birdWingGeo.translate(0.54, 0, 0);
  const birdWingMat = new THREE.MeshStandardMaterial({
    roughness: 0.92,
    metalness: 0,
    flatShading: true,
  });

  const birdBodyMesh = new THREE.InstancedMesh(birdBodyTemplate.geometry, birdBodyTemplate.material, BIRD_COUNT);
  birdBodyMesh.name = 'bird-bodies';
  birdBodyMesh.frustumCulled = false;
  birdBodyMesh.castShadow = false;
  birdBodyMesh.receiveShadow = false;
  birdBodyMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(birdBodyMesh);

  const birdWingMesh = new THREE.InstancedMesh(birdWingGeo, birdWingMat, BIRD_COUNT * 2);
  birdWingMesh.name = 'bird-wings';
  birdWingMesh.frustumCulled = false;
  birdWingMesh.castShadow = false;
  birdWingMesh.receiveShadow = false;
  birdWingMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(birdWingMesh);

  {
    const heronBodies = ['#f4dcc0', '#ffe8cc', '#e8c9a8', '#f2d8b8'];
    const heronWings = ['#d9b79d', '#e6c6aa'];
    const swiftBodies = ['#2a3050', '#353c60', '#232a48'];
    const swiftWings = ['#3a4368', '#2f3759'];
    let bi = 0;
    for (const flock of BIRD_FLOCKS) {
      for (let i = 0; i < flock.birds.length; i++) {
        let bodyHex;
        let wingHex;
        if (flock.id === 'herons') {
          if (i % 4 === 3) {
            bodyHex = '#2a3050';
            wingHex = '#3c456b';
          } else {
            bodyHex = heronBodies[i % heronBodies.length];
            wingHex = heronWings[i % heronWings.length];
          }
        } else if (i % 4 === 0) {
          bodyHex = '#f2d8b8';
          wingHex = '#d2b196';
        } else {
          bodyHex = swiftBodies[i % swiftBodies.length];
          wingHex = swiftWings[i % swiftWings.length];
        }
        _color.set(bodyHex);
        birdBodyMesh.setColorAt(bi, _color);
        _color.set(wingHex);
        birdWingMesh.setColorAt(bi * 2, _color);
        birdWingMesh.setColorAt(bi * 2 + 1, _color);
        bi++;
      }
    }
    if (birdBodyMesh.instanceColor) birdBodyMesh.instanceColor.needsUpdate = true;
    if (birdWingMesh.instanceColor) birdWingMesh.instanceColor.needsUpdate = true;
  }

  // -------------------------------------------------------------------------
  // Ambient motes (one additive THREE.Points cloud)
  // -------------------------------------------------------------------------
  const motePositions = new Float32Array(MOTE_COUNT * 3);
  const moteColors = new Float32Array(MOTE_COUNT * 3);
  const moteBaseColors = new Float32Array(MOTE_COUNT * 3);
  {
    for (let i = 0; i < MOTE_COUNT; i++) {
      const mote = MOTE_DATA[i];
      _color.set(mote.color);
      _color.multiplyScalar(mote.intensity);
      moteBaseColors[i * 3] = _color.r;
      moteBaseColors[i * 3 + 1] = _color.g;
      moteBaseColors[i * 3 + 2] = _color.b;
    }
  }
  const moteGeometry = new THREE.BufferGeometry();
  const motePosAttr = new THREE.BufferAttribute(motePositions, 3);
  const moteColorAttr = new THREE.BufferAttribute(moteColors, 3);
  motePosAttr.setUsage(THREE.DynamicDrawUsage);
  moteColorAttr.setUsage(THREE.DynamicDrawUsage);
  moteGeometry.setAttribute('position', motePosAttr);
  moteGeometry.setAttribute('color', moteColorAttr);
  moteGeometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 26, 0), 130);

  const moteMaterial = new THREE.PointsMaterial({
    size: 0.7,
    sizeAttenuation: true,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    fog: false,
  });
  const motes = new THREE.Points(moteGeometry, moteMaterial);
  motes.name = 'ambient-motes';
  motes.frustumCulled = false;
  motes.renderOrder = 5;
  group.add(motes);

  scene.add(group);

  // -------------------------------------------------------------------------
  // Public stats / state
  // -------------------------------------------------------------------------
  const stats = {
    cloudCubes: mainCloudCubes + bankCubes,
    cloudClusters: CLOUD_CLUSTERS.length,
    cloudBanks: CLOUD_BANKS.length,
    airships: airshipRefs.length,
    balloons: balloonRefs.length,
    birds: BIRD_COUNT,
    waterfallDrops: totalDrops,
    waterfallMist: totalMist,
    waterfallFoam: totalFoam,
    motes: MOTE_COUNT,
  };

  const state = {
    time: 0,
    cloudCubeTopMax,
    cloudBankTopMax,
    balloonCount: balloonRefs.length,
    airshipRadii: [],
    airshipPositions: [],
    balloonPositions: [],
  };

  let simTime = 0;

  function update(dt, elapsed) {
    const step = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.25) : 0;
    simTime += step;
    uTime.value = simTime;
    state.time = simTime;

    // ---- Voxel clouds (drift + wrap fade; cluster object moves) -------------
    for (let i = 0; i < cloudRefs.length; i++) {
      const ref = cloudRefs[i];
      const c = ref.cluster;
      const x = cloudClusterX(c.x, c.speed, simTime);
      const z = c.z + c.swayAmp * Math.sin(c.swayFreq * simTime + c.swayPhase);
      const fade = cloudWrapFade(x);
      ref.mesh.position.set(x, ref.baseY, z);
      ref.mesh.scale.setScalar(fade);
    }

    // ---- Waterfall drops, mist and foam ------------------------------------
    let idx = 0;
    for (let f = 0; f < WATERFALL_DATA.length; f++) {
      const data = WATERFALL_DATA[f];
      for (let i = 0; i < data.drops.length; i++) {
        sampleWaterfallDrop(data, data.drops[i], simTime, _dropOut);
        _vA.set(_dropOut.x, _dropOut.y, _dropOut.z);
        _vScale.set(
          _dropOut.sx > 1e-5 ? _dropOut.sx : 1e-5,
          _dropOut.sy > 1e-5 ? _dropOut.sy : 1e-5,
          _dropOut.sz > 1e-5 ? _dropOut.sz : 1e-5,
        );
        _mat.compose(_vA, _IDENTITY_Q, _vScale);
        dropsMesh.setMatrixAt(idx, _mat);
        idx++;
      }
    }
    dropsMesh.instanceMatrix.needsUpdate = true;

    idx = 0;
    for (let f = 0; f < WATERFALL_DATA.length; f++) {
      const data = WATERFALL_DATA[f];
      for (let i = 0; i < data.mists.length; i++) {
        sampleWaterfallMist(data, data.mists[i], simTime, _mistOut);
        _vA.set(_mistOut.x, _mistOut.y, _mistOut.z);
        const sc = _mistOut.scale > 1e-4 ? _mistOut.scale : 1e-4;
        _vScale.set(sc, sc * 0.82, sc);
        _mat.compose(_vA, _IDENTITY_Q, _vScale);
        mistMesh.setMatrixAt(idx, _mat);
        const k = _mistOut.alpha;
        _color.setRGB(
          mistBaseColors[idx * 3] * k,
          mistBaseColors[idx * 3 + 1] * k,
          mistBaseColors[idx * 3 + 2] * k,
        );
        mistMesh.setColorAt(idx, _color);
        idx++;
      }
    }
    mistMesh.instanceMatrix.needsUpdate = true;
    if (mistMesh.instanceColor) mistMesh.instanceColor.needsUpdate = true;

    idx = 0;
    for (let f = 0; f < WATERFALL_DATA.length; f++) {
      const data = WATERFALL_DATA[f];
      for (let i = 0; i < data.foams.length; i++) {
        sampleWaterfallFoam(data, data.foams[i], simTime, _foamOut);
        _vA.set(_foamOut.x, _foamOut.y, _foamOut.z);
        _vScale.set(_foamOut.scale, _foamOut.scale * 0.8, _foamOut.scale);
        _mat.compose(_vA, _IDENTITY_Q, _vScale);
        foamMesh.setMatrixAt(idx, _mat);
        idx++;
      }
    }
    foamMesh.instanceMatrix.needsUpdate = true;

    // ---- Airships ----------------------------------------------------------
    for (let i = 0; i < airshipRefs.length; i++) {
      const ref = airshipRefs[i];
      const path = ref.path;
      sampleAirship(path, simTime, _shipOut);
      _euler.set(_shipOut.pitch, _shipOut.yaw, _shipOut.roll, 'YXZ');
      ref.ship.position.set(_shipOut.x, _shipOut.y, _shipOut.z);
      ref.ship.quaternion.setFromEuler(_euler);
      ref.radius = _shipOut.radius;
      ref.x = _shipOut.x;
      ref.y = _shipOut.y;
      ref.z = _shipOut.z;

      const spinBase = simTime * path.propSpeed + path.propPhase;
      for (let k = 0; k < ref.propPositions.length; k++) {
        const p = ref.propPositions[k];
        const sign = k === 0 ? 1 : -1;
        _qA.setFromAxisAngle(_Z_AXIS, sign * spinBase + k * 1.9);
        _vA.copy(p);
        _mat.compose(_vA, _qA, _ONE);
        ref.propMesh.setMatrixAt(k, _mat);
      }
      ref.propMesh.instanceMatrix.needsUpdate = true;

      // Blinking navigation lamps: side pulse, steady warm tail, beacon strobe.
      const t = simTime;
      const off = path.phaseOffset;
      const sideWave = Math.sin(t * 3.3 + off * 2.0);
      const sidePulse = 0.2 + 0.8 * smoothstep(-0.15, 0.25, sideWave);
      const greenWave = Math.sin(t * 3.3 + off * 2.0 + 0.5);
      const greenPulse = 0.2 + 0.8 * smoothstep(-0.15, 0.25, greenWave);
      const tailPulse = 0.6 + 0.4 * (0.5 + 0.5 * Math.sin(t * 5.1 + off));
      const strobe = Math.pow(Math.max(0, Math.sin(t * 2.75 + off * 1.7)), 6);
      const beaconPulse = 0.12 + 0.88 * strobe;
      const nosePulse = 0.7 + 0.25 * Math.sin(t * 1.7 + off);
      for (let k = 0; k < AIRSHIP_NAV_LAMPS.length; k++) {
        const lamp = AIRSHIP_NAV_LAMPS[k];
        let brightness;
        if (lamp.kind === 'red') brightness = 3.0 * sidePulse;
        else if (lamp.kind === 'green') brightness = 2.8 * greenPulse;
        else if (lamp.kind === 'tail') brightness = 2.3 * tailPulse;
        else if (lamp.kind === 'beacon') brightness = 3.5 * beaconPulse;
        else brightness = 1.7 * nosePulse;
        _color.setRGB(lamp.rgb[0] * brightness, lamp.rgb[1] * brightness, lamp.rgb[2] * brightness);
        ref.navMesh.setColorAt(k, _color);
      }
      if (ref.navMesh.instanceColor) ref.navMesh.instanceColor.needsUpdate = true;
    }

    // ---- Balloons ----------------------------------------------------------
    for (let i = 0; i < balloonRefs.length; i++) {
      const ref = balloonRefs[i];
      sampleBalloon(ref.path, simTime, _balloonOut);
      ref.balloon.position.set(_balloonOut.x, _balloonOut.y, _balloonOut.z);
      ref.balloon.rotation.y = _balloonOut.yaw;
      ref.x = _balloonOut.x;
      ref.y = _balloonOut.y;
      ref.z = _balloonOut.z;
    }

    // ---- Birds -------------------------------------------------------------
    let bi = 0;
    for (let f = 0; f < BIRD_FLOCKS.length; f++) {
      const flock = BIRD_FLOCKS[f];
      for (let i = 0; i < flock.birds.length; i++) {
        sampleBird(flock, flock.birds[i], simTime, _birdOut);
        _vA.set(_birdOut.x, _birdOut.y, _birdOut.z);
        _euler.set(_birdOut.pitch, _birdOut.yaw, _birdOut.roll, 'YXZ');
        _qA.setFromEuler(_euler); // body orientation
        const s = _birdOut.size;
        _vScale.setScalar(s);
        _mat.compose(_vA, _qA, _vScale);
        birdBodyMesh.setMatrixAt(bi, _mat);

        // Wing extending along local +X.
        _qB.setFromAxisAngle(_Z_AXIS, _birdOut.flap);
        _qC.copy(_qA).multiply(_qB);
        _vB.set(0.15 * s, 0.06 * s, 0.04 * s).applyQuaternion(_qA).add(_vA);
        _mat.compose(_vB, _qC, _vScale);
        birdWingMesh.setMatrixAt(bi * 2, _mat);

        // Wing extending along local -X (mirrored with a Y half-turn).
        _qB.setFromAxisAngle(_Z_AXIS, -_birdOut.flap);
        _qC.copy(_qA).multiply(_qB);
        _qB.setFromAxisAngle(_Y_AXIS, Math.PI);
        _qC.multiply(_qB);
        _vB.set(-0.15 * s, 0.06 * s, 0.04 * s).applyQuaternion(_qA).add(_vA);
        _mat.compose(_vB, _qC, _vScale);
        birdWingMesh.setMatrixAt(bi * 2 + 1, _mat);

        bi++;
      }
    }
    birdBodyMesh.instanceMatrix.needsUpdate = true;
    birdWingMesh.instanceMatrix.needsUpdate = true;

    // ---- Ambient motes -----------------------------------------------------
    for (let i = 0; i < MOTE_COUNT; i++) {
      const mote = MOTE_DATA[i];
      sampleMote(mote, simTime, _moteOut);
      motePositions[i * 3] = _moteOut.x;
      motePositions[i * 3 + 1] = _moteOut.y;
      motePositions[i * 3 + 2] = _moteOut.z;
      const k = _moteOut.alpha;
      moteColors[i * 3] = moteBaseColors[i * 3] * k;
      moteColors[i * 3 + 1] = moteBaseColors[i * 3 + 1] * k;
      moteColors[i * 3 + 2] = moteBaseColors[i * 3 + 2] * k;
    }
    motePosAttr.needsUpdate = true;
    moteColorAttr.needsUpdate = true;
  }

  function getState() {
    state.airshipRadii.length = 0;
    state.airshipPositions.length = 0;
    for (let i = 0; i < airshipRefs.length; i++) {
      const ref = airshipRefs[i];
      state.airshipRadii.push(Math.hypot(ref.x, ref.z));
      state.airshipPositions.push([ref.x, ref.y, ref.z]);
    }
    state.balloonPositions.length = 0;
    for (let i = 0; i < balloonRefs.length; i++) {
      const ref = balloonRefs[i];
      state.balloonPositions.push([ref.x, ref.y, ref.z]);
    }
    return state;
  }

  update(0, 0);

  return { group, update, stats, getState };
}

// Re-exported for tests / integration diagnostics.
export const ENVIRONMENT_DIMENSIONS = {
  hullHalfExtents: HULL_HALF_EXTENTS,
  balloonHalfExtent: BALLOON_HALF_EXTENT,
  balloonTopLocal: BALLOON_TOP_LOCAL,
  balloonBottomLocal: BALLOON_BOTTOM_LOCAL,
};
