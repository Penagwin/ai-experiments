// Aurelia — air traffic and sky life.
// Voxel airships, hot-air balloons, bird flocks, sky rays and rising sky lanterns.
// Every motion is a pure function of `elapsed`, so the module is deterministic and
// frame-rate independent. Nothing here touches the DOM at import time.

import * as THREE from 'three';
import { PALETTE, inTrackReserve } from '../layout.js';
import { mulberry32, clamp, lerp, smoothstep, mixHex } from '../shared/utils.js';

const TAU = Math.PI * 2;
const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
const SEARCH_CONE_HEIGHT = 18;
const SEARCH_CONE = new THREE.ConeGeometry(3.4, SEARCH_CONE_HEIGHT, 24, 1, true);

// Soft volumetric searchlight: additive, front faces only, brightest just below
// the lamp, fading to zero at the far end and across the silhouette (view-facing
// falloff) so the cone has no hard beige surface or visible rim.
const SEARCHLIGHT_VERTEX = /* glsl */`
  varying float vFacing;
  varying float vAlong;
  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vec3 viewNormal = normalize(normalMatrix * normal);
    vec3 viewDir = normalize(-mvPosition.xyz);
    vFacing = clamp(dot(viewNormal, viewDir), 0.0, 1.0);
    vAlong = clamp((${SEARCH_CONE_HEIGHT.toFixed(1)} * 0.5 - position.y) / ${SEARCH_CONE_HEIGHT.toFixed(1)}, 0.0, 1.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;
const SEARCHLIGHT_FRAGMENT = /* glsl */`
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vFacing;
  varying float vAlong;
  void main() {
    float across = pow(vFacing, 2.6);
    float along = smoothstep(0.0, 0.06, vAlong) * pow(1.0 - vAlong, 2.0);
    float a = uOpacity * across * along;
    if (a < 0.002) discard;
    gl_FragColor = vec4(uColor, a);
  }
`;

const DEFAULT_ENV = { lightsOn: 0.8, nightFactor: 0.0, twilightFactor: 1.0, dayFactor: 0.3 };

// ---------------------------------------------------------------------------
// Scratch objects (no per-frame allocation).
// ---------------------------------------------------------------------------
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _q1 = new THREE.Quaternion();
const _e1 = new THREE.Euler();
const _c1 = new THREE.Color();
const _m1 = new THREE.Matrix4();
const _m2 = new THREE.Matrix4();
const _m3 = new THREE.Matrix4();
const _m4 = new THREE.Matrix4();
const _m5 = new THREE.Matrix4();
const _m6 = new THREE.Matrix4();
const _m7 = new THREE.Matrix4();
const _m8 = new THREE.Matrix4();
const _raySeg = { body: null, innerR: null, innerL: null, outerR: null, outerL: null };

function col(hex, shade = 1) {
  return new THREE.Color().setHex(hex).multiplyScalar(shade);
}

function blend(hexA, hexB, t, shade = 1) {
  return new THREE.Color().setHex(mixHex(hexA, hexB, clamp(t, 0, 1))).multiplyScalar(shade);
}

/** Compose a YXZ pose matrix: roll about local X, yaw about Y, pitch about local Z. */
function poseMatrix(out, x, y, z, roll, yaw, pitch, sx = 1, sy = sx, sz = sx) {
  _e1.set(roll, yaw, pitch, 'YXZ');
  _q1.setFromEuler(_e1);
  _v1.set(x, y, z);
  _v2.set(sx, sy, sz);
  return out.compose(_v1, _q1, _v2);
}

class VoxelList {
  constructor() {
    this.mats = [];
    this.colors = [];
  }

  add(x, y, z, sx, sy, sz, color) {
    this.mats.push(new THREE.Matrix4().makeScale(sx, sy, sz).setPosition(x, y, z));
    this.colors.push(color);
    return this;
  }

  get count() {
    return this.mats.length;
  }
}

function instantiate(list, material, name, dynamic = false) {
  const mesh = new THREE.InstancedMesh(UNIT_BOX, material, list.count);
  for (let i = 0; i < list.count; i++) {
    mesh.setMatrixAt(i, list.mats[i]);
    mesh.setColorAt(i, list.colors[i]);
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.instanceColor.needsUpdate = true;
  if (dynamic) mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.name = name;
  mesh.frustumCulled = false;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}

// ===========================================================================
// Airships
// ===========================================================================
// Lanes (verified against CONTRACT.md):
//   flagship: r (154, 106), body y 48.35..58.15  -> always below y 56, body r >= 101.5 > 95
//   medium:   r (118,  90), body y 56.15..64.85  -> always above y 56, clear of flagship/small
//   small:    r (139, 101), body y 58.75..65.87  -> always above y 56, cap 66 respected
const SHIP_DEFS = [
  {
    id: 'flagship',
    rx: 154, rz: 106, baseY: 53.6, bobAmp: 0.55, bobFreq: 0.31, bobPhase: 0.4,
    angSpeed: 0.042, dir: 1, angle0: 0.35, bankAmp: 0.05,
    L: 22, H: 5.8, W: 5.4, voxel: 0.72,
    finRows: 3, finExtV: 1.1, finExtH: 1.1, finLen: 3.8, finThick: 0.26,
    bands: [PALETTE.teal, PALETTE.cream, PALETTE.sandstone, PALETTE.gold, PALETTE.gold, PALETTE.cream, PALETTE.cream, PALETTE.terracotta],
    noseColor: PALETTE.gold, tailColor: PALETTE.terracotta,
    finColor: PALETTE.teal, finTrim: PALETTE.gold,
    gondola: {
      halfLen: 2.6, halfWidth: 1.2, top: -3.2, mainBottom: -4.4, bottom: -4.7,
      bowLen: 0.8, bowWidth: 0.85, bowTop: -3.45, bowBottom: -4.25,
      color: PALETTE.navy, keel: PALETTE.charcoal, roof: PALETTE.slate, trim: PALETTE.gold,
      bowColor: PALETTE.coral, strut: PALETTE.charcoal,
    },
    windowCount: 7, windowSize: 0.5,
    windowHex: [PALETTE.windowLit, PALETTE.windowWarm, PALETTE.windowLit, PALETTE.windowCool],
    props: [
      { x: -6.2, y: -0.2, z: 3.4, radius: 1.15, blades: 4, spin: 8.2, phase: 0.0 },
      { x: -6.2, y: -0.2, z: -3.4, radius: 1.15, blades: 4, spin: -8.2, phase: 1.1 },
      { x: -11.55, y: 0.0, z: 0.0, radius: 0.95, blades: 4, spin: 9.6, phase: 0.5 },
    ],
    propPod: { size: [1.25, 0.85, 0.85], color: PALETTE.charcoal, trim: PALETTE.gold },
    bladeColor: PALETTE.gold,
    lamp: [2.2, -4.35, 0.0],
  },
  {
    id: 'meridian',
    rx: 118, rz: 90, baseY: 60.9, bobAmp: 0.55, bobFreq: 0.37, bobPhase: 2.1,
    angSpeed: 0.052, dir: -1, angle0: 2.2, bankAmp: 0.055,
    L: 16, H: 5.0, W: 4.6, voxel: 0.6,
    finRows: 3, finExtV: 0.9, finExtH: 0.9, finLen: 2.9, finThick: 0.22,
    bands: [PALETTE.cobalt, PALETTE.cream, PALETTE.coral, PALETTE.cream, PALETTE.gold, PALETTE.copperVerdigris, PALETTE.cobalt],
    noseColor: PALETTE.gold, tailColor: PALETTE.cobalt,
    finColor: PALETTE.coral, finTrim: PALETTE.gold,
    gondola: {
      halfLen: 2.0, halfWidth: 1.0, top: -2.9, mainBottom: -3.9, bottom: -4.2,
      bowLen: 0.65, bowWidth: 0.72, bowTop: -3.1, bowBottom: -3.78,
      color: PALETTE.slate, keel: PALETTE.charcoal, roof: PALETTE.roofRed, trim: PALETTE.gold,
      bowColor: PALETTE.gold, strut: PALETTE.charcoal,
    },
    windowCount: 5, windowSize: 0.44,
    windowHex: [PALETTE.windowWarm, PALETTE.windowLit, PALETTE.windowCool, PALETTE.windowWarm],
    props: [
      { x: -5.0, y: -0.2, z: 3.0, radius: 0.95, blades: 4, spin: 9.4, phase: 0.4 },
      { x: -5.0, y: -0.2, z: -3.0, radius: 0.95, blades: 4, spin: -9.4, phase: 1.6 },
      { x: -8.55, y: 0.0, z: 0.0, radius: 0.75, blades: 4, spin: 10.8, phase: 0.9 },
    ],
    propPod: { size: [1.05, 0.72, 0.72], color: PALETTE.charcoal, trim: PALETTE.coral },
    bladeColor: PALETTE.coral,
    lamp: [1.6, -3.9, 0.0],
  },
  {
    id: 'lantern',
    rx: 139, rz: 101, baseY: 62.6, bobAmp: 0.25, bobFreq: 0.43, bobPhase: 4.4,
    angSpeed: 0.06, dir: 1, angle0: 4.6, bankAmp: 0.06,
    L: 13, H: 4.4, W: 4.0, voxel: 0.52,
    finRows: 3, finExtV: 0.75, finExtH: 0.75, finLen: 2.4, finThick: 0.2,
    bands: [PALETTE.coral, PALETTE.blush, PALETTE.cream, PALETTE.gold, PALETTE.cream, PALETTE.teal],
    noseColor: PALETTE.gold, tailColor: PALETTE.coral,
    finColor: PALETTE.navy, finTrim: PALETTE.gold,
    gondola: {
      halfLen: 1.6, halfWidth: 0.85, top: -2.5, mainBottom: -3.4, bottom: -3.6,
      bowLen: 0.55, bowWidth: 0.62, bowTop: -2.72, bowBottom: -3.32,
      color: PALETTE.navy, keel: PALETTE.charcoal, roof: PALETTE.copperVerdigris, trim: PALETTE.gold,
      bowColor: PALETTE.gold, strut: PALETTE.charcoal,
    },
    windowCount: 4, windowSize: 0.38,
    windowHex: [PALETTE.windowLit, PALETTE.windowWarm, PALETTE.windowLit, PALETTE.neonCyan],
    props: [
      { x: -4.0, y: -0.15, z: 2.55, radius: 0.8, blades: 4, spin: 10.2, phase: 0.2 },
      { x: -4.0, y: -0.15, z: -2.55, radius: 0.8, blades: 4, spin: -10.2, phase: 1.4 },
      { x: -6.95, y: 0.0, z: 0.0, radius: 0.6, blades: 4, spin: 11.6, phase: 0.7 },
    ],
    propPod: { size: [0.88, 0.62, 0.62], color: PALETTE.charcoal, trim: PALETTE.blush },
    bladeColor: PALETTE.gold,
    lamp: [1.3, -3.3, 0.0],
  },
];

const NAV_COLORS = {
  port: 0xff3b30,
  starboard: 0x3dff7a,
  tail: 0xfff4e0,
  beacon: 0xff4a2a,
  lamp: 0xfff0c8,
};

function addEnvelopeVoxels(list, spec) {
  const { L, H, W, voxel: vs } = spec;
  const rx = L / 2, ry = H / 2, rz = W / 2;
  const nx = Math.floor(rx / vs), ny = Math.floor(ry / vs), nz = Math.floor(rz / vs);
  const inside = (i, j, k) => {
    const x = i * vs, y = j * vs, z = k * vs;
    return (x * x) / (rx * rx) + (y * y) / (ry * ry) + (z * z) / (rz * rz) <= 1.0;
  };
  for (let i = -nx; i <= nx; i++) {
    for (let j = -ny; j <= ny; j++) {
      for (let k = -nz; k <= nz; k++) {
        if (!inside(i, j, k)) continue;
        if (
          inside(i + 1, j, k) && inside(i - 1, j, k) &&
          inside(i, j + 1, k) && inside(i, j - 1, k) &&
          inside(i, j, k + 1) && inside(i, j, k - 1)
        ) continue;
        const x = i * vs, y = j * vs, z = k * vs;
        let hex;
        if (x > rx - vs * 1.5) hex = spec.noseColor;
        else if (x < -rx + vs * 1.5) hex = spec.tailColor;
        else {
          const band = Math.min(spec.bands.length - 1, Math.floor(((x + rx) / L) * spec.bands.length));
          hex = spec.bands[band];
        }
        let shade = 1.0;
        if (y < -ry * 0.28) shade = 0.82;
        else if (y > ry * 0.35) shade = 1.07;
        shade *= 1 + 0.05 * (((Math.abs(i * 7 + k * 13 + j * 5)) % 3) - 1);
        list.add(x, y, z, vs, vs, vs, col(hex, shade));
      }
    }
  }
}

function addFins(list, spec) {
  const halfL = spec.L / 2, halfH = spec.H / 2, halfW = spec.W / 2;
  const rows = spec.finRows;
  const xMin = -halfL - 0.2;
  const dsV = spec.finExtV / rows;
  const dsH = spec.finExtH / rows;
  for (let p = 0; p < rows; p++) {
    const t = rows === 1 ? 0 : p / (rows - 1);
    const len = spec.finLen * lerp(1.0, 0.36, t);
    const cx = xMin + len / 2;
    const trim = p === rows - 1;
    const base = col(trim ? spec.finTrim : spec.finColor, trim ? 1.03 : 0.96);

    // Vertical fins: row 0 is a deep root that passes through the tapered tail,
    // so the fin reads as attached instead of floating off the hull.
    const vy0 = p === 0 ? halfH * 0.3 : halfH + p * dsV;
    const vy1 = halfH + (p + 1) * dsV;
    const vcy = (vy0 + vy1) / 2;
    const vh = vy1 - vy0;
    list.add(cx, vcy, 0, len, vh, spec.finThick, base);
    list.add(cx, -vcy, 0, len, vh, spec.finThick, base.clone().multiplyScalar(0.84));

    // Horizontal fins: same root overlap toward the tail centerline.
    const hz0 = p === 0 ? halfW * 0.3 : halfW + p * dsH;
    const hz1 = halfW + (p + 1) * dsH;
    const hcz = (hz0 + hz1) / 2;
    const hh = hz1 - hz0;
    list.add(cx, 0, hcz, len, spec.finThick * 0.85, hh, base.clone().multiplyScalar(0.95));
    list.add(cx, 0, -hcz, len, spec.finThick * 0.85, hh, base.clone().multiplyScalar(0.88));
  }
}

function addGondola(solids, glows, spec) {
  const g = spec.gondola;
  const hMain = g.top - g.mainBottom;
  const hKeel = g.mainBottom - g.bottom;

  solids.add(0, (g.top + g.mainBottom) / 2, 0, 2 * g.halfLen, hMain, 2 * g.halfWidth, col(g.color));
  if (hKeel > 0) {
    solids.add(0, (g.mainBottom + g.bottom) / 2, 0, 2 * g.halfLen * 0.78, hKeel, 2 * g.halfWidth * 0.7, col(g.keel));
  }
  const hBow = g.bowTop - g.bowBottom;
  const yBow = (g.bowTop + g.bowBottom) / 2;
  for (const sign of [1, -1]) {
    solids.add(sign * (g.halfLen + g.bowLen / 2), yBow, 0, g.bowLen, hBow, 2 * g.bowWidth, col(g.bowColor));
  }
  // Roof rim and side trim rails.
  solids.add(0, g.top + 0.07, 0, 2 * g.halfLen * 0.9, 0.14, 2 * g.halfWidth + 0.1, col(g.roof));
  for (const sign of [1, -1]) {
    solids.add(0, g.top - 0.2, sign * (g.halfWidth + 0.035), 2 * g.halfLen * 0.98, 0.12, 0.1, col(g.trim));
  }
  // Suspension struts up into the envelope.
  const strutY = g.top + 0.12 + 0.275;
  for (const sx of [1, -1]) {
    for (const sz of [1, -1]) {
      solids.add(sx * g.halfLen * 0.68, strutY, sz * g.halfWidth * 0.62, 0.22, 0.55, 0.22, col(g.strut));
    }
  }

  // Lit cabin windows (per-instance warm/cool tint; brightness driven by lightsOn).
  const n = spec.windowCount, ws = spec.windowSize;
  const span = g.halfLen * 0.84;
  const step = n > 1 ? (2 * span) / (n - 1) : 0;
  let wi = 0;
  for (let i = 0; i < n; i++) {
    const x = n > 1 ? -span + i * step : 0;
    for (const sz of [1, -1]) {
      const hex = spec.windowHex[wi % spec.windowHex.length];
      wi++;
      glows.add(x, g.top - 0.62, sz * (g.halfWidth + 0.055), ws, ws * 0.92, 0.12, col(hex));
    }
  }
  // Bow and stern windows.
  for (const sz of [1, -1]) {
    glows.add(g.halfLen + g.bowLen + 0.02, yBow, sz * g.bowWidth * 0.45, 0.12, ws * 0.8, ws * 0.78, col(spec.windowHex[3 % spec.windowHex.length]));
  }
  glows.add(-g.halfLen - g.bowLen - 0.02, yBow, 0, 0.12, ws * 0.7, ws * 0.9, col(spec.windowHex[1 % spec.windowHex.length]));
}

function addPropPods(list, spec) {
  const halfW = spec.W / 2;
  const pod = spec.propPod;
  for (const p of spec.props) {
    if (Math.abs(p.z) > 0.1) {
      const sign = Math.sign(p.z);
      list.add(p.x - 0.7, p.y, p.z, pod.size[0], pod.size[1], pod.size[2], col(pod.color));
      const zInner = sign * halfW * 0.65;
      const zOuter = sign * (Math.abs(p.z) - 0.35);
      const zc = (zInner + zOuter) / 2;
      const zl = Math.abs(zOuter - zInner);
      list.add(p.x - 0.7, p.y + 0.26, zc, 1.25, 0.34, zl, col(pod.trim));
      list.add(p.x - 0.7, p.y + pod.size[1] / 2 + 0.03, p.z, pod.size[0] * 0.8, 0.07, pod.size[2] * 0.8, col(pod.trim));
    } else {
      list.add(p.x + 0.5, p.y, p.z, 0.85, 0.72, 0.72, col(pod.color));
      list.add(p.x + 0.5, p.y, p.z, 0.5, 0.86, 0.86, col(pod.trim));
    }
  }
}

// ===========================================================================
// Hot-air balloons
// ===========================================================================
// Outer lanes: orbit radii 114..159 (radial wobble 1.2), centre y 43.95..44.85.
// Whole balloon body r >= 110.2 > 104; top <= 47.5 below flagship bottom 48.35;
// basket bottom 39.5 above bird ceiling ~38.9 and satellite landmarks (35).
const BALLOON_DEFS = [
  { radius: 114, angSpeed: 0.03, theta0: 0.2, driftAmp: 1.2, driftFreq: 0.17, driftPhase: 0.3, yBase: 44.4, bobAmp: 0.45, bobFreq: 0.34, bobPhase: 0.2, spin: 0.09, yaw0: 0.4, yawSwayAmp: 0.32, yawSwayPhase: 0.7, swayFreq: 0.42, swayPhase: 0.1, palette: [PALETTE.cream, PALETTE.terracotta, PALETTE.gold, PALETTE.cream, PALETTE.coral, PALETTE.teal] },
  { radius: 123, angSpeed: -0.026, theta0: 1.4, driftAmp: 1.2, driftFreq: 0.14, driftPhase: 1.2, yBase: 44.35, bobAmp: 0.42, bobFreq: 0.29, bobPhase: 1.3, spin: -0.07, yaw0: 1.8, yawSwayAmp: 0.28, yawSwayPhase: 1.9, swayFreq: 0.37, swayPhase: 1.4, palette: [PALETTE.teal, PALETTE.cream, PALETTE.turquoise, PALETTE.gold, PALETTE.cream, PALETTE.blush] },
  { radius: 132, angSpeed: 0.036, theta0: 2.6, driftAmp: 1.2, driftFreq: 0.2, driftPhase: 2.4, yBase: 44.45, bobAmp: 0.46, bobFreq: 0.41, bobPhase: 2.5, spin: 0.08, yaw0: 3.1, yawSwayAmp: 0.35, yawSwayPhase: 3.0, swayFreq: 0.45, swayPhase: 2.7, palette: [PALETTE.coral, PALETTE.cream, PALETTE.blush, PALETTE.gold, PALETTE.cream, PALETTE.navy] },
  { radius: 141, angSpeed: -0.022, theta0: 3.8, driftAmp: 1.2, driftFreq: 0.16, driftPhase: 3.6, yBase: 44.38, bobAmp: 0.43, bobFreq: 0.37, bobPhase: 3.7, spin: -0.1, yaw0: 4.4, yawSwayAmp: 0.3, yawSwayPhase: 4.2, swayFreq: 0.4, swayPhase: 3.9, palette: [PALETTE.cobalt, PALETTE.cream, PALETTE.gold, PALETTE.cream, PALETTE.turquoise, PALETTE.coral] },
  { radius: 150, angSpeed: 0.028, theta0: 5.0, driftAmp: 1.2, driftFreq: 0.19, driftPhase: 4.8, yBase: 44.42, bobAmp: 0.47, bobFreq: 0.31, bobPhase: 5.0, spin: 0.06, yaw0: 5.5, yawSwayAmp: 0.33, yawSwayPhase: 5.3, swayFreq: 0.44, swayPhase: 5.1, palette: [PALETTE.blush, PALETTE.cream, PALETTE.coral, PALETTE.cream, PALETTE.gold, PALETTE.teal] },
  { radius: 159, angSpeed: -0.033, theta0: 5.9, driftAmp: 1.2, driftFreq: 0.15, driftPhase: 5.9, yBase: 44.37, bobAmp: 0.41, bobFreq: 0.44, bobPhase: 5.9, spin: -0.08, yaw0: 6.2, yawSwayAmp: 0.29, yawSwayPhase: 6.1, swayFreq: 0.39, swayPhase: 6.0, palette: [PALETTE.ochre, PALETTE.cream, PALETTE.brick, PALETTE.gold, PALETTE.cream, PALETTE.slate] },
];

const BALLOON_VS = 0.58;
const BALLOON_RADIUS = 2.5;
const BALLOON_HALF_HEIGHT = 2.6;
const BALLOON_BURNER_LOCAL = new THREE.Matrix4().makeScale(0.48, 0.4, 0.48).setPosition(0, -2.9, 0);

function buildBalloonEnvelopeEntries(palette, seed) {
  const vs = BALLOON_VS;
  const R = BALLOON_RADIUS, Hr = BALLOON_HALF_HEIGHT;
  const nx = Math.floor(R / vs), ny = Math.floor(Hr / vs);
  const inside = (i, j, k) => {
    const x = i * vs, y = j * vs, z = k * vs;
    return (x * x + z * z) / (R * R) + (y * y) / (Hr * Hr) <= 1.0;
  };
  const entries = [];
  for (let i = -nx; i <= nx; i++) {
    for (let j = -ny; j <= ny; j++) {
      for (let k = -nx; k <= nx; k++) {
        if (!inside(i, j, k)) continue;
        if (
          inside(i + 1, j, k) && inside(i - 1, j, k) &&
          inside(i, j + 1, k) && inside(i, j - 1, k) &&
          inside(i, j, k + 1) && inside(i, j, k - 1)
        ) continue;
        const x = i * vs, y = j * vs, z = k * vs;
        const ang = Math.atan2(z, x);
        const gore = Math.floor(((ang + Math.PI) / TAU) * 10);
        const band = Math.min(4, Math.floor(((y + Hr) / (2 * Hr)) * 5));
        let hex = palette[(((gore + band * 2 + seed) % palette.length) + palette.length) % palette.length];
        if (y < -Hr * 0.72) hex = PALETTE.charcoal;
        else if (y > Hr * 0.8) hex = palette[(seed + 2) % palette.length];
        const shade = y < -Hr * 0.3 ? 0.82 : (y > Hr * 0.3 ? 1.05 : 1.0);
        entries.push({
          m: new THREE.Matrix4().makeScale(vs, vs, vs).setPosition(x, y, z),
          color: col(hex, shade),
        });
      }
    }
  }
  return entries;
}

function buildBalloonBasketTemplate() {
  const wicker = mixHex(PALETTE.soil, PALETTE.ochre, 0.35);
  const list = [
    { m: new THREE.Matrix4().makeScale(1.7, 1.05, 1.5).setPosition(0, -3.75, 0), color: col(wicker) },
    { m: new THREE.Matrix4().makeScale(1.92, 0.2, 1.72).setPosition(0, -3.26, 0), color: col(PALETTE.brick) },
    { m: new THREE.Matrix4().makeScale(1.25, 0.16, 1.1).setPosition(0, -4.35, 0), color: col(PALETTE.charcoal) },
  ];
  for (const sx of [1, -1]) {
    for (const sz of [1, -1]) {
      list.push({
        m: new THREE.Matrix4().makeScale(0.1, 0.85, 0.1).setPosition(sx * 0.62, -2.92, sz * 0.52),
        color: col(PALETTE.slate),
      });
    }
  }
  return list;
}

// ===========================================================================
// Bird flocks
// ===========================================================================
// Flock orbits: min radius 104 / 116 / 132, y 36.2..38.9, under balloon baskets
// (39.5) and above satellite landmarks (35). Flock sizes 22 / 20 / 24.
const FLOCK_DEFS = [
  { rx: 114, rz: 104, yBase: 37.55, bobAmp: 0.25, bobFreq: 0.42, bobPhase: 0.5, angSpeed: 0.07, dir: 1, theta0: 0.6, count: 22, bodyHex: PALETTE.cream, bodyAltHex: PALETTE.limestone, wingHex: PALETTE.cloudShade, wingAltHex: PALETTE.limestone },
  { rx: 128, rz: 116, yBase: 37.65, bobAmp: 0.22, bobFreq: 0.36, bobPhase: 2.1, angSpeed: 0.06, dir: -1, theta0: 2.4, count: 20, bodyHex: PALETTE.slate, bodyAltHex: PALETTE.charcoal, wingHex: PALETTE.navy, wingAltHex: PALETTE.slate },
  { rx: 146, rz: 132, yBase: 37.5, bobAmp: 0.26, bobFreq: 0.47, bobPhase: 4.0, angSpeed: 0.052, dir: 1, theta0: 4.4, count: 24, bodyHex: PALETTE.gold, bodyAltHex: PALETTE.ochre, wingHex: PALETTE.coral, wingAltHex: PALETTE.terracotta },
];

const BIRD_BODY_PARTS = [
  new THREE.Matrix4().makeScale(0.8, 0.2, 0.28),
  new THREE.Matrix4().makeScale(0.22, 0.18, 0.2).setPosition(0.45, 0.04, 0),
  new THREE.Matrix4().makeScale(0.32, 0.12, 0.24).setPosition(-0.46, 0.02, 0),
];

// ===========================================================================
// Sky rays / cloud mantas
// ===========================================================================
// Nested loops kept in separate annuli:
//   ray 0: orbit ( 92,  88), half-span 6.0, y 68.4..74.2
//   ray 1: orbit (130, 126), half-span 7.2, y 68.6..75.4
//   ray 2: orbit (112, 107), half-span 6.4, y 68.9..75.0
const RAY_DEFS = [
  {
    id: 'dawn', rx: 92, rz: 88, yBase: 71.4, bobAmp: 0.35, bobFreq: 0.33, bobPhase: 0.4,
    angSpeed: 0.058, dir: 1, theta0: 0.2, halfSpan: 6.0, wingOmega: 1.35, wingPhase: 0.3,
    topHex: PALETTE.cobalt, midHex: PALETTE.navy, bellyHex: PALETTE.turquoise,
    wingHex: PALETTE.teal, wingTipHex: PALETTE.turquoise, glowHex: PALETTE.neonCyan, spineHex: PALETTE.gold,
  },
  {
    id: 'dusk', rx: 130, rz: 126, yBase: 72.0, bobAmp: 0.35, bobFreq: 0.27, bobPhase: 2.0,
    angSpeed: 0.044, dir: -1, theta0: 2.7, halfSpan: 7.2, wingOmega: 1.22, wingPhase: 2.1,
    topHex: PALETTE.navy, midHex: PALETTE.cobalt, bellyHex: PALETTE.blush,
    wingHex: PALETTE.cobalt, wingTipHex: PALETTE.blush, glowHex: PALETTE.neonPink, spineHex: PALETTE.gold,
  },
  {
    id: 'mint', rx: 112, rz: 107, yBase: 72.0, bobAmp: 0.3, bobFreq: 0.39, bobPhase: 4.1,
    angSpeed: 0.051, dir: 1, theta0: 4.4, halfSpan: 6.4, wingOmega: 1.48, wingPhase: 4.3,
    topHex: PALETTE.teal, midHex: PALETTE.navy, bellyHex: PALETTE.cream,
    wingHex: PALETTE.copperVerdigris, wingTipHex: PALETTE.gold, glowHex: PALETTE.gold, spineHex: PALETTE.windowCool,
  },
];

const RAY_CHUNK_KEYS = ['body', 'innerR', 'innerL', 'outerR', 'outerL'];

function buildRayChunks(spec, seed) {
  const chunks = { body: [], innerR: [], innerL: [], outerR: [], outerL: [] };
  const vs = 0.5;
  const rxB = 2.5, ryB = 0.62, rzB = 1.0;

  // Body: flattened voxel diamond.
  for (let i = -5; i <= 5; i++) {
    for (let j = -1; j <= 1; j++) {
      for (let k = -2; k <= 2; k++) {
        const x = i * vs, y = j * vs, z = k * vs;
        if ((x * x) / (rxB * rxB) + (y * y) / (ryB * ryB) + (z * z) / (rzB * rzB) > 1.0) continue;
        let hex;
        if (y > 0.2) hex = mixHex(spec.topHex, spec.midHex, 0.5 + 0.5 * Math.sin(x * 0.9 + seed));
        else if (y < -0.2) hex = spec.bellyHex;
        else hex = mixHex(spec.midHex, spec.topHex, 0.45);
        const shade = y < -0.2 ? 0.86 : 1.0;
        chunks.body.push({
          m: new THREE.Matrix4().makeScale(vs, vs, vs).setPosition(x, y, z),
          color: col(hex, shade),
        });
      }
    }
  }
  // Nose horns and tapering tail.
  for (const sz of [1, -1]) {
    chunks.body.push({
      m: new THREE.Matrix4().makeScale(0.62, 0.3, 0.4).setPosition(2.72, 0.12, sz * 0.55),
      color: col(spec.midHex, 0.95),
    });
  }
  chunks.body.push({ m: new THREE.Matrix4().makeScale(0.55, 0.34, 0.5).setPosition(-2.85, 0, 0), color: col(spec.wingTipHex) });
  chunks.body.push({ m: new THREE.Matrix4().makeScale(0.4, 0.26, 0.34).setPosition(-3.25, 0, 0), color: col(spec.wingTipHex, 0.9) });
  chunks.body.push({ m: new THREE.Matrix4().makeScale(0.34, 0.2, 0.24).setPosition(-3.6, 0.02, 0), color: col(spec.glowHex), glow: true });
  // Glowing dorsal spine.
  for (let i = -2; i <= 2; i++) {
    chunks.body.push({
      m: new THREE.Matrix4().makeScale(0.3, 0.24, 0.34).setPosition(i * 0.9, 0.86, 0),
      color: col(spec.spineHex, 0.95 + 0.08 * Math.abs(i)),
      glow: true,
    });
  }

  // Wings: two segments per side, voxel rows along the span.
  const shoulderZ = 0.85;
  const totalLen = spec.halfSpan - shoulderZ;
  const innerLen = totalLen * 0.52;
  const outerLen = totalLen - innerLen;
  const step = 0.55;

  for (const side of [1, -1]) {
    const innerKey = side > 0 ? 'innerR' : 'innerL';
    const outerKey = side > 0 ? 'outerR' : 'outerL';
    const nInner = Math.max(1, Math.round(innerLen / step));
    const dIn = innerLen / nInner;
    for (let r = 0; r < nInner; r++) {
      const z = (r + 0.5) * dIn;
      const t = z / innerLen;
      const chord = lerp(2.15, 1.35, t);
      const xC = -0.35 - z * 0.22;
      const thick = lerp(0.46, 0.34, t);
      const shade = r % 2 === 0 ? 1.0 : 0.92;
      const hex = mixHex(spec.topHex, spec.wingHex, t);
      chunks[innerKey].push({
        m: new THREE.Matrix4().makeScale(chord, thick, dIn + 0.02).setPosition(xC, 0, side * z),
        color: col(hex, shade),
      });
      if (r === 0 || r === nInner - 1) {
        chunks[innerKey].push({
          m: new THREE.Matrix4().makeScale(0.2, 0.2, 0.42).setPosition(xC + chord * 0.5 + 0.02, 0.06, side * z),
          color: col(spec.glowHex, 0.95),
          glow: true,
        });
      }
    }
    const nOuter = Math.max(1, Math.round(outerLen / step));
    const dOut = outerLen / nOuter;
    for (let r = 0; r < nOuter; r++) {
      const z = (r + 0.5) * dOut;
      const t = z / outerLen;
      const zw = innerLen + z;
      const chord = lerp(1.4, 0.55, t);
      const xC = -0.35 - zw * 0.22 - 0.04 * t;
      const thick = lerp(0.34, 0.2, t);
      const shade = r % 2 === 0 ? 1.0 : 0.9;
      const hex = mixHex(spec.wingHex, spec.wingTipHex, t);
      chunks[outerKey].push({
        m: new THREE.Matrix4().makeScale(chord, thick, dOut + 0.02).setPosition(xC, 0, side * z),
        color: col(hex, shade),
      });
      if (r === nOuter - 1) {
        chunks[outerKey].push({
          m: new THREE.Matrix4().makeScale(0.36, 0.24, 0.4).setPosition(xC - chord * 0.15, 0.06, side * z),
          color: col(spec.glowHex, 1.05),
          glow: true,
        });
      }
    }
  }
  return { chunks, innerLen };
}

// ===========================================================================
// Sky lanterns
// ===========================================================================
const LANTERN_COUNT = 54;
// Outer ring lane: swept paths stay in r [64.5, 79], so lanterns rise outside the
// building band yet inside the spire camera orbit (r >= 83). Top stays <= 54.
const LANTERN_RING_INNER = 64;
const LANTERN_RING_OUTER = 77;
const LANTERN_INNER_CLAMP = 64.5;
const LANTERN_OUTER_CLAMP = 79;
const LANTERN_TOP_MIN = 50;
const LANTERN_TOP_MAX = 54;
const LANTERN_BASE_MIN = 30;
const LANTERN_BASE_SPAN = 3;
const LANTERN_PAPER = [
  PALETTE.windowWarm, PALETTE.gold, PALETTE.ochre, PALETTE.windowLit,
  PALETTE.windowWarm, PALETTE.blush, PALETTE.gold, PALETTE.coral,
];
// Little paper lantern silhouette: a wide lower panel with a narrower shoulder,
// capped by a top ring, bottom rim and a short tassel.
const LANTERN_PAPER_PARTS = [
  new THREE.Matrix4().makeScale(0.4, 0.3, 0.4).setPosition(0, -0.09, 0),
  new THREE.Matrix4().makeScale(0.32, 0.22, 0.32).setPosition(0, 0.16, 0),
];
const LANTERN_TRIM_MATS = [
  new THREE.Matrix4().makeScale(0.27, 0.05, 0.27).setPosition(0, 0.295, 0),
  new THREE.Matrix4().makeScale(0.33, 0.055, 0.33).setPosition(0, -0.265, 0),
  new THREE.Matrix4().makeScale(0.06, 0.1, 0.06).setPosition(0, -0.34, 0),
];
const LANTERN_TRIM_COLORS = [PALETTE.gold, PALETTE.brick, PALETTE.brick];

function colliderTopInCorridor(colliders, x, z, wx, wz, margin) {
  if (!colliders || colliders.length === 0) return -Infinity;
  const minX = Math.min(x, x + wx) - margin;
  const maxX = Math.max(x, x + wx) + margin;
  const minZ = Math.min(z, z + wz) - margin;
  const maxZ = Math.max(z, z + wz) + margin;
  let top = -Infinity;
  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    if (!c) continue;
    if (!(c.maxX >= minX && c.minX <= maxX && c.maxZ >= minZ && c.minZ <= maxZ)) continue;
    if (typeof c.maxY === 'number' && Number.isFinite(c.maxY) && c.maxY > top) top = c.maxY;
  }
  return top;
}

function buildLanternSpecs(rng, colliders) {
  const specs = [];
  const WIND_X = 0.8, WIND_Z = 0.6;
  for (let i = 0; i < LANTERN_COUNT; i++) {
    const slot = (i / LANTERN_COUNT) * TAU + (rng() - 0.5) * 0.7;
    let spec = null;

    for (let pass = 0; pass < 2 && !spec; pass++) {
      const strict = pass === 0;
      const tries = 80;
      for (let a = 0; a < tries && !spec; a++) {
        const ang = slot + (rng() - 0.5) * (strict ? 0.9 : 1.8) + a * 0.29;
        const rad = LANTERN_RING_INNER + rng() * (LANTERN_RING_OUTER - LANTERN_RING_INNER);
        const x = Math.cos(ang) * rad;
        const z = Math.sin(ang) * rad;
        const swayAmp = strict ? 0.32 + rng() * 0.22 : 0.3;
        const driftDist = strict ? 1.4 + rng() * 2.0 : 0.7;
        let wx = WIND_X * driftDist;
        let wz = WIND_Z * driftDist;
        // Keep the whole swept path inside the ring lane.
        const endR = Math.hypot(x + wx, z + wz);
        let k = 1;
        if (endR > LANTERN_OUTER_CLAMP) k = Math.min(k, (LANTERN_OUTER_CLAMP - rad) / Math.max(0.001, endR - rad));
        if (endR < LANTERN_INNER_CLAMP) k = Math.min(k, (rad - LANTERN_INNER_CLAMP) / Math.max(0.001, rad - endR));
        k = Math.max(0, k);
        wx *= k;
        wz *= k;

        // Keep the whole swept column clear of rail corridors and station plazas.
        let railOK = true;
        for (let q = 0; q <= 4; q++) {
          if (inTrackReserve(x + wx * (q / 4), z + wz * (q / 4), 1.3 + swayAmp)) { railOK = false; break; }
        }
        if (!railOK) continue;

        const baseStart = LANTERN_BASE_MIN + rng() * LANTERN_BASE_SPAN;
        const topY = LANTERN_TOP_MIN + rng() * (LANTERN_TOP_MAX - LANTERN_TOP_MIN);
        const margin = 1.0 + swayAmp;
        const obstructTop = colliderTopInCorridor(colliders, x, z, wx, wz, margin);
        const startY = Math.max(baseStart, obstructTop + 1.5);
        if (startY > topY - 7.0) continue;

        spec = { x0: x, z0: z, wx, wz, startY, topY, swayAmp };
        break;
      }
    }

    if (!spec) {
      // Deterministic last resort: release from above any structures in the corridor.
      const ang = slot;
      const rad = LANTERN_RING_INNER + 2 + (i % 5) * 2.6;
      const x = Math.cos(ang) * rad;
      const z = Math.sin(ang) * rad;
      const wx = WIND_X * 0.6, wz = WIND_Z * 0.6;
      const obstructTop = colliderTopInCorridor(colliders, x, z, wx, wz, 1.6);
      const startY = clamp(Math.max(LANTERN_BASE_MIN, obstructTop + 1.6), LANTERN_BASE_MIN, LANTERN_TOP_MAX - 7);
      spec = { x0: x, z0: z, wx, wz, startY, topY: LANTERN_TOP_MAX, swayAmp: 0.3 };
    }

    spec.riseSpeed = 1.05 + rng() * 0.55;
    spec.period = Math.max(4, (spec.topY - spec.startY) / spec.riseSpeed);
    spec.phase = rng();
    spec.swayFreq = 0.42 + rng() * 0.36;
    spec.swayPhase = rng() * TAU;
    spec.swayZAmp = 0.7 + rng() * 0.5;
    spec.spin = (rng() - 0.5) * 0.9;
    spec.yaw0 = rng() * TAU;
    spec.size = 0.85 + rng() * 0.15;
    spec.fadeIn = 0.05;
    spec.fadeOut = 0.08;
    spec.flickerFreq = 4.2 + rng() * 3.2;
    spec.flickerPhase = rng() * TAU;
    spec.paper = col(LANTERN_PAPER[Math.floor(rng() * LANTERN_PAPER.length) % LANTERN_PAPER.length]);
    specs.push(spec);
  }
  return specs;
}

// ===========================================================================
// Module factory
// ===========================================================================
export function createAirTraffic(scene, options = {}) {
  const colliders = Array.isArray(options.colliders) ? options.colliders : [];
  const group = new THREE.Group();
  group.name = 'air-traffic';
  if (scene && typeof scene.add === 'function') scene.add(group);

  const rng = mulberry32(0xa17c0de);

  const materials = {
    solid: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82, metalness: 0.04 }),
    prop: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0.35 }),
    glowWindow: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    glowNav: new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }),
    glowBurner: new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }),
    glowRay: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    glowLantern: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    searchlight: new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(0xffd9a0).multiplyScalar(1.15) },
        uOpacity: { value: 0 },
      },
      vertexShader: SEARCHLIGHT_VERTEX,
      fragmentShader: SEARCHLIGHT_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
    }),
  };

  // -------------------------------------------------------------------------
  // Airships
  // -------------------------------------------------------------------------
  const ships = [];
  const propEntries = [];

  for (let si = 0; si < SHIP_DEFS.length; si++) {
    const spec = SHIP_DEFS[si];
    const solids = new VoxelList();
    const windowList = new VoxelList();
    addEnvelopeVoxels(solids, spec);
    addFins(solids, spec);
    addGondola(solids, windowList, spec);
    addPropPods(solids, spec);

    const shipGroup = new THREE.Group();
    shipGroup.name = `airship-${si}-${spec.id}`;
    shipGroup.add(instantiate(solids, materials.solid, `airship-${si}-solid`));
    shipGroup.add(instantiate(windowList, materials.glowWindow, `airship-${si}-windows`));

    const navList = new VoxelList();
    const navLights = [];
    const navDefs = [
      { kind: 'port', p: [spec.L * 0.28, spec.H * 0.04, -(spec.W / 2 + 0.12)], size: 0.3 },
      { kind: 'starboard', p: [spec.L * 0.28, spec.H * 0.04, spec.W / 2 + 0.12], size: 0.3 },
      { kind: 'tail', p: [-spec.L / 2 - 0.25, 0, 0], size: 0.28 },
      { kind: 'beacon', p: [0, spec.H / 2 + 0.12, 0], size: 0.34 },
      { kind: 'lamp', p: [spec.lamp[0], spec.lamp[1] - 0.08, spec.lamp[2]], size: 0.32 },
    ];
    for (const nd of navDefs) {
      const base = col(NAV_COLORS[nd.kind]);
      navList.add(nd.p[0], nd.p[1], nd.p[2], nd.size, nd.size, nd.size, base.clone());
      navLights.push({ kind: nd.kind, base });
    }
    const navMesh = instantiate(navList, materials.glowNav, `airship-${si}-nav`);
    shipGroup.add(navMesh);

    const lampPivot = new THREE.Group();
    lampPivot.name = `airship-${si}-lamp-pivot`;
    lampPivot.position.set(spec.lamp[0], spec.lamp[1], spec.lamp[2]);
    lampPivot.rotation.z = 0.24;
    const coneMesh = new THREE.Mesh(SEARCH_CONE, materials.searchlight);
    coneMesh.name = `airship-${si}-searchlight`;
    coneMesh.position.y = -SEARCH_CONE_HEIGHT / 2;
    coneMesh.frustumCulled = false;
    coneMesh.renderOrder = 3;
    lampPivot.add(coneMesh);
    shipGroup.add(lampPivot);

    group.add(shipGroup);
    ships.push({
      spec, index: si, group: shipGroup, matrix: new THREE.Matrix4(),
      navMesh, navLights, coneMesh,
    });

    for (const p of spec.props) {
      propEntries.push({
        ship: si, x: p.x, y: p.y, z: p.z, radius: p.radius,
        blades: p.blades, spin: p.spin, phase: p.phase, start: 0,
      });
    }
  }

  let propTotal = 0;
  for (const pe of propEntries) propTotal += pe.blades;
  const propMesh = new THREE.InstancedMesh(UNIT_BOX, materials.prop, propTotal);
  propMesh.name = 'airship-propellers';
  propMesh.frustumCulled = false;
  propMesh.castShadow = false;
  propMesh.receiveShadow = false;
  propMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  {
    let pi = 0;
    for (const pe of propEntries) {
      pe.start = pi;
      const clr = col(SHIP_DEFS[pe.ship].bladeColor, 0.96);
      for (let k = 0; k < pe.blades; k++) propMesh.setColorAt(pi++, clr);
    }
    propMesh.instanceColor.needsUpdate = true;
  }
  group.add(propMesh);

  // -------------------------------------------------------------------------
  // Hot-air balloons
  // -------------------------------------------------------------------------
  const balloons = [];
  let balloonEnvTotal = 0;
  for (let bi = 0; bi < BALLOON_DEFS.length; bi++) {
    const def = BALLOON_DEFS[bi];
    const envEntries = buildBalloonEnvelopeEntries(def.palette, bi * 2 + 1);
    balloons.push({ def, index: bi, envStart: balloonEnvTotal, envCount: envEntries.length, envEntries, matrix: new THREE.Matrix4() });
    balloonEnvTotal += envEntries.length;
  }

  const balloonEnvMesh = new THREE.InstancedMesh(UNIT_BOX, materials.solid, balloonEnvTotal);
  balloonEnvMesh.name = 'balloon-envelopes';
  balloonEnvMesh.frustumCulled = false;
  balloonEnvMesh.castShadow = false;
  balloonEnvMesh.receiveShadow = false;
  balloonEnvMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  {
    let idx = 0;
    for (const b of balloons) {
      for (const e of b.envEntries) {
        balloonEnvMesh.setMatrixAt(idx, e.m);
        balloonEnvMesh.setColorAt(idx, e.color);
        idx++;
      }
    }
    balloonEnvMesh.instanceMatrix.needsUpdate = true;
    balloonEnvMesh.instanceColor.needsUpdate = true;
  }
  group.add(balloonEnvMesh);

  const basketTemplate = buildBalloonBasketTemplate();
  const balloonBasketMesh = new THREE.InstancedMesh(UNIT_BOX, materials.solid, balloons.length * basketTemplate.length);
  balloonBasketMesh.name = 'balloon-baskets';
  balloonBasketMesh.frustumCulled = false;
  balloonBasketMesh.castShadow = false;
  balloonBasketMesh.receiveShadow = false;
  balloonBasketMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  {
    let idx = 0;
    for (let bi = 0; bi < balloons.length; bi++) {
      for (const e of basketTemplate) {
        balloonBasketMesh.setMatrixAt(idx, e.m);
        balloonBasketMesh.setColorAt(idx, e.color);
        idx++;
      }
    }
    balloonBasketMesh.instanceMatrix.needsUpdate = true;
    balloonBasketMesh.instanceColor.needsUpdate = true;
  }
  group.add(balloonBasketMesh);

  const balloonBurnerMesh = new THREE.InstancedMesh(UNIT_BOX, materials.glowBurner, balloons.length);
  balloonBurnerMesh.name = 'balloon-burners';
  balloonBurnerMesh.frustumCulled = false;
  balloonBurnerMesh.castShadow = false;
  balloonBurnerMesh.receiveShadow = false;
  balloonBurnerMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for (let bi = 0; bi < balloons.length; bi++) {
    balloonBurnerMesh.setMatrixAt(bi, BALLOON_BURNER_LOCAL);
    balloonBurnerMesh.setColorAt(bi, col(PALETTE.windowWarm));
  }
  balloonBurnerMesh.instanceMatrix.needsUpdate = true;
  balloonBurnerMesh.instanceColor.needsUpdate = true;
  group.add(balloonBurnerMesh);

  // -------------------------------------------------------------------------
  // Bird flocks
  // -------------------------------------------------------------------------
  const birds = [];
  for (let fi = 0; fi < FLOCK_DEFS.length; fi++) {
    const f = FLOCK_DEFS[fi];
    for (let i = 0; i < f.count; i++) {
      birds.push({
        flock: fi,
        index: birds.length,
        along: (rng() * 2 - 1) * 2.3,
        across: (rng() * 2 - 1) * 2.4,
        up: (rng() * 2 - 1) * 0.28,
        phase: rng() * TAU,
        flapFreq: 8.2 + rng() * 3.4,
        glideFreq: 0.34 + rng() * 0.24,
        glidePhase: rng() * TAU,
        bobFreq: 1.2 + rng() * 0.8,
        bobPhase: rng() * TAU,
        bias: (rng() * 2 - 1) * 0.02,
        size: 0.8 + rng() * 0.22,
        yawWiggleAmp: 0.08 + rng() * 0.08,
        yawWigglePhase: rng() * TAU,
        bodyColor: blend(f.bodyHex, f.bodyAltHex, rng()),
        wingColor: blend(f.wingHex, f.wingAltHex, rng()),
      });
    }
  }

  const birdMesh = new THREE.InstancedMesh(UNIT_BOX, materials.solid, birds.length * 5);
  birdMesh.name = 'bird-flocks';
  birdMesh.frustumCulled = false;
  birdMesh.castShadow = false;
  birdMesh.receiveShadow = false;
  birdMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for (const b of birds) {
    const base = b.index * 5;
    birdMesh.setColorAt(base, b.bodyColor);
    birdMesh.setColorAt(base + 1, b.bodyColor.clone().multiplyScalar(1.05));
    birdMesh.setColorAt(base + 2, b.bodyColor.clone().multiplyScalar(0.86));
    birdMesh.setColorAt(base + 3, b.wingColor);
    birdMesh.setColorAt(base + 4, b.wingColor.clone().multiplyScalar(0.94));
  }
  birdMesh.instanceColor.needsUpdate = true;
  group.add(birdMesh);

  // -------------------------------------------------------------------------
  // Sky rays
  // -------------------------------------------------------------------------
  const rays = [];
  let raySolidTotal = 0;
  let rayGlowTotal = 0;
  const raySolidColors = [];
  const rayGlowColors = [];
  for (let ri = 0; ri < RAY_DEFS.length; ri++) {
    const spec = RAY_DEFS[ri];
    const { chunks, innerLen } = buildRayChunks(spec, ri * 2.3 + 0.7);
    for (const key of RAY_CHUNK_KEYS) {
      for (const e of chunks[key]) {
        if (e.glow) {
          e.glowIndex = rayGlowTotal++;
          rayGlowColors.push(e.color);
        } else {
          e.solidIndex = raySolidTotal++;
          raySolidColors.push(e.color);
        }
      }
    }
    rays.push({ spec, index: ri, chunks, innerLen, matrix: new THREE.Matrix4() });
  }

  const raySolidMesh = new THREE.InstancedMesh(UNIT_BOX, materials.solid, raySolidTotal);
  raySolidMesh.name = 'sky-ray-solids';
  raySolidMesh.frustumCulled = false;
  raySolidMesh.castShadow = false;
  raySolidMesh.receiveShadow = false;
  raySolidMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for (let i = 0; i < raySolidColors.length; i++) raySolidMesh.setColorAt(i, raySolidColors[i]);
  raySolidMesh.instanceColor.needsUpdate = true;
  group.add(raySolidMesh);

  const rayGlowMesh = new THREE.InstancedMesh(UNIT_BOX, materials.glowRay, rayGlowTotal);
  rayGlowMesh.name = 'sky-ray-glows';
  rayGlowMesh.frustumCulled = false;
  rayGlowMesh.castShadow = false;
  rayGlowMesh.receiveShadow = false;
  rayGlowMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for (let i = 0; i < rayGlowColors.length; i++) rayGlowMesh.setColorAt(i, rayGlowColors[i]);
  rayGlowMesh.instanceColor.needsUpdate = true;
  group.add(rayGlowMesh);

  // -------------------------------------------------------------------------
  // Sky lanterns
  // -------------------------------------------------------------------------
  const lanternRng = mulberry32(0x1a27e5);
  const lanterns = buildLanternSpecs(lanternRng, colliders);

  const paperPerLantern = LANTERN_PAPER_PARTS.length;
  const lanternPaperMesh = new THREE.InstancedMesh(UNIT_BOX, materials.glowLantern, lanterns.length * paperPerLantern);
  lanternPaperMesh.name = 'sky-lanterns-paper';
  lanternPaperMesh.frustumCulled = false;
  lanternPaperMesh.castShadow = false;
  lanternPaperMesh.receiveShadow = false;
  lanternPaperMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for (let i = 0; i < lanterns.length; i++) {
    for (let k = 0; k < paperPerLantern; k++) lanternPaperMesh.setColorAt(i * paperPerLantern + k, lanterns[i].paper);
  }
  lanternPaperMesh.instanceColor.needsUpdate = true;
  group.add(lanternPaperMesh);

  const trimPerLantern = LANTERN_TRIM_MATS.length;
  const lanternTrimMesh = new THREE.InstancedMesh(UNIT_BOX, materials.solid, lanterns.length * trimPerLantern);
  lanternTrimMesh.name = 'sky-lanterns-trim';
  lanternTrimMesh.frustumCulled = false;
  lanternTrimMesh.castShadow = false;
  lanternTrimMesh.receiveShadow = false;
  lanternTrimMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for (let i = 0; i < lanterns.length; i++) {
    for (let k = 0; k < trimPerLantern; k++) {
      lanternTrimMesh.setColorAt(i * trimPerLantern + k, col(LANTERN_TRIM_COLORS[k]));
    }
  }
  lanternTrimMesh.instanceColor.needsUpdate = true;
  group.add(lanternTrimMesh);

  // -------------------------------------------------------------------------
  // Per-frame updates (pure functions of elapsed time).
  // -------------------------------------------------------------------------
  function updateAirships(t, lightsOn, nightFactor, twilightFactor, dayFactor) {
    for (const s of ships) {
      const d = s.spec;
      const th = d.angle0 + d.dir * d.angSpeed * t;
      const x = d.rx * Math.cos(th);
      const z = d.rz * Math.sin(th);
      const y = d.baseY + d.bobAmp * Math.sin(d.bobFreq * t + d.bobPhase);
      const vx = -d.rx * Math.sin(th) * d.dir;
      const vz = d.rz * Math.cos(th) * d.dir;
      const yaw = Math.atan2(-vz, vx);
      const roll = d.dir * d.bankAmp + 0.012 * Math.sin(t * 0.37 + d.bobPhase);
      const dy = d.bobAmp * d.bobFreq * Math.cos(d.bobFreq * t + d.bobPhase);
      const pitch = clamp(dy * 0.045, -0.05, 0.05) + 0.01 * Math.sin(t * 0.29 + d.angle0);
      poseMatrix(s.matrix, x, y, z, roll, yaw, pitch);
      s.group.position.set(x, y, z);
      s.group.quaternion.copy(_q1);
      s.group.updateMatrix();

      for (let i = 0; i < s.navLights.length; i++) {
        const nl = s.navLights[i];
        let pulse;
        if (nl.kind === 'beacon') {
          const w = 0.5 + 0.5 * Math.sin(t * 2.1 + s.index * 1.7);
          pulse = 0.22 + 1.8 * Math.pow(w, 8);
        } else if (nl.kind === 'tail') {
          const w = 0.5 + 0.5 * Math.sin(t * 2.4 + s.index * 2.3 + 1.1);
          pulse = 0.3 + 1.7 * Math.pow(w, 12);
        } else if (nl.kind === 'port' || nl.kind === 'starboard') {
          pulse = 0.62 + 0.38 * Math.sin(t * 1.6 + s.index * 0.9 + (nl.kind === 'port' ? 0 : 0.4));
        } else {
          pulse = 0.7 + 0.5 * nightFactor;
        }
        const bright = (0.55 + 0.85 * lightsOn) * pulse;
        _c1.copy(nl.base).multiplyScalar(bright);
        s.navMesh.setColorAt(i, _c1);
      }
      s.navMesh.instanceColor.needsUpdate = true;
    }

    // Propellers are one global instanced mesh in group-local (world) space.
    for (const pe of propEntries) {
      const shipM = ships[pe.ship].matrix;
      _m1.makeTranslation(pe.x, pe.y, pe.z);
      _m2.multiplyMatrices(shipM, _m1);
      const ang = pe.phase + t * pe.spin;
      const step = TAU / pe.blades;
      for (let k = 0; k < pe.blades; k++) {
        _m3.makeRotationX(ang + k * step);
        _m4.makeScale(0.16, pe.radius * 0.92, 0.3);
        _m4.setPosition(0, pe.radius * 0.52, 0);
        _m5.multiplyMatrices(_m3, _m4);
        _m6.multiplyMatrices(_m2, _m5);
        propMesh.setMatrixAt(pe.start + k, _m6);
      }
    }
    propMesh.instanceMatrix.needsUpdate = true;

    // Window and searchlight brightness.
    const w = 0.38 + 1.3 * lightsOn;
    materials.glowWindow.color.setRGB(w, w, w);
    const beam = clamp(nightFactor * 0.95 + twilightFactor * 0.32 - dayFactor * 0.4, 0, 1);
    materials.searchlight.uniforms.uOpacity.value = 0.45 * beam;
    for (const s of ships) s.coneMesh.visible = beam > 0.02;
  }

  function updateBalloons(t, lightsOn) {
    const flickerBase = 0.42 + 1.42 * lightsOn;
    for (const b of balloons) {
      const d = b.def;
      const th = d.theta0 + d.angSpeed * t;
      const r = d.radius + d.driftAmp * Math.sin(d.driftFreq * t + d.driftPhase);
      const x = Math.cos(th) * r;
      const z = Math.sin(th) * r;
      const y = d.yBase + d.bobAmp * Math.sin(d.bobFreq * t + d.bobPhase);
      const yaw = d.yaw0 + d.spin * t + d.yawSwayAmp * Math.sin(t * 0.21 + d.yawSwayPhase);
      const tiltX = 0.055 * Math.sin(t * d.swayFreq + d.swayPhase);
      const tiltZ = 0.045 * Math.sin(t * d.swayFreq * 0.77 + d.swayPhase + 1.3);
      poseMatrix(b.matrix, x, y, z, tiltX, yaw, tiltZ);

      for (let k = 0; k < b.envEntries.length; k++) {
        _m1.multiplyMatrices(b.matrix, b.envEntries[k].m);
        balloonEnvMesh.setMatrixAt(b.envStart + k, _m1);
      }
      const basketStart = b.index * basketTemplate.length;
      for (let k = 0; k < basketTemplate.length; k++) {
        _m1.multiplyMatrices(b.matrix, basketTemplate[k].m);
        balloonBasketMesh.setMatrixAt(basketStart + k, _m1);
      }
      _m1.multiplyMatrices(b.matrix, BALLOON_BURNER_LOCAL);
      balloonBurnerMesh.setMatrixAt(b.index, _m1);
      const flick = 0.84 + 0.12 * Math.sin(t * 5.1 + d.swayPhase * 2.0) + 0.06 * Math.sin(t * 11.3 + d.bobPhase);
      _c1.setHex(PALETTE.windowWarm).multiplyScalar(flickerBase * flick);
      balloonBurnerMesh.setColorAt(b.index, _c1);
    }
    balloonEnvMesh.instanceMatrix.needsUpdate = true;
    balloonBasketMesh.instanceMatrix.needsUpdate = true;
    balloonBurnerMesh.instanceMatrix.needsUpdate = true;
    balloonBurnerMesh.instanceColor.needsUpdate = true;
  }

  function updateBirds(t) {
    for (const b of birds) {
      const f = FLOCK_DEFS[b.flock];
      const theta = f.theta0 + f.dir * f.angSpeed * t + 0.035 * Math.sin(t * 0.23 + f.theta0);
      const cx = f.rx * Math.cos(theta);
      const cz = f.rz * Math.sin(theta);
      const cy = f.yBase + f.bobAmp * Math.sin(t * f.bobFreq + f.bobPhase);
      const vx = -f.rx * Math.sin(theta) * f.dir;
      const vz = f.rz * Math.cos(theta) * f.dir;
      const inv = 1 / Math.hypot(vx, vz);
      const tx = vx * inv, tz = vz * inv;
      const px = -tz, pz = tx;
      const breath = 1 + 0.08 * Math.sin(t * 0.6 + b.flock * 1.7 + b.phase * 0.4);
      const along = b.along + 0.25 * Math.sin(t * 0.5 + b.phase);
      const across = b.across * breath;
      const x = cx + tx * along + px * across;
      const z = cz + tz * along + pz * across;
      const y = cy + b.up + 0.1 * Math.sin(t * b.bobFreq + b.bobPhase);
      const yaw = Math.atan2(-tz, tx) + b.yawWiggleAmp * Math.sin(t * 1.1 + b.yawWigglePhase);
      const roll = f.dir * 0.1 + 0.03 * Math.sin(t * 1.5 + b.phase);
      const pitch = 0.045 * Math.sin(t * 0.85 + b.phase * 1.3);
      poseMatrix(_m7, x, y, z, roll, yaw, pitch, b.size, b.size, b.size);

      const base = b.index * 5;
      for (let p = 0; p < 3; p++) {
        _m1.multiplyMatrices(_m7, BIRD_BODY_PARTS[p]);
        birdMesh.setMatrixAt(base + p, _m1);
      }

      const glide = 0.5 + 0.5 * Math.sin(t * b.glideFreq + b.glidePhase);
      const amp = 0.24 + 0.12 * glide;
      const flap = b.bias - 0.02 + amp * Math.sin(t * b.flapFreq + b.phase);
      for (let s = 0; s < 2; s++) {
        const side = s === 0 ? 1 : -1;
        _m1.makeTranslation(0.05, 0.02, side * 0.15);
        _m2.makeRotationX(side * flap);
        _m3.makeTranslation(0, 0, side * 0.46);
        _m4.makeRotationY(-side * 0.34);
        _m5.makeScale(0.46, 0.08, 0.95);
        _m1.multiply(_m2);
        _m1.multiply(_m3);
        _m1.multiply(_m4);
        _m1.multiply(_m5);
        _m6.multiplyMatrices(_m7, _m1);
        birdMesh.setMatrixAt(base + 3 + s, _m6);
      }
    }
    birdMesh.instanceMatrix.needsUpdate = true;
  }

  function updateRays(t, lightsOn) {
    const segM = _raySeg;
    for (const ray of rays) {
      const d = ray.spec;
      const th = d.theta0 + d.dir * d.angSpeed * t;
      const x = d.rx * Math.cos(th);
      const z = d.rz * Math.sin(th);
      const y = d.yBase + d.bobAmp * Math.sin(d.bobFreq * t + d.bobPhase);
      const vx = -d.rx * Math.sin(th) * d.dir;
      const vz = d.rz * Math.cos(th) * d.dir;
      const yaw = Math.atan2(-vz, vx);
      const roll = d.dir * 0.06 + 0.02 * Math.sin(t * 0.31 + d.bobPhase);
      const dy = d.bobAmp * d.bobFreq * Math.cos(d.bobFreq * t + d.bobPhase);
      const pitch = 0.03 * Math.sin(t * 0.37 + d.theta0) + clamp(dy * 0.06, -0.03, 0.03);
      poseMatrix(ray.matrix, x, y, z, roll, yaw, pitch);

      const aInner = -0.03 + 0.15 * Math.sin(d.wingOmega * t + d.wingPhase);
      const aOuter = 0.17 * Math.sin(d.wingOmega * t + d.wingPhase - 0.9);

      segM.body = ray.matrix;

      // Right (+Z) wing chain: shoulder -> inner pivot -> outer pivot.
      _m1.makeTranslation(0.2, 0.05, 0.85);
      _m2.multiplyMatrices(ray.matrix, _m1);
      _m3.makeRotationX(aInner);
      _m6.multiplyMatrices(_m2, _m3); // innerR
      _m4.makeTranslation(0, 0, ray.innerLen);
      _m7.multiplyMatrices(_m6, _m4);
      _m8.makeRotationX(aOuter);
      _m5.multiplyMatrices(_m7, _m8); // outerR
      segM.innerR = _m6;
      segM.outerR = _m5;

      // Left (-Z) wing chain (mirrored angles).
      _m1.makeTranslation(0.2, 0.05, -0.85);
      _m2.multiplyMatrices(ray.matrix, _m1);
      _m3.makeRotationX(-aInner);
      _m8.multiplyMatrices(_m2, _m3); // innerL
      _m1.makeTranslation(0, 0, -ray.innerLen);
      _m7.multiplyMatrices(_m8, _m1);
      _m3.makeRotationX(-aOuter);
      _m4.multiplyMatrices(_m7, _m3); // outerL
      segM.innerL = _m8;
      segM.outerL = _m4;

      for (const key of RAY_CHUNK_KEYS) {
        const seg = segM[key];
        const entries = ray.chunks[key];
        for (let i = 0; i < entries.length; i++) {
          const e = entries[i];
          _m1.multiplyMatrices(seg, e.m);
          if (e.glow) rayGlowMesh.setMatrixAt(e.glowIndex, _m1);
          else raySolidMesh.setMatrixAt(e.solidIndex, _m1);
        }
      }
    }
    raySolidMesh.instanceMatrix.needsUpdate = true;
    rayGlowMesh.instanceMatrix.needsUpdate = true;
    const gi = 0.78 + 0.82 * lightsOn + 0.08 * Math.sin(t * 1.7);
    materials.glowRay.color.setRGB(gi, gi, gi);
  }

  function updateLanterns(t, lightsOn) {
    // Gentle HDR paper warmth: peaks just over the bloom threshold at night so
    // each lantern glows softly instead of blowing out into a large blob.
    const glow = 0.22 + 0.88 * lightsOn;
    for (let i = 0; i < lanterns.length; i++) {
      const l = lanterns[i];
      let s = (l.phase + t / l.period) % 1;
      if (s < 0) s += 1;
      const envl = Math.sin(Math.PI * s);
      const sw1 = Math.sin(t * l.swayFreq + l.swayPhase);
      const sw2 = Math.cos(t * l.swayFreq * 0.63 + l.swayPhase * 0.7);
      const x = l.x0 + l.wx * s + l.swayAmp * envl * sw1;
      const z = l.z0 + l.wz * s + l.swayAmp * envl * l.swayZAmp * sw2;
      const y = l.startY + (l.topY - l.startY) * s + 0.22 * envl * Math.sin(t * l.swayFreq * 1.4 + l.flickerPhase);
      const fade = smoothstep(0, l.fadeIn, s) * smoothstep(0, l.fadeOut, 1 - s);
      const sc = l.size * fade;
      const tiltX = 0.11 * envl * Math.sin(t * l.swayFreq * 1.1 + l.swayPhase);
      const tiltZ = 0.09 * envl * Math.cos(t * l.swayFreq * 0.9 + l.swayPhase * 1.4);
      const yaw = l.yaw0 + l.spin * t;
      poseMatrix(_m7, x, y, z, tiltX, yaw, tiltZ, sc, sc, sc);
      const paperBase = i * paperPerLantern;
      for (let k = 0; k < paperPerLantern; k++) {
        _m1.multiplyMatrices(_m7, LANTERN_PAPER_PARTS[k]);
        lanternPaperMesh.setMatrixAt(paperBase + k, _m1);
      }
      for (let k = 0; k < trimPerLantern; k++) {
        _m1.multiplyMatrices(_m7, LANTERN_TRIM_MATS[k]);
        lanternTrimMesh.setMatrixAt(i * trimPerLantern + k, _m1);
      }
      const fl = 0.88 + 0.12 * Math.sin(t * l.flickerFreq + l.flickerPhase);
      const bright = glow * fl;
      _c1.copy(l.paper).multiplyScalar(bright);
      for (let k = 0; k < paperPerLantern; k++) lanternPaperMesh.setColorAt(paperBase + k, _c1);
    }
    lanternPaperMesh.instanceMatrix.needsUpdate = true;
    lanternPaperMesh.instanceColor.needsUpdate = true;
    lanternTrimMesh.instanceMatrix.needsUpdate = true;
  }

  function update(dt, elapsed, env) {
    const t = Number.isFinite(elapsed) ? elapsed : 0;
    const e = env && typeof env === 'object' ? env : DEFAULT_ENV;
    const lightsOn = Number.isFinite(e.lightsOn) ? clamp(e.lightsOn, 0, 1) : 0.8;
    const nightFactor = Number.isFinite(e.nightFactor) ? clamp(e.nightFactor, 0, 1) : 0;
    const twilightFactor = Number.isFinite(e.twilightFactor) ? clamp(e.twilightFactor, 0, 1) : 1;
    const dayFactor = Number.isFinite(e.dayFactor) ? clamp(e.dayFactor, 0, 1) : 0.3;

    updateAirships(t, lightsOn, nightFactor, twilightFactor, dayFactor);
    updateBalloons(t, lightsOn);
    updateBirds(t);
    updateRays(t, lightsOn);
    updateLanterns(t, lightsOn);
  }

  // Initialise every instance matrix/colour so the first render is valid.
  update(0, 0, DEFAULT_ENV);

  const stats = {
    airships: ships.length,
    balloons: balloons.length,
    birds: birds.length,
    rays: rays.length,
    lanterns: lanterns.length,
  };

  return { group, update, stats };
}

export default { createAirTraffic };
