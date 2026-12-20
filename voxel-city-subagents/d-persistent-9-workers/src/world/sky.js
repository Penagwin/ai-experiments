// Aurelia — sky, time-of-day lighting, clouds and post-processing.
// Owns: animated HDR sky dome, sun/moon directional rig, hemisphere + fill lights,
// scene fog, the voxel cloud sea + drifting cloud banks + high wisps, and the
// EffectComposer chain (RenderPass -> UnrealBloom -> OutputPass -> grade/vignette -> FXAA).
//
// Safety invariants enforced by construction (also reported in getStats().clouds):
//   - Cloud-sea plane sits at y = -37.5; every sea puff top is <= -23.5 (contract: < -21).
//   - Sea puffs live in an annulus and orbit rigidly about the Y axis, so their minimum
//     radial extent stays > 182, clear of every island (max island radial extent ~155.4).
//   - Mid-level cloud banks live at r >= 214 with tops <= 36 (clear of the airship lane
//     band y 43..66 and clear of the r < 175 air corridor).
//   - High wisps live with bottoms > 74 and extent > 254 (above the lane band, outside r 180).

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FXAAPass } from 'three/addons/postprocessing/FXAAPass.js';
import { mulberry32, clamp, smoothstep, lerp } from '../shared/utils.js';

export const TIME_PRESETS = Object.freeze({
  golden: 17.35,
  dusk: 19.1,
  night: 22.5,
  dawn: 5.8,
  day: 12.0,
});

const PRESET_NAMES = ['golden', 'dusk', 'night', 'dawn', 'day'];
const AUTO_ADVANCE_HPS = 0.08; // 24 h in 300 s
const HOURS_PER_DAY = 24;
const SUN_ELEV_MAX = 0.95; // ~54 deg at noon, ~9 deg at golden hour
const MOON_ELEV_MAX = 0.27; // low, cinematic moonrise (~14 deg at 22:30)
// Azimuth offsets place the golden sunset and the night moon in the north-west sky,
// which is the sky the hero cameras (arriving from the south-east) look into.
const SUN_AZIMUTH_OFFSET = 1.02;
const MOON_AZIMUTH_OFFSET = -0.14;

const CLOUD_SEA_PLANE_Y = -37.5;
const PUFF_TOP_LIMIT = -22.5;
const SEA_PUFF_MIN_RADIUS = 192; // cluster centres
const SEA_PUFF_MAX_RADIUS = 480;
const MID_CLOUD_MIN_RADIUS = 215;
const MID_CLOUD_MAX_RADIUS = 400;
const WISP_MIN_RADIUS = 250; // cluster centres; instances keep min radius >= ~200

const SHADOW_EXTENT = 172;
const SHADOW_MAP_SIZES = { high: 2048, medium: 1024, low: 512 };
const DPR_CAPS = { high: 2.0, medium: 1.25, low: 1.0 };

// Bloom is tuned per time-of-day (see bloomStrength/bloomThreshold tracks) so the
// bright golden/day skies keep contrast while dusk/night lights glow. Threshold is
// raised above the non-emissive sky/cloud/sun luminance on bright presets, so only
// emissive windows, neon, beacons and the sun peak feed the bloom buffer.
const BLOOM_PARAMS = {
  high: { radius: 0.3, strengthScale: 1.0, thresholdBoost: 0.0 },
  medium: { radius: 0.28, strengthScale: 0.94, thresholdBoost: 0.02 },
  low: { radius: 0.24, strengthScale: 0.86, thresholdBoost: 0.06 },
};

// ---------------------------------------------------------------------------
// Time-of-day curves. Keys are [hour, value] sorted; every track spans 0..24
// with matching endpoints so sampling wraps smoothly. Interpolation is
// smoothstep (C1 continuous) -> no pops when scrubbing or cycling time.
// ---------------------------------------------------------------------------
const SCALAR_TRACK_DEFS = {
  day: [[0, 0], [4.8, 0], [5.8, 0], [6.5, 0.12], [7.6, 0.42], [10, 0.85], [12, 1], [15, 0.95], [16.5, 0.68], [17.35, 0.30], [18.15, 0.08], [19.1, 0], [24, 0]],
  twilight: [[0, 0], [4.8, 0.05], [5.8, 0.95], [6.5, 0.90], [7.6, 0.45], [10, 0.06], [12, 0], [15, 0.05], [16.5, 0.55], [17.35, 1.0], [18.15, 0.95], [19.1, 0.55], [20.2, 0.18], [21.5, 0], [24, 0]],
  night: [[0, 1], [4.8, 0.92], [5.8, 0.10], [6.5, 0.03], [7.6, 0], [12, 0], [16.5, 0], [17.35, 0], [18.15, 0.05], [19.1, 0.48], [20.2, 0.85], [21.5, 1], [24, 1]],
  lightsOn: [[0, 1], [4.8, 1], [5.8, 0.55], [6.5, 0.42], [7.6, 0.16], [9, 0.07], [11, 0.05], [13, 0.05], [15.5, 0.08], [16.5, 0.38], [17.35, 0.80], [18.2, 0.95], [19.1, 1], [24, 1]],
  exposure: [[0, 1.16], [5.8, 1.0], [6.5, 0.98], [8, 0.93], [12, 0.90], [15, 0.90], [16.5, 0.95], [17.35, 0.95], [18.15, 1.0], [19.1, 1.06], [20.2, 1.12], [21.5, 1.16], [24, 1.16]],
  fogDensity: [[0, 0.001], [4.8, 0.001], [5.8, 0.00095], [7, 0.00062], [12, 0.00052], [15, 0.00056], [17.35, 0.00074], [19.1, 0.0011], [21.5, 0.001], [24, 0.001]],
  hemiIntensity: [[0, 0.58], [4.8, 0.58], [5.8, 0.62], [6.5, 0.66], [9, 0.70], [12, 0.68], [15, 0.70], [16.5, 0.72], [17.35, 0.68], [18.15, 0.64], [19.1, 0.62], [20.2, 0.6], [21.5, 0.58], [24, 0.58]],
  fillIntensity: [[0, 0.50], [5.8, 0.38], [12, 0.32], [17.35, 0.36], [19.1, 0.46], [22.5, 0.50], [24, 0.50]],
  saturation: [[0, 1.08], [5.8, 1.04], [12, 1.13], [17.35, 1.18], [19.1, 1.16], [21.5, 1.08], [24, 1.08]],
  bloomStrength: [[0, 0.50], [5.8, 0.40], [6.5, 0.40], [9, 0.40], [12, 0.40], [15, 0.40], [16.5, 0.40], [17.35, 0.42], [18.15, 0.43], [19.1, 0.46], [20.2, 0.48], [21.5, 0.50], [24, 0.50]],
  bloomThreshold: [[0, 0.86], [4.8, 0.88], [5.8, 1.0], [6.5, 1.02], [8, 1.06], [12, 1.08], [15, 1.06], [16.5, 1.0], [17.35, 0.98], [18.15, 0.96], [19.1, 0.92], [20.2, 0.88], [21.5, 0.86], [24, 0.86]],
  vignette: [[0, 0.34], [5.8, 0.27], [12, 0.22], [17.35, 0.29], [19.1, 0.35], [21.5, 0.34], [24, 0.34]],
  wispOpacity: [[0, 0.13], [5.8, 0.26], [7, 0.19], [12, 0.16], [16.5, 0.22], [17.35, 0.24], [19.1, 0.24], [21.5, 0.13], [24, 0.13]],
};

const COLOR_TRACK_DEFS = {
  zenith: [[0, 0x040817], [4.8, 0x07102c], [5.8, 0x3a4a8c], [6.5, 0x465b9e], [7.6, 0x2a70c8], [10, 0x1766ce], [12, 0x1462cb], [15, 0x1766ce], [16.5, 0x2a4a92], [17.35, 0x1c2b64], [18.15, 0x1a2460], [19.1, 0x141a46], [20.2, 0x0b1030], [21.5, 0x050916], [24, 0x040817]],
  horizon: [[0, 0x14264d], [4.8, 0x152a55], [5.8, 0xf4a9bc], [6.5, 0xffb889], [7.6, 0xaad4f8], [10, 0x8fc9f9], [12, 0x8fc9f9], [15, 0x94cdf9], [16.5, 0xffc078], [17.35, 0xff9440], [18.15, 0xff7a4e], [19.1, 0xe06a8a], [20.2, 0x4a3268], [21.5, 0x14264d], [24, 0x14264d]],
  skyMid: [[0, 0x0c1738], [4.8, 0x141c44], [5.8, 0x8a4f98], [6.5, 0xc46e86], [7.6, 0x6fa2e0], [10, 0x4a95e0], [12, 0x4a98e4], [15, 0x4e9ce4], [16.5, 0xb0666c], [17.35, 0xd45466], [18.15, 0x9c3f78], [19.1, 0x4a2b78], [20.2, 0x1e2354], [21.5, 0x0c1738], [24, 0x0c1738]],
  skyAnti: [[0, 0x14264d], [4.8, 0x152a55], [5.8, 0xf0a8bc], [6.5, 0xf4b89e], [7.6, 0xaad4f8], [10, 0x8fc9f9], [12, 0x8fc9f9], [15, 0x94cdf9], [16.5, 0xd68795], [17.35, 0xc4688e], [18.15, 0x9a4c88], [19.1, 0x5e3c8c], [20.2, 0x34255c], [21.5, 0x14264d], [24, 0x14264d]],
  below: [[0, 0x0e1d3d], [4.8, 0x122246], [5.8, 0xcfb3c9], [6.5, 0xf2c1a4], [7.6, 0x9ec8ec], [12, 0xa0cbee], [15, 0xa0cbee], [16.5, 0xffc890], [17.35, 0xffb680], [18.15, 0xe89474], [19.1, 0xb06d92], [20.2, 0x4a3a6d], [21.5, 0x16274a], [24, 0x0e1d3d]],
  sunDisc: [[0, 0x9fb8ff], [4.8, 0x9fb8ff], [5.8, 0xffc2a8], [6.5, 0xffb680], [8, 0xffe3b8], [12, 0xfff4e0], [15, 0xfff0d8], [16.5, 0xffcc8a], [17.35, 0xffc478], [18.15, 0xff8a52], [19.1, 0xff7048], [20.2, 0x9fb8ff], [24, 0x9fb8ff]],
  sunLight: [[0, 0xffd2b0], [5.8, 0xffb890], [6.5, 0xffb070], [8, 0xffe2c0], [12, 0xfff3e0], [15, 0xffefd6], [16.5, 0xffc27a], [17.35, 0xffa257], [18.15, 0xff7e4a], [19.1, 0xff7a55], [24, 0xffd2b0]],
  fill: [[0, 0x6f86cc], [4.8, 0x7188cc], [5.8, 0xf0c0d8], [6.5, 0xffcfc0], [9, 0xcfe4ff], [12, 0xbfe0ff], [15, 0xcfe4ff], [16.5, 0xffbf9a], [17.35, 0xffb48a], [18.15, 0xc880ac], [19.1, 0x9480e6], [20.2, 0x7274b8], [21.5, 0x6f86cc], [24, 0x6f86cc]],
  hemiSky: [[0, 0x3b4f88], [4.8, 0x3e528c], [5.8, 0xc9a8cf], [6.5, 0xe8b8b0], [8, 0xc4dcff], [12, 0xcfe6ff], [15, 0xcfe6ff], [16.5, 0xffc8a0], [17.35, 0xffbc90], [18.15, 0xe08e92], [19.1, 0x8f72b6], [20.2, 0x4a4880], [21.5, 0x3b4f88], [24, 0x3b4f88]],
  hemiGround: [[0, 0x232c4c], [4.8, 0x252e50], [5.8, 0x8a7088], [6.5, 0x9a7a74], [8, 0x6f88b0], [12, 0x6f88b0], [15, 0x6f88b0], [16.5, 0xa06a4a], [17.35, 0x9a6a4e], [18.15, 0x6a4a66], [19.1, 0x4a3a66], [20.2, 0x30304f], [21.5, 0x232c4c], [24, 0x232c4c]],
  ambient: [[0, 0x22325a], [4.8, 0x263662], [5.8, 0xc9a8cf], [6.5, 0xe8b8b0], [8, 0xc4dcff], [12, 0xcfe6ff], [15, 0xcfe6ff], [16.5, 0xffc8a0], [17.35, 0xffbc90], [18.15, 0xe08e92], [19.1, 0x8a6cb0], [20.2, 0x3a3768], [21.5, 0x22325a], [24, 0x22325a]],
  fog: [[0, 0x0e1730], [4.8, 0x101c38], [5.8, 0xdcb8c8], [6.5, 0xf2c2a8], [7.6, 0xaed7f6], [10, 0xa6d2f5], [12, 0xa8d4f6], [15, 0xabd6f6], [16.5, 0xffcc9e], [17.35, 0xffb078], [18.15, 0xe88a7c], [19.1, 0x8f5f9c], [20.2, 0x44386c], [21.5, 0x142242], [24, 0x0e1730]],
  sunGlow: [[0, 0x101a33], [4.8, 0x2a2a55], [5.8, 0xff9fb8], [6.5, 0xffa070], [7.6, 0xffd8b0], [9, 0xd8ecff], [12, 0xd0e8ff], [15, 0xd8ecff], [16.5, 0xffa060], [17.35, 0xff7a36], [18.15, 0xff5f4e], [19.1, 0xff5f92], [20.2, 0x7a3a78], [21.5, 0x1a1a3a], [24, 0x101a33]],
  twilightCol: [[0, 0x121d3a], [4.8, 0x2a2a5a], [5.8, 0xf4a6c0], [6.5, 0xffa582], [7.6, 0xffd2c2], [9, 0xcfe6ff], [12, 0xcfe6ff], [15, 0xd6e6ff], [16.5, 0xffa870], [17.35, 0xff8a58], [18.15, 0xf06a8c], [19.1, 0xb65fa6], [20.2, 0x5d3a80], [21.5, 0x162242], [24, 0x121d3a]],
  belt: [[0, 0x0a1430], [4.8, 0x1a1c44], [5.8, 0xffc8d8], [6.5, 0xffc0a8], [7.6, 0xffe4e8], [9, 0xd8ecff], [12, 0xd8ecff], [15, 0xdcecff], [16.5, 0xf29a96], [17.35, 0xf28a98], [18.15, 0xf08a9a], [19.1, 0xd07fb8], [20.2, 0x6a4a90], [21.5, 0x0a1430], [24, 0x0a1430]],
  cloudLit: [[0, 0x33437a], [4.8, 0x37477c], [5.8, 0xf4b0c6], [6.5, 0xffc09a], [7.6, 0xe4eefb], [12, 0xe6effb], [15, 0xe8f1fc], [16.5, 0xffcc96], [17.35, 0xffb678], [18.15, 0xff8a66], [19.1, 0xc77fae], [20.2, 0x6a5a92], [21.5, 0x364679], [24, 0x33437a]],
  cloudShade: [[0, 0x0e1734], [4.8, 0x101b38], [5.8, 0x7d5c90], [6.5, 0xa06a8a], [7.6, 0x6b93cc], [12, 0x6d95cf], [15, 0x6f97d0], [16.5, 0x8f6490], [17.35, 0x7c4f80], [18.15, 0x5d3c74], [19.1, 0x4a3070], [20.2, 0x232a52], [21.5, 0x111b3c], [24, 0x0e1734]],
  // Grading applied after OutputPass: values are linear multipliers / offsets.
  gradeTint: [[0, [0.96, 0.98, 1.05]], [5.8, [1.03, 0.99, 1.01]], [6.5, [1.03, 0.99, 0.98]], [12, [1, 1, 1]], [15, [1, 1, 1]], [17.35, [1.04, 1.0, 0.94]], [19.1, [1.02, 0.96, 1.04]], [20.2, [0.98, 0.97, 1.06]], [21.5, [0.96, 0.98, 1.05]], [24, [0.96, 0.98, 1.05]]],
  gradeLift: [[0, [0.0, 0.004, 0.012]], [5.8, [0.010, 0.004, 0.008]], [6.5, [0.009, 0.003, 0.006]], [12, [0, 0, 0]], [15, [0, 0, 0]], [17.35, [0.006, 0.002, 0.0]], [19.1, [0.008, 0.002, 0.012]], [20.2, [0.002, 0.003, 0.010]], [21.5, [0.0, 0.004, 0.014]], [24, [0.0, 0.004, 0.012]]],
};

const TRACKS = {
  scalar: {},
  color: {},
};

for (const name of Object.keys(SCALAR_TRACK_DEFS)) {
  TRACKS.scalar[name] = SCALAR_TRACK_DEFS[name].map(([h, v]) => ({ h, v }));
}
for (const name of Object.keys(COLOR_TRACK_DEFS)) {
  TRACKS.color[name] = COLOR_TRACK_DEFS[name].map(([h, c]) => ({
    h,
    color: Array.isArray(c) ? new THREE.Color().setRGB(c[0], c[1], c[2]) : new THREE.Color(c),
  }));
}

function sampleScalar(track, h) {
  if (h <= track[0].h) return track[0].v;
  for (let i = 0; i < track.length - 1; i++) {
    const a = track[i];
    const b = track[i + 1];
    if (h <= b.h) {
      const t = b.h === a.h ? 0 : (h - a.h) / (b.h - a.h);
      const s = t * t * (3 - 2 * t);
      return a.v + (b.v - a.v) * s;
    }
  }
  return track[track.length - 1].v;
}

function sampleColor(track, h, target) {
  if (h <= track[0].h) return target.copy(track[0].color);
  for (let i = 0; i < track.length - 1; i++) {
    const a = track[i];
    const b = track[i + 1];
    if (h <= b.h) {
      const t = b.h === a.h ? 0 : (h - a.h) / (b.h - a.h);
      const s = t * t * (3 - 2 * t);
      return target.copy(a.color).lerp(b.color, s);
    }
  }
  return target.copy(track[track.length - 1].color);
}

function wrapHours(h) {
  return ((h % HOURS_PER_DAY) + HOURS_PER_DAY) % HOURS_PER_DAY;
}

/** Signed shortest delta (target - from) on the 24 h clock. */
function shortestHourDelta(from, target) {
  let d = (target - from) % HOURS_PER_DAY;
  if (d > 12) d -= HOURS_PER_DAY;
  if (d < -12) d += HOURS_PER_DAY;
  return d;
}

function nearestPreset(hours) {
  let bestName = null;
  let bestDist = Infinity;
  for (const name of PRESET_NAMES) {
    const d = Math.abs(shortestHourDelta(hours, TIME_PRESETS[name]));
    if (d < bestDist) {
      bestDist = d;
      bestName = name;
    }
  }
  return { name: bestName, dist: bestDist };
}

// Sun rises in the east (+X) at 06:00, arcs through south (+Z) at noon, sets west
// (-X) at 18:00. The +Z bias keeps the hero-side of the city front-lit at golden hour.
function sunDirectionFor(hours, out) {
  const theta = ((hours - 6) / 12) * Math.PI;
  const elev = Math.sin(theta) * SUN_ELEV_MAX;
  const az = theta + SUN_AZIMUTH_OFFSET;
  const ce = Math.cos(elev);
  return out.set(Math.cos(az) * ce, Math.sin(elev), Math.sin(az) * ce);
}

function moonDirectionFor(hours, out) {
  const theta = ((hours - 6) / 12) * Math.PI;
  const elev = -Math.sin(theta) * MOON_ELEV_MAX;
  const az = theta + MOON_AZIMUTH_OFFSET;
  const ce = Math.cos(elev);
  return out.set(Math.cos(az) * ce, Math.sin(elev), Math.sin(az) * ce);
}

// ---------------------------------------------------------------------------
// Shaders
// ---------------------------------------------------------------------------
const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const SKY_FRAG = /* glsl */ `
varying vec3 vDir;

uniform vec3 uZenithColor;
uniform vec3 uHorizonColor;
uniform vec3 uMidColor;
uniform vec3 uAntiColor;
uniform vec3 uBelowColor;
uniform vec3 uTwilightColor;
uniform vec3 uBeltColor;
uniform vec3 uSunColor;
uniform vec3 uSunGlowColor;
uniform vec3 uMoonColor;
uniform vec3 uSunDir;
uniform vec3 uMoonDir;
uniform vec3 uAuroraDir;
uniform vec3 uShootStart;
uniform vec3 uShootEnd;
uniform float uTime;
uniform float uSunVis;
uniform float uMoonVis;
uniform float uStars;
uniform float uTwilight;
uniform float uAurora;
uniform float uShootStrength;

float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 starLayer(vec3 dir, float scale, float density, float size, float phase) {
  vec3 p = dir * scale + vec3(phase);
  vec3 cell = floor(p);
  vec3 f = fract(p) - 0.5;
  float h = hash13(cell);
  float on = step(1.0 - density, h);
  float d = length(f);
  float core = 1.0 - smoothstep(size * 0.12, size, d);
  float tw = 0.62 + 0.38 * sin(uTime * (1.3 + h * 4.2) + h * 61.0 + phase * 7.0);
  vec3 tint = mix(vec3(0.72, 0.84, 1.0), vec3(1.0, 0.88, 0.74), fract(h * 23.17));
  return tint * (on * core * tw * (0.35 + 0.65 * fract(h * 53.7)));
}

void main() {
  vec3 dir = normalize(vDir);
  float h = dir.y;
  float hUp = max(h, 0.0);

  // Horizon -> mid-sky -> zenith gradient. The mid band keeps the sunset
  // transition coral/rose instead of interpolating orange straight into navy
  // (which passes through muddy tan). Fades to the cloud-sea glow below.
  float tLow = smoothstep(0.0, 0.15, hUp);
  float tHigh = smoothstep(0.10, 0.44, hUp);
  vec3 col = mix(uHorizonColor, uMidColor, tLow);
  col = mix(col, uZenithColor, tHigh);
  float below = 1.0 - smoothstep(-0.20, 0.0, h);
  col = mix(col, uBelowColor, below);

  float dhLen = max(length(dir.xz), 1e-4);
  vec2 dh = dir.xz / dhLen;
  vec2 sh = uSunDir.xz / max(length(uSunDir.xz), 1e-4);
  float az = max(dot(dh, sh), 0.0);

  // Anti-solar side of the twilight sky shifts rose/violet instead of staying flat warm.
  float antiMix = clamp((1.0 - az) * uTwilight, 0.0, 1.0);
  col = mix(col, uAntiColor, antiMix * (0.72 * tLow + 0.34 * (1.0 - tLow)));

  // Stars + faint Milky Way band. Fades in with nightFactor, drowned out near horizon.
  if (uStars > 0.002) {
    float fadeH = smoothstep(0.02, 0.20, h);
    vec3 bandN = normalize(vec3(0.42, 0.58, -0.70));
    float bd = dot(dir, bandN);
    float band = exp(-bd * bd * 10.0);
    float mwNoise = 0.55 + 0.45 * sin(dir.x * 15.0 + dir.z * 9.0 + sin(dir.y * 19.0) * 1.7);
    col += vec3(0.13, 0.16, 0.30) * (band * mwNoise * fadeH * 0.72 * uStars);
    vec3 stars = starLayer(dir, 150.0, 0.060, 0.25, 0.0) * 1.0
               + starLayer(dir, 74.0, 0.028, 0.27, 5.0) * 1.5;
    col += stars * (fadeH * uStars);
  }

  // Sun disc + Mie-like halo (HDR kept moderate so bloom glows without washing the frame).
  float sd = clamp(dot(dir, uSunDir), 0.0, 1.0);
  float disc = smoothstep(0.99978, 0.99992, sd);
  float halo = pow(sd, 12.0) * 0.04 + pow(sd, 90.0) * 0.08 + pow(sd, 700.0) * 0.18 + pow(sd, 3500.0) * 0.4;
  col += uSunColor * (disc * 1.05 + halo) * uSunVis;

  // Sunset / sunrise scattering near the horizon around the sun azimuth.
  float belowVis = smoothstep(-0.22, 0.0, h);
  float glowBand = exp(-hUp * 10.0) * belowVis;
  col += uSunGlowColor * (pow(az, 3.0) * glowBand * 0.58 + pow(sd, 2.0) * 0.13 * belowVis) * uTwilight;
  col += uTwilightColor * (pow(az, 2.0) * glowBand * 0.17 * uTwilight);

  // Anti-solar "belt of Venus" band.
  float bh = (h - 0.10) / 0.10;
  float beltH = exp(-bh * bh);
  float belt = beltH * (0.40 + 0.60 * (1.0 - az * 0.55));
  col = mix(col, uBeltColor, clamp(belt * uTwilight * 0.34, 0.0, 0.44));

  // Horizon haze.
  col += uHorizonColor * 0.05 * exp(-hUp * 22.0);

  // Moon disc (gibbous phase cut) + cool halo.
  float md = clamp(dot(dir, uMoonDir), 0.0, 1.0);
  float mDisc = smoothstep(0.99958, 0.99986, md);
  vec3 shiftDir = normalize(uMoonDir + vec3(0.026, 0.013, 0.0));
  float cut = smoothstep(0.99922, 0.99972, clamp(dot(dir, shiftDir), 0.0, 1.0));
  mDisc *= 1.0 - 0.70 * cut;
  float maria = 0.84 + 0.16 * sin(dir.x * 210.0 + dir.y * 170.0) * sin(dir.z * 190.0 - dir.y * 150.0);
  float mHalo = pow(md, 180.0) * 0.16 + pow(md, 18.0) * 0.045;
  col += uMoonColor * ((mDisc * maria * 1.5) + mHalo) * uMoonVis;

  // Shooting star streak along a short great-circle arc.
  if (uShootStrength > 0.001) {
    vec3 A = normalize(uShootStart);
    vec3 B = normalize(uShootEnd);
    float arc = acos(clamp(dot(A, B), -1.0, 1.0));
    vec3 T = normalize(B - A * dot(A, B) + vec3(1e-5));
    float along = dot(dir, T) / max(arc, 1e-3);
    float s = clamp(along, 0.0, 1.0);
    vec3 P = normalize(A * cos(s * arc) + T * sin(s * arc));
    float d = length(dir - P);
    float tail = (1.0 - smoothstep(0.0, 0.016, d)) * pow(s, 2.6);
    float head = (1.0 - smoothstep(0.0, 0.0085, d)) * smoothstep(0.78, 1.0, s);
    col += vec3(0.82, 0.90, 1.0) * (tail * 1.5 + head * 4.5) * uShootStrength;
  }

  // Aurora curtains around the night-side centre azimuth: folded, wavy ribbons
  // that lean and shimmer with height, with vertical ray striation and a soft
  // lower hem that fades upward.
  if (uAurora > 0.01) {
    float azim = atan(dir.x, dir.z);
    float centre = atan(uAuroraDir.x, uAuroraDir.z);
    float da = atan(sin(azim - centre), cos(azim - centre));
    float azMask = (1.0 - smoothstep(0.62, 1.12, abs(da))) * smoothstep(-0.03, 0.10, h);
    float fold1 = da * 5.0 + sin(da * 2.7 + uTime * 0.055 + h * 2.4) * 1.2
                + sin(da * 6.3 - uTime * 0.04 + h * 3.0) * 0.4 + h * 1.3;
    float band1 = pow(0.5 + 0.5 * cos(fold1), 2.8);
    float fold2 = da * 10.5 + sin(da * 4.1 + 1.7 - uTime * 0.045 + h * 3.6) * 1.6 + h * 0.9;
    float band2 = pow(0.5 + 0.5 * cos(fold2), 6.0) * 0.5;
    float ribbon = band1 + band2;
    float rays = 0.56 + 0.44 * sin(da * 74.0 + sin(da * 21.0 + uTime * 0.09 + h * 5.0) * 2.4 + uTime * 0.26);
    float hem = 0.04 + 0.028 * sin(da * 7.0 + uTime * 0.06) + 0.016 * sin(da * 15.0 - uTime * 0.045);
    float lift = h - hem;
    float curtain = smoothstep(0.0, 0.06, lift) * exp(-max(lift, 0.0) * 3.8)
                  * (1.0 - smoothstep(0.26, 0.48, h));
    float a = ribbon * rays * curtain * azMask;
    vec3 acol = mix(vec3(0.14, 1.0, 0.62), vec3(0.42, 0.52, 1.0), smoothstep(0.09, 0.24, h));
    acol = mix(acol, vec3(0.72, 0.34, 0.95), smoothstep(0.20, 0.42, h));
    col += acol * a * uAurora * 0.55;
  }

  gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
}
`;

const CLOUD_SEA_VERT = /* glsl */ `
varying vec3 vWorldPos;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const CLOUD_SEA_FRAG = /* glsl */ `
uniform sampler2D uNoiseTex;
uniform float uTime;
uniform float uCloudScale;
uniform float uFogDensity;
uniform float uPlaneRadius;
uniform vec3 uSunDir;
uniform vec3 uCloudLit;
uniform vec3 uCloudShade;
uniform vec3 uSunGlow;
uniform vec3 uFogColor;
uniform vec3 uHorizonFade;
varying vec3 vWorldPos;

void main() {
  vec2 baseUv = vWorldPos.xz * uCloudScale + vec2(uTime * 0.0038, uTime * 0.0015);
  vec2 wUv = baseUv * 0.62 + vec2(0.31, 0.73);
  float wx = texture2D(uNoiseTex, wUv + vec2(uTime * 0.0005, 0.0)).r - 0.5;
  float wy = texture2D(uNoiseTex, wUv * 1.37 + vec2(0.53, 0.19)).r - 0.5;
  vec2 uv = baseUv + vec2(wx, wy) * 0.14;

  float n1 = texture2D(uNoiseTex, uv).r;
  float n2 = texture2D(uNoiseTex, uv * 2.35 + vec2(-uTime * 0.0052, uTime * 0.0021)).g;
  float density = n1 * 0.70 + n2 * 0.30;
  float height = smoothstep(0.40, 0.66, density);

  vec2 sunH = normalize(uSunDir.xz + vec2(1e-4));
  float nSun = texture2D(uNoiseTex, uv + sunH * 0.045).r;
  float slope = clamp(0.5 + (n1 - nSun) * 9.0, 0.0, 1.0);
  float lit = clamp(height * 0.34 + slope * 0.66, 0.0, 1.0);

  vec3 col = mix(uCloudShade, uCloudLit, lit);
  float crest = smoothstep(0.50, 0.70, density);
  col = mix(col, uCloudLit * 1.06, crest * 0.55);
  col = mix(uCloudShade * 0.72, col, smoothstep(0.32, 0.44, density));
  col *= 0.88 + 0.24 * n2;

  vec2 toFrag = vec2(vWorldPos.x - cameraPosition.x, vWorldPos.z - cameraPosition.z);
  toFrag /= max(length(toFrag), 1e-4);
  float sunSide = pow(max(dot(toFrag, sunH), 0.0), 3.0);
  col += uSunGlow * sunSide * (0.08 + 0.26 * crest);

  float dist = length(vWorldPos - cameraPosition);
  float fogD = dist * uFogDensity;
  float fogF = 1.0 - exp(-fogD * fogD);
  col = mix(col, uFogColor, clamp(fogF * 0.85, 0.0, 1.0));
  float horizonFade = smoothstep(uPlaneRadius * 0.42, uPlaneRadius * 0.98, dist);
  col = mix(col, uHorizonFade, horizonFade * 0.92);
  gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
}
`;

const GRADE_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const GRADE_FRAG = /* glsl */ `
uniform sampler2D tDiffuse;
uniform vec3 uTint;
uniform vec3 uLift;
uniform float uSaturation;
uniform float uContrast;
uniform float uVignette;
uniform float uTime;
varying vec2 vUv;

void main() {
  vec3 c = texture2D(tDiffuse, vUv).rgb;
  c = c * uTint + uLift;
  c = (c - 0.5) * uContrast + 0.5;
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, uSaturation);
  vec2 q = (vUv - 0.5) * vec2(1.0, 0.92);
  float r = length(q) * 1.42;
  float vig = smoothstep(0.42, 1.05, r);
  c *= 1.0 - uVignette * vig;
  // Fine dither to keep sky gradients free of banding.
  float d = fract(sin(dot(gl_FragCoord.xy + vec2(uTime * 17.0), vec2(12.9898, 78.233))) * 43758.5453);
  c += (d - 0.5) * (1.0 / 255.0);
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}
`;

// ---------------------------------------------------------------------------
// Procedural cloud noise texture (tileable value-noise fBm, no DOM required).
//   R: large billows,  G: finer detail.
// ---------------------------------------------------------------------------
function buildTileableFbm(size, seed, baseFreq, octaves) {
  const rand = mulberry32(seed);
  const grids = [];
  let freq = baseFreq;
  let amp = 0.5;
  let norm = 0;
  for (let o = 0; o < octaves; o++) {
    const g = new Float32Array(freq * freq);
    for (let i = 0; i < g.length; i++) g[i] = rand();
    grids.push({ freq, g, amp });
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  const out = new Float32Array(size * size);
  let min = Infinity;
  let max = -Infinity;
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      let val = 0;
      for (let o = 0; o < grids.length; o++) {
        const { freq: f, g, amp: a } = grids[o];
        const fx = u * f;
        const fy = v * f;
        const x0 = Math.floor(fx);
        const y0 = Math.floor(fy);
        const tx = fx - x0;
        const ty = fy - y0;
        const sx = tx * tx * (3 - 2 * tx);
        const sy = ty * ty * (3 - 2 * ty);
        const ix0 = x0 % f;
        const ix1 = (x0 + 1) % f;
        const iy0 = y0 % f;
        const iy1 = (y0 + 1) % f;
        const a0 = g[iy0 * f + ix0];
        const b0 = g[iy0 * f + ix1];
        const c0 = g[iy1 * f + ix0];
        const d0 = g[iy1 * f + ix1];
        const top = a0 + (b0 - a0) * sx;
        const bot = c0 + (d0 - c0) * sx;
        val += (top + (bot - top) * sy) * a;
      }
      val /= norm;
      out[y * size + x] = val;
      if (val < min) min = val;
      if (val > max) max = val;
    }
  }
  const span = max - min || 1;
  for (let i = 0; i < out.length; i++) out[i] = (out[i] - min) / span;
  return out;
}

function buildCloudNoiseTexture(renderer) {
  const size = 256;
  const r = buildTileableFbm(size, 0x51f7a3, 3, 5);
  const g = buildTileableFbm(size, 0x9c2e77, 10, 4);
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    data[i * 4 + 0] = Math.round(clamp(r[i], 0, 1) * 255);
    data[i * 4 + 1] = Math.round(clamp(g[i], 0, 1) * 255);
    data[i * 4 + 2] = 128;
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.colorSpace = THREE.NoColorSpace;
  if (renderer && renderer.capabilities && typeof renderer.capabilities.getMaxAnisotropy === 'function') {
    tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  }
  tex.needsUpdate = true;
  return tex;
}

// ---------------------------------------------------------------------------
// Cloud instancing helpers (deterministic layout + safety bounds tracking).
// ---------------------------------------------------------------------------
const PUFF_TINTS = [0xf4f6ff, 0xe9eeff, 0xffffff, 0xfff4e6, 0xeef4ff].map((hex) => new THREE.Color(hex));
const PUFF_YAWS = [0, 0.26, 0.52, 0.79];

/**
 * Build one chunky voxel-style cumulus mound: a wider ring of overlapping boxes at
 * the base, a tighter mid layer and one/two peak blocks, all overlapping so the
 * cluster fuses into a single puffy silhouette. Top of every box is <= capTop.
 */
function addPuffMound(target, rng, cx, cz, footprint, baseY, capTop) {
  const H = capTop - baseY;
  const tint = PUFF_TINTS[Math.floor(rng() * PUFF_TINTS.length) % PUFF_TINTS.length];
  const boxes = [];

  const ringCount = 5;
  for (let i = 0; i < ringCount; i++) {
    const a = (i / ringCount) * Math.PI * 2 + (rng() - 0.5) * 0.7;
    const rr = footprint * lerp(0.44, 0.74, rng());
    const w = footprint * lerp(0.98, 1.34, rng());
    boxes.push({
      ox: Math.cos(a) * rr,
      oz: Math.sin(a) * rr,
      w,
      d: w * lerp(0.88, 1.12, rng()),
      b0: 0,
      b1: lerp(0.50, 0.68, rng()),
    });
  }
  const midCount = 3 + Math.floor(rng() * 2);
  for (let i = 0; i < midCount; i++) {
    const a = rng() * Math.PI * 2;
    const rr = footprint * lerp(0.12, 0.48, rng());
    const w = footprint * lerp(0.74, 1.08, rng());
    boxes.push({
      ox: Math.cos(a) * rr,
      oz: Math.sin(a) * rr,
      w,
      d: w * lerp(0.88, 1.12, rng()),
      b0: lerp(0.24, 0.40, rng()),
      b1: lerp(0.76, 0.90, rng()),
    });
  }
  const topCount = 1 + Math.floor(rng() * 2);
  for (let i = 0; i < topCount; i++) {
    const a = rng() * Math.PI * 2;
    const rr = footprint * rng() * 0.2;
    const w = footprint * lerp(0.52, 0.82, rng());
    boxes.push({
      ox: Math.cos(a) * rr,
      oz: Math.sin(a) * rr,
      w,
      d: w * lerp(0.88, 1.12, rng()),
      b0: lerp(0.66, 0.80, rng()),
      b1: 1.0,
    });
  }

  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    const sy = Math.max(1.2, (b.b1 - b.b0) * H);
    const cy = baseY + (b.b0 + b.b1) * 0.5 * H;
    target.push({
      x: cx + b.ox,
      y: cy,
      z: cz + b.oz,
      sx: b.w,
      sy,
      sz: b.d,
      yaw: PUFF_YAWS[Math.floor(rng() * PUFF_YAWS.length) % PUFF_YAWS.length],
      color: tint,
      shade: lerp(0.9, 1.0, rng()),
    });
  }
}

function measurePuffBounds(instances) {
  let minRadius = Infinity;
  let maxTop = -Infinity;
  for (let i = 0; i < instances.length; i++) {
    const it = instances[i];
    const halfDiag = 0.5 * Math.hypot(it.sx, it.sz);
    const minR = Math.hypot(it.x, it.z) - halfDiag;
    if (minR < minRadius) minRadius = minR;
    const top = it.y + it.sy * 0.5;
    if (top > maxTop) maxTop = top;
  }
  return { minRadius, maxTop };
}

function buildCloudPuffInstances() {
  const rng = mulberry32(0xa17e11a);

  // ---- Sea puffs: annulus r >= 192 around the archipelago, rotating rigidly about Y ----
  const seaInstances = [];
  let seaClusters = 0;
  const seaCap = PUFF_TOP_LIMIT - 1.0; // keep tops <= -23.5

  for (let i = 0; i < 78; i++) {
    const r = Math.sqrt(lerp(SEA_PUFF_MIN_RADIUS * SEA_PUFF_MIN_RADIUS, 330 * 330, rng()));
    const a = rng() * Math.PI * 2;
    const footprint = lerp(8.0, 15.0, rng());
    const peakY = lerp(-26.8, -23.8, rng());
    addPuffMound(seaInstances, rng, Math.cos(a) * r, Math.sin(a) * r, footprint, -38.0, Math.min(peakY, seaCap));
    seaClusters++;
  }
  for (let i = 0; i < 26; i++) {
    const r = lerp(345, SEA_PUFF_MAX_RADIUS, Math.sqrt(rng()));
    const a = rng() * Math.PI * 2;
    const footprint = lerp(17.0, 27.0, rng());
    const peakY = lerp(-26.6, -23.6, rng());
    addPuffMound(seaInstances, rng, Math.cos(a) * r, Math.sin(a) * r, footprint, -38.8, Math.min(peakY, seaCap));
    seaClusters++;
  }
  const seaBounds = measurePuffBounds(seaInstances);

  // ---- Mid-level cloud banks: r >= 215, tops <= 36 (clear of lanes y 43..66 and r < 175) ----
  const midNear = [];
  const midFar = [];
  let midClusters = 0;

  for (let i = 0; i < 11; i++) {
    const r = lerp(MID_CLOUD_MIN_RADIUS, 305, Math.sqrt(rng()));
    const a = rng() * Math.PI * 2;
    const peakY = lerp(24, 34, rng());
    const H = lerp(10, 15, rng());
    const footprint = lerp(9.5, 15.0, rng());
    addPuffMound(midNear, rng, Math.cos(a) * r, Math.sin(a) * r, footprint, peakY - H, peakY);
    midClusters++;
  }
  for (let i = 0; i < 11; i++) {
    const r = lerp(320, MID_CLOUD_MAX_RADIUS, Math.sqrt(rng()));
    const a = rng() * Math.PI * 2;
    const peakY = lerp(25, 35.5, rng());
    const H = lerp(13, 19, rng());
    const footprint = lerp(14.0, 21.0, rng());
    addPuffMound(midFar, rng, Math.cos(a) * r, Math.sin(a) * r, footprint, peakY - H, peakY);
    midClusters++;
  }
  const midBounds = measurePuffBounds(midNear.concat(midFar));

  // ---- High wisps: bottoms >= 72, outer radius, thin translucent low-poly slivers ----
  const wisps = [];
  let minWispY = Infinity;
  let minWispRadius = Infinity;
  let wispClusters = 0;
  for (let i = 0; i < 14; i++) {
    const r = lerp(258, 380, Math.sqrt(rng()));
    const a = rng() * Math.PI * 2;
    const cx = Math.cos(a) * r;
    const cz = Math.sin(a) * r;
    const baseY = lerp(78.0, 87.0, rng());
    const count = 2 + Math.floor(rng() * 2);
    for (let j = 0; j < count; j++) {
      const sx = lerp(20, 42, rng());
      const sy = lerp(1.0, 2.1, rng());
      const sz = lerp(6.5, 13, rng());
      const ox = (rng() - 0.5) * 18;
      const oz = (rng() - 0.5) * 14;
      const y = baseY + (rng() - 0.5) * 3.0;
      const bottom = y - sy;
      if (bottom < minWispY) minWispY = bottom;
      const approxR = Math.hypot(cx + ox, cz + oz) - Math.max(sx, sz);
      if (approxR < minWispRadius) minWispRadius = approxR;
      wisps.push({
        x: cx + ox,
        y,
        z: cz + oz,
        sx,
        sy,
        sz,
        yaw: rng() * Math.PI * 2,
      });
    }
    wispClusters++;
  }

  const puffGeo = new THREE.BoxGeometry(1, 1, 1);
  const puffMat = new THREE.MeshLambertMaterial({
    color: 0xffffff,
    flatShading: true,
    emissive: new THREE.Color(0x000000),
    fog: true,
  });

  const dummy = new THREE.Object3D();
  const tmpColor = new THREE.Color();

  function makePuffMesh(instances, material) {
    const mesh = new THREE.InstancedMesh(puffGeo, material, instances.length);
    mesh.frustumCulled = false;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    for (let i = 0; i < instances.length; i++) {
      const it = instances[i];
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(0, it.yaw || 0, 0);
      dummy.scale.set(it.sx, it.sy, it.sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      tmpColor.copy(it.color).multiplyScalar(it.shade || 1);
      mesh.setColorAt(i, tmpColor);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    return mesh;
  }

  const seaGroup = new THREE.Group();
  seaGroup.name = 'CloudSeaPuffs';
  seaGroup.add(makePuffMesh(seaInstances, puffMat));

  const midNearGroup = new THREE.Group();
  midNearGroup.name = 'MidCloudsNear';
  midNearGroup.add(makePuffMesh(midNear, puffMat));

  const midFarGroup = new THREE.Group();
  midFarGroup.name = 'MidCloudsFar';
  midFarGroup.add(makePuffMesh(midFar, puffMat));

  const wispGeo = new THREE.IcosahedronGeometry(1, 1);
  const wispMat = new THREE.MeshLambertMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    flatShading: true,
    fog: true,
    emissive: new THREE.Color(0x000000),
  });
  const wispMesh = new THREE.InstancedMesh(wispGeo, wispMat, wisps.length);
  wispMesh.frustumCulled = false;
  wispMesh.castShadow = false;
  wispMesh.receiveShadow = false;
  wispMesh.renderOrder = 2;
  for (let i = 0; i < wisps.length; i++) {
    const w = wisps[i];
    dummy.position.set(w.x, w.y, w.z);
    dummy.rotation.set(0, w.yaw, 0);
    dummy.scale.set(w.sx, w.sy, w.sz);
    dummy.updateMatrix();
    wispMesh.setMatrixAt(i, dummy.matrix);
  }
  wispMesh.instanceMatrix.needsUpdate = true;
  const wispGroup = new THREE.Group();
  wispGroup.name = 'HighWisps';
  wispGroup.add(wispMesh);

  return {
    seaGroup,
    midNearGroup,
    midFarGroup,
    wispGroup,
    puffMat,
    wispMat,
    stats: {
      seaClusters,
      seaPuffs: seaInstances.length,
      seaMinRadius: seaBounds.minRadius,
      maxSeaPuffTop: seaBounds.maxTop,
      midClusters,
      midPuffs: midNear.length + midFar.length,
      midMinRadius: midBounds.minRadius,
      maxMidCloudTop: midBounds.maxTop,
      wispClusters,
      highWisps: wisps.length,
      minWispBottom: minWispY,
      minWispRadius,
    },
  };
}

// ---------------------------------------------------------------------------
// createSky
// ---------------------------------------------------------------------------
export function createSky({ scene, renderer } = {}) {
  if (!scene) throw new Error('createSky requires a THREE.Scene');

  // Renderer conventions (main creates it with these; enforce defensively).
  if (renderer) {
    if ('toneMapping' in renderer) renderer.toneMapping = THREE.ACESFilmicToneMapping;
    if ('outputColorSpace' in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;
    if (renderer.shadowMap) renderer.shadowMap.enabled = true;
    if ('toneMappingExposure' in renderer) renderer.toneMappingExposure = 1.1;
  }

  // ---- shared env (mutated in place; consumers must not mutate) ----
  const env = {
    timeOfDay: TIME_PRESETS.golden,
    sunDir: new THREE.Vector3(0, 1, 0),
    moonDir: new THREE.Vector3(0, -1, 0),
    sunElevation: 0,
    dayFactor: 0,
    twilightFactor: 0,
    nightFactor: 0,
    lightsOn: 0,
    sunColor: new THREE.Color(),
    ambient: new THREE.Color(),
    fogColor: new THREE.Color(),
    preset: 'golden',
  };

  // ---- clock state ----
  let timeOfDay = TIME_PRESETS.golden;
  let glideTarget = timeOfDay;
  let gliding = false;
  let autoAdvance = true;
  let preset = 'golden';
  let presetHour = TIME_PRESETS.golden;
  let animTime = 0;
  let quality = 'high';
  let lastElapsed = 0;

  // ---- scratch objects (no per-frame allocations) ----
  const sunDir = new THREE.Vector3();
  const moonDir = new THREE.Vector3();
  const keyDir = new THREE.Vector3();
  const fillDir = new THREE.Vector3();
  const keyColor = new THREE.Color();
  const moonColor = new THREE.Color(0xa9c2ff);
  const scratchColA = new THREE.Color();
  const scratchColB = new THREE.Color();
  const sizeVec = new THREE.Vector2();
  const keyTargetPos = new THREE.Vector3(0, 14, 0);

  const gradTint = new THREE.Color();
  const gradLift = new THREE.Color();

  // ---- sky dome ----
  const skyUniforms = {
    uZenithColor: { value: new THREE.Color(0x27356f) },
    uHorizonColor: { value: new THREE.Color(0xffb068) },
    uMidColor: { value: new THREE.Color(0xcf5868) },
    uAntiColor: { value: new THREE.Color(0xc4688e) },
    uBelowColor: { value: new THREE.Color(0xffc79a) },
    uTwilightColor: { value: new THREE.Color(0xff9a68) },
    uBeltColor: { value: new THREE.Color(0xffc090) },
    uSunColor: { value: new THREE.Color(0xffb066) },
    uSunGlowColor: { value: new THREE.Color(0xff8c4a) },
    uMoonColor: { value: new THREE.Color(0xdfe9ff) },
    uSunDir: { value: sunDir },
    uMoonDir: { value: moonDir },
    uAuroraDir: { value: new THREE.Vector3(-0.78, 0.12, -0.6).normalize() },
    uShootStart: { value: new THREE.Vector3(0, 1, 0) },
    uShootEnd: { value: new THREE.Vector3(0.1, 0.95, 0.1) },
    uTime: { value: 0 },
    uSunVis: { value: 1 },
    uMoonVis: { value: 0 },
    uStars: { value: 0 },
    uTwilight: { value: 1 },
    uAurora: { value: 0 },
    uShootStrength: { value: 0 },
  };

  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(1, 48, 32),
    new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      side: THREE.BackSide,
      depthTest: false,
      depthWrite: false,
      fog: false,
    }),
  );
  skyDome.name = 'SkyDome';
  skyDome.frustumCulled = false;
  skyDome.renderOrder = -1000;
  skyDome.castShadow = false;
  skyDome.receiveShadow = false;
  scene.add(skyDome);

  // ---- fog ----
  const fog = new THREE.FogExp2(0xffc08e, 0.00135);
  scene.fog = fog;

  // ---- light rig ----
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
  keyLight.name = 'SkyKeyLight';
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(SHADOW_MAP_SIZES.high, SHADOW_MAP_SIZES.high);
  keyLight.shadow.camera.left = -SHADOW_EXTENT;
  keyLight.shadow.camera.right = SHADOW_EXTENT;
  keyLight.shadow.camera.top = SHADOW_EXTENT;
  keyLight.shadow.camera.bottom = -SHADOW_EXTENT;
  keyLight.shadow.camera.near = 8;
  keyLight.shadow.camera.far = 700;
  keyLight.shadow.camera.updateProjectionMatrix();
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.8;
  const keyTarget = new THREE.Object3D();
  keyTarget.name = 'SkyKeyTarget';
  keyTarget.position.copy(keyTargetPos);
  scene.add(keyTarget);
  keyLight.target = keyTarget;
  keyLight.position.set(120, 160, 140);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xbfe0ff, 0.5);
  fillLight.name = 'SkyFillLight';
  fillLight.castShadow = false;
  fillLight.position.set(-140, 90, -120);
  scene.add(fillLight);

  const hemiLight = new THREE.HemisphereLight(0xdcecff, 0x8f8272, 1.1);
  hemiLight.name = 'SkyHemisphere';
  hemiLight.position.set(0, 80, 0);
  scene.add(hemiLight);

  // ---- clouds ----
  const noiseTex = buildCloudNoiseTexture(renderer);
  const cloudSeaUniforms = {
    uNoiseTex: { value: noiseTex },
    uTime: { value: 0 },
    uCloudScale: { value: 0.0042 },
    uFogDensity: { value: 0.00135 },
    uPlaneRadius: { value: 1000 },
    uSunDir: { value: sunDir },
    uCloudLit: { value: new THREE.Color(0xffc48e) },
    uCloudShade: { value: new THREE.Color(0x8a5a8a) },
    uSunGlow: { value: new THREE.Color(0xff8c4a) },
    uFogColor: { value: new THREE.Color(0xffc08e) },
    uHorizonFade: { value: new THREE.Color() },
  };
  const cloudSea = new THREE.Mesh(
    new THREE.CircleGeometry(1000, 96),
    new THREE.ShaderMaterial({
      uniforms: cloudSeaUniforms,
      vertexShader: CLOUD_SEA_VERT,
      fragmentShader: CLOUD_SEA_FRAG,
      side: THREE.FrontSide,
      fog: false,
    }),
  );
  cloudSea.name = 'CloudSeaPlane';
  cloudSea.rotation.x = -Math.PI / 2;
  cloudSea.position.y = CLOUD_SEA_PLANE_Y;
  cloudSea.frustumCulled = false;
  cloudSea.matrixAutoUpdate = true;
  scene.add(cloudSea);

  const cloudBuild = buildCloudPuffInstances();
  scene.add(cloudBuild.seaGroup);
  scene.add(cloudBuild.midNearGroup);
  scene.add(cloudBuild.midFarGroup);
  scene.add(cloudBuild.wispGroup);

  // ---- post-processing ----
  let composer = null;
  let composerFailed = false;
  let renderPass = null;
  let bloomPass = null;
  let outputPass = null;
  let gradePass = null;
  let fxaaPass = null;

  let cssWidth = 1280;
  let cssHeight = 720;
  let requestedPR = 1;
  let appliedPR = 1;

  if (renderer && typeof renderer.getSize === 'function') {
    try {
      renderer.getSize(sizeVec);
      cssWidth = Math.max(1, Math.floor(sizeVec.x) || 1280);
      cssHeight = Math.max(1, Math.floor(sizeVec.y) || 720);
      requestedPR = typeof renderer.getPixelRatio === 'function' ? renderer.getPixelRatio() || 1 : 1;
    } catch (err) {
      cssWidth = 1280;
      cssHeight = 720;
      requestedPR = 1;
    }
  }

  if (renderer && typeof renderer.setRenderTarget === 'function') {
    try {
      const initial = BLOOM_PARAMS[quality];
      composer = new EffectComposer(renderer);
      renderPass = new RenderPass(scene, null);
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(cssWidth, cssHeight),
        0.45,
        initial.radius,
        0.95,
      );
      outputPass = new OutputPass();
      gradePass = new ShaderPass({
        name: 'SkyGradeShader',
        uniforms: {
          tDiffuse: { value: null },
          uTint: { value: new THREE.Color(1, 1, 1) },
          uLift: { value: new THREE.Color(0, 0, 0) },
          uSaturation: { value: 1.06 },
          uContrast: { value: 1.05 },
          uVignette: { value: 0.28 },
          uTime: { value: 0 },
        },
        vertexShader: GRADE_VERT,
        fragmentShader: GRADE_FRAG,
      });
      fxaaPass = new FXAAPass();
      composer.addPass(renderPass);
      composer.addPass(bloomPass);
      composer.addPass(outputPass);
      composer.addPass(gradePass);
      composer.addPass(fxaaPass);
    } catch (err) {
      composer = null;
      renderPass = null;
      bloomPass = null;
      outputPass = null;
      gradePass = null;
      fxaaPass = null;
    }
  }

  function applyResize(width, height, pixelRatio, syncRenderer) {
    const w = Math.max(1, Math.floor(Number(width) || 0));
    const h = Math.max(1, Math.floor(Number(height) || 0));
    const dprRaw = Number(pixelRatio);
    const dpr = Number.isFinite(dprRaw) && dprRaw > 0 ? dprRaw : 1;
    cssWidth = w;
    cssHeight = h;
    requestedPR = dpr;
    const applied = Math.max(0.5, Math.min(dpr, DPR_CAPS[quality] || 1.5));
    appliedPR = applied;
    if (renderer) {
      if (syncRenderer) {
        if (typeof renderer.setPixelRatio === 'function') renderer.setPixelRatio(applied);
        if (typeof renderer.setSize === 'function') renderer.setSize(w, h, false);
      }
    }
    if (composer) {
      composer.setPixelRatio(applied);
      composer.setSize(w, h);
    }
  }

  // Initial sizing: keep the renderer untouched (main owns its initial size) but
  // size the composer to match, so the first frame is already correct.
  applyResize(cssWidth, cssHeight, requestedPR, false);

  // ---- shooting-star state ----
  const shootRng = mulberry32(0x5eed5);
  const shootStartDir = new THREE.Vector3();
  const shootEndDir = new THREE.Vector3();
  const shootTmp = new THREE.Vector3();
  const UP = new THREE.Vector3(0, 1, 0);
  let shootActive = false;
  let shootStartTime = 0;
  let shootDuration = 1.3;
  let shootStrength = 0;
  let nextShootTime = 4.5;

  function startShootingStar() {
    const az = shootRng() * Math.PI * 2;
    const el = 0.38 + shootRng() * 0.62;
    const ce = Math.cos(el);
    shootStartDir.set(Math.cos(az) * ce, Math.sin(el), Math.sin(az) * ce).normalize();
    shootTmp.crossVectors(shootStartDir, UP);
    if (shootTmp.lengthSq() < 1e-5) shootTmp.set(1, 0, 0);
    shootTmp.normalize();
    // Tilt the streak slightly and keep it above the horizon.
    shootTmp.y += (shootRng() - 0.35) * 0.55;
    shootTmp.normalize();
    const arc = 0.22 + shootRng() * 0.2;
    shootEndDir
      .copy(shootStartDir)
      .multiplyScalar(Math.cos(arc))
      .addScaledVector(shootTmp, Math.sin(arc))
      .normalize();
    if (shootEndDir.y < 0.18) shootEndDir.y = 0.18;
    shootEndDir.normalize();
    shootStartTime = animTime;
    shootDuration = 1.0 + shootRng() * 0.7;
    shootActive = true;
    nextShootTime = shootStartTime + shootDuration + 4.5 + shootRng() * 6.5;
  }

  // ---- applyEnvironment: computes env + pushes to shaders/lights/materials ----
  function applyEnvironment() {
    sunDirectionFor(timeOfDay, sunDir);
    moonDirectionFor(timeOfDay, moonDir);

    const dayF = sampleScalar(TRACKS.scalar.day, timeOfDay);
    const twilF = sampleScalar(TRACKS.scalar.twilight, timeOfDay);
    const nightF = sampleScalar(TRACKS.scalar.night, timeOfDay);
    const lightsF = sampleScalar(TRACKS.scalar.lightsOn, timeOfDay);

    env.timeOfDay = timeOfDay;
    env.sunDir.copy(sunDir);
    env.moonDir.copy(moonDir);
    env.sunElevation = sunDir.y;
    env.dayFactor = dayF;
    env.twilightFactor = twilF;
    env.nightFactor = nightF;
    env.lightsOn = lightsF;

    // Sun / moon key-light weights (sun fades below horizon, moon takes over at night).
    const sunKey = smoothstep(-0.12, 0.06, sunDir.y);
    const moonKey = 1 - smoothstep(-0.26, -0.06, sunDir.y);
    const sunI = sunKey * (1.85 + 1.15 * dayF);
    const moonI = moonKey * (0.5 + 0.45 * nightF);
    const keyI = sunI + moonI;

    const wSun = sunKey;
    const wMoon = moonKey * 0.55;
    keyDir
      .set(
        sunDir.x * wSun + moonDir.x * wMoon,
        sunDir.y * wSun + moonDir.y * wMoon + 0.28,
        sunDir.z * wSun + moonDir.z * wMoon + 0.42,
      )
      .normalize();
    keyLight.position.copy(keyDir).multiplyScalar(300).add(keyTargetPos);
    keyLight.intensity = keyI;
    sampleColor(TRACKS.color.sunLight, timeOfDay, scratchColA);
    if (keyI > 1e-4) {
      keyColor.copy(moonColor).lerp(scratchColA, sunI / keyI);
    } else {
      keyColor.copy(moonColor);
    }
    keyLight.color.copy(keyColor);

    // Fill / rim from the opposite side, slight elevation.
    fillDir.set(-keyDir.x, 0.55, -keyDir.z);
    if (fillDir.lengthSq() < 1e-4) fillDir.set(0, 0.6, 1);
    fillDir.normalize();
    fillLight.position.copy(fillDir).multiplyScalar(140).add(keyTargetPos);
    fillLight.intensity = sampleScalar(TRACKS.scalar.fillIntensity, timeOfDay);
    sampleColor(TRACKS.color.fill, timeOfDay, fillLight.color);

    // Hemisphere ambient.
    hemiLight.intensity = sampleScalar(TRACKS.scalar.hemiIntensity, timeOfDay);
    sampleColor(TRACKS.color.hemiSky, timeOfDay, hemiLight.color);
    sampleColor(TRACKS.color.hemiGround, timeOfDay, hemiLight.groundColor);

    // Fog + env colors.
    const fogDensity = sampleScalar(TRACKS.scalar.fogDensity, timeOfDay);
    sampleColor(TRACKS.color.fog, timeOfDay, env.fogColor);
    fog.color.copy(env.fogColor);
    fog.density = fogDensity;
    sampleColor(TRACKS.color.ambient, timeOfDay, env.ambient);
    env.sunColor.copy(keyLight.color);

    // Exposure + clear color.
    const exposure = sampleScalar(TRACKS.scalar.exposure, timeOfDay);
    if (renderer) {
      if ('toneMappingExposure' in renderer) renderer.toneMappingExposure = exposure;
      if (typeof renderer.setClearColor === 'function') renderer.setClearColor(env.fogColor, 1);
    }

    // Sky dome uniforms.
    const su = skyUniforms;
    sampleColor(TRACKS.color.zenith, timeOfDay, su.uZenithColor.value);
    sampleColor(TRACKS.color.horizon, timeOfDay, su.uHorizonColor.value);
    sampleColor(TRACKS.color.skyMid, timeOfDay, su.uMidColor.value);
    sampleColor(TRACKS.color.skyAnti, timeOfDay, su.uAntiColor.value);
    sampleColor(TRACKS.color.below, timeOfDay, su.uBelowColor.value);
    sampleColor(TRACKS.color.twilightCol, timeOfDay, su.uTwilightColor.value);
    sampleColor(TRACKS.color.belt, timeOfDay, su.uBeltColor.value);
    sampleColor(TRACKS.color.sunDisc, timeOfDay, su.uSunColor.value);
    sampleColor(TRACKS.color.sunGlow, timeOfDay, su.uSunGlowColor.value);
    su.uTime.value = animTime;
    su.uSunVis.value = smoothstep(-0.06, 0.05, sunDir.y);
    su.uMoonVis.value = smoothstep(-0.02, 0.12, moonDir.y) * (0.55 + 0.45 * nightF);
    su.uStars.value = clamp(Math.pow(nightF, 1.5) * 1.1, 0, 1);
    su.uTwilight.value = twilF;
    su.uAurora.value = Math.pow(nightF, 1.4) * 0.85;
    su.uShootStrength.value = shootStrength * clamp(nightF * 1.4, 0, 1);
    if (shootActive) {
      su.uShootStart.value.copy(shootStartDir);
      su.uShootEnd.value.copy(shootEndDir);
    }

    // Cloud sea plane + materials.
    const cu = cloudSeaUniforms;
    sampleColor(TRACKS.color.cloudLit, timeOfDay, cu.uCloudLit.value);
    sampleColor(TRACKS.color.cloudShade, timeOfDay, cu.uCloudShade.value);
    cu.uSunGlow.value.copy(su.uSunGlowColor.value);
    cu.uFogColor.value.copy(env.fogColor);
    cu.uFogDensity.value = fogDensity;
    cu.uTime.value = animTime;
    cu.uHorizonFade.value.copy(su.uHorizonColor.value).lerp(su.uAntiColor.value, 0.62 * twilF).lerp(su.uBelowColor.value, 0.4);

    // Puffs: mostly lit by the rig, with a soft ambient emissive so they never go black.
    // The material tint dims them at night so moonlit clouds stay moody instead of snow-white.
    scratchColB.copy(cu.uCloudShade.value).lerp(cu.uCloudLit.value, 0.35);
    cloudBuild.puffMat.emissive.copy(scratchColB).multiplyScalar(0.06 + 0.22 * nightF);
    cloudBuild.puffMat.color.setScalar(1 - 0.46 * nightF);

    // High wisps tinted by the cloud light.
    cloudBuild.wispMat.color.copy(cu.uCloudLit.value);
    cloudBuild.wispMat.emissive.copy(cu.uCloudLit.value).multiplyScalar(0.16 + 0.10 * nightF);
    cloudBuild.wispMat.opacity = sampleScalar(TRACKS.scalar.wispOpacity, timeOfDay);

    // Grade pass.
    if (gradePass) {
      sampleColor(TRACKS.color.gradeTint, timeOfDay, gradTint);
      sampleColor(TRACKS.color.gradeLift, timeOfDay, gradLift);
      const gu = gradePass.uniforms;
      gu.uTint.value.copy(gradTint);
      gu.uLift.value.copy(gradLift);
      gu.uSaturation.value = sampleScalar(TRACKS.scalar.saturation, timeOfDay);
      gu.uVignette.value = sampleScalar(TRACKS.scalar.vignette, timeOfDay);
      gu.uContrast.value = 1.05;
      gu.uTime.value = animTime;
    }

    // Bloom: time-of-day threshold/strength keeps bright skies crisp while dusk/night lights glow.
    if (bloomPass) {
      const bp = BLOOM_PARAMS[quality];
      bloomPass.strength = clamp(sampleScalar(TRACKS.scalar.bloomStrength, timeOfDay) * bp.strengthScale, 0.4, 0.65);
      bloomPass.threshold = sampleScalar(TRACKS.scalar.bloomThreshold, timeOfDay) + bp.thresholdBoost;
      bloomPass.radius = bp.radius;
    }
  }

  // ---- API ----
  function update(dt, elapsed) {
    const dtNum = Number(dt);
    const safeDt = Number.isFinite(dtNum) ? Math.min(Math.max(dtNum, 0), 0.25) : 0;
    lastElapsed = Number.isFinite(Number(elapsed)) ? Number(elapsed) : lastElapsed;
    animTime += safeDt;

    // Clock: glide to target if requested, else auto-advance.
    if (gliding) {
      const delta = shortestHourDelta(timeOfDay, glideTarget);
      if (Math.abs(delta) < 0.006) {
        timeOfDay = glideTarget;
        gliding = false;
      } else if (safeDt > 0) {
        let step = delta * (1 - Math.exp(-4.5 * safeDt));
        const maxStep = 10 * safeDt;
        if (Math.abs(step) > maxStep) step = Math.sign(step) * maxStep;
        timeOfDay = wrapHours(timeOfDay + step);
      }
    } else if (autoAdvance) {
      timeOfDay = wrapHours(timeOfDay + AUTO_ADVANCE_HPS * safeDt);
    }

    // Leaving a named preset while auto-advancing hands the label back to 'auto'.
    if (!gliding && autoAdvance && presetHour !== null) {
      if (Math.abs(shortestHourDelta(timeOfDay, presetHour)) > 0.25) {
        preset = 'auto';
        presetHour = null;
      }
    }

    // Shooting stars (deterministic schedule; mostly visible at night).
    if (shootActive) {
      const p = (animTime - shootStartTime) / shootDuration;
      if (p >= 1) {
        shootActive = false;
        shootStrength = 0;
      } else {
        shootStrength = Math.pow(Math.sin(Math.PI * clamp(p, 0, 1)), 0.7);
      }
    } else {
      shootStrength = 0;
      if (animTime >= nextShootTime) startShootingStar();
    }

    // Cloud drift (rigid Y rotations preserve every instance's radius from origin).
    cloudBuild.seaGroup.rotation.y += 0.0042 * safeDt;
    cloudBuild.midNearGroup.rotation.y += 0.0026 * safeDt;
    cloudBuild.midFarGroup.rotation.y += 0.0016 * safeDt;
    cloudBuild.wispGroup.rotation.y += 0.0011 * safeDt;

    env.preset = preset;
    applyEnvironment();
  }

  function render(sceneRef, camera) {
    const sc = sceneRef || scene;
    if (!camera) {
      if (renderer && typeof renderer.render === 'function' && !composer) renderer.render(sc, camera);
      return;
    }

    // Keep composer in sync if the renderer was resized directly.
    if (renderer && typeof renderer.getSize === 'function') {
      try {
        renderer.getSize(sizeVec);
        const w = Math.max(1, Math.floor(sizeVec.x));
        const h = Math.max(1, Math.floor(sizeVec.y));
        if (w !== cssWidth || h !== cssHeight) {
          const pr = typeof renderer.getPixelRatio === 'function' ? renderer.getPixelRatio() || 1 : requestedPR;
          applyResize(w, h, pr, true);
        }
      } catch (err) {
        // ignore sizing probe failures
      }
    }

    // Sky dome follows the camera, sized safely between near/far.
    skyDome.position.copy(camera.position);
    const near = Number.isFinite(camera.near) && camera.near > 0 ? camera.near : 0.1;
    const far = Number.isFinite(camera.far) && camera.far > 0 ? camera.far : 2000;
    let radius = Math.max(1, near * 2.4);
    if (far < radius * 1.3) radius = Math.max(near * 1.05, far * 0.45);
    skyDome.scale.setScalar(radius);
    skyDome.updateMatrixWorld();

    // Extend the cloud-sea plane to a comfortable fraction of the view distance.
    const planeRadius = Math.min(1150, Math.max(480, far * 0.8));
    const s = planeRadius / 1000;
    cloudSea.scale.set(s, s, 1);
    cloudSeaUniforms.uPlaneRadius.value = planeRadius;

    if (composer && !composerFailed) {
      try {
        renderPass.scene = sc;
        renderPass.camera = camera;
        composer.render();
        return;
      } catch (err) {
        composerFailed = true;
      }
    }
    if (renderer && typeof renderer.render === 'function') renderer.render(sc, camera);
  }

  function resize(width, height, pixelRatio) {
    applyResize(width, height, pixelRatio, true);
  }

  function getEnv() {
    return env;
  }

  function setTimeOfDay(hours, opts = {}) {
    const h = Number(hours);
    if (!Number.isFinite(h)) return;
    const wrapped = wrapHours(h);
    const immediate = !!(opts && opts.immediate);
    if (immediate) {
      timeOfDay = wrapped;
      glideTarget = wrapped;
      gliding = false;
    } else {
      glideTarget = wrapped;
      gliding = true;
    }
    const near = nearestPreset(wrapped);
    if (near.name && near.dist < 0.06) {
      preset = near.name;
      presetHour = TIME_PRESETS[near.name];
    } else {
      preset = 'auto';
      presetHour = null;
    }
    if (immediate) {
      env.preset = preset;
      applyEnvironment();
    }
  }

  function setAutoAdvance(enabled) {
    autoAdvance = !!enabled;
    if (autoAdvance) {
      if (gliding) {
        // glide to the selected preset first, then resume auto
      } else {
        const near = nearestPreset(timeOfDay);
        if (near.name && near.dist <= 0.25) {
          preset = near.name;
          presetHour = TIME_PRESETS[near.name];
        } else {
          preset = 'auto';
          presetHour = null;
        }
      }
    }
    env.preset = preset;
  }

  function setPreset(name) {
    if (name === 'auto') {
      preset = 'auto';
      presetHour = null;
      autoAdvance = true;
      env.preset = preset;
      return;
    }
    if (!name || !Object.prototype.hasOwnProperty.call(TIME_PRESETS, name)) return;
    const h = TIME_PRESETS[name];
    glideTarget = h;
    gliding = true;
    preset = name;
    presetHour = h;
    env.preset = preset;
  }

  function getPresets() {
    return { ...TIME_PRESETS };
  }

  function setQuality(level) {
    if (level !== 'high' && level !== 'medium' && level !== 'low') return;
    quality = level;
    const mapSize = SHADOW_MAP_SIZES[quality];
    if (keyLight.shadow.mapSize.x !== mapSize) {
      keyLight.shadow.mapSize.set(mapSize, mapSize);
      if (keyLight.shadow.map && typeof keyLight.shadow.map.dispose === 'function') {
        keyLight.shadow.map.dispose();
        keyLight.shadow.map = null;
      }
      keyLight.shadow.needsUpdate = true;
    }
    applyResize(cssWidth, cssHeight, requestedPR, true);
    applyEnvironment();
  }

  function getStats() {
    const cs = cloudBuild.stats;
    return {
      timeOfDay: env.timeOfDay,
      preset: env.preset,
      autoAdvance,
      gliding,
      quality,
      sunElevation: env.sunElevation,
      dayFactor: env.dayFactor,
      twilightFactor: env.twilightFactor,
      nightFactor: env.nightFactor,
      lightsOn: env.lightsOn,
      exposure: renderer && 'toneMappingExposure' in renderer ? renderer.toneMappingExposure : 0,
      pixelRatio: appliedPR,
      requestedPixelRatio: requestedPR,
      size: { width: cssWidth, height: cssHeight },
      shadowMapSize: keyLight.shadow.mapSize.x,
      composer: {
        enabled: !!composer && !composerFailed,
        passCount: composer ? composer.passes.length : 0,
        bloomStrength: bloomPass ? bloomPass.strength : 0,
        bloomRadius: bloomPass ? bloomPass.radius : 0,
        bloomThreshold: bloomPass ? bloomPass.threshold : 0,
        fxaa: !!(fxaaPass && fxaaPass.enabled),
      },
      clouds: {
        planeY: CLOUD_SEA_PLANE_Y,
        seaClusters: cs.seaClusters,
        seaPuffs: cs.seaPuffs,
        seaMinRadius: cs.seaMinRadius,
        maxSeaPuffTop: cs.maxSeaPuffTop,
        midClusters: cs.midClusters,
        midPuffs: cs.midPuffs,
        midMinRadius: cs.midMinRadius,
        maxMidCloudTop: cs.maxMidCloudTop,
        wispClusters: cs.wispClusters,
        highWisps: cs.highWisps,
        minWispBottom: cs.minWispBottom,
        minWispRadius: cs.minWispRadius,
      },
      drawCallsApprox: 6, // sky dome + cloud plane + 4 instanced cloud meshes
    };
  }

  // Initialize env/lights/shaders for the starting clock (golden hour).
  applyEnvironment();

  return {
    update,
    render,
    resize,
    getEnv,
    setTimeOfDay,
    setAutoAdvance,
    setPreset,
    getPresets,
    setQuality,
    getStats,
  };
}

export default { createSky, TIME_PRESETS };
