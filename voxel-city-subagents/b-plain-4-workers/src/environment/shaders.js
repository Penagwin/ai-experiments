// GLSL for AURELIA's golden-hour sky dome, animated cloud sea, and thin upper
// cloud wisp layer. Standard GLSL ES 3.00 (Three transpiles ShaderMaterial),
// no extensions and no derivatives; plain value-noise fbm only.

import * as THREE from 'three';
import { PALETTE, SUN_DIRECTION } from '../core/layout.js';

const COMMON = /* glsl */ `
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uSkyTop;
uniform vec3 uSkyMid;
uniform vec3 uSkyHorizon;
uniform vec3 uSunColor;
uniform vec3 uFogColor;
uniform vec3 uCloudLit;
uniform vec3 uCloudShade;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm3(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 3; i++) {
    sum += amp * vnoise(p);
    p = rot * p * 2.03 + vec2(5.1, 9.2);
    amp *= 0.5;
  }
  return sum;
}

float fbm4(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    sum += amp * vnoise(p);
    p = rot * p * 2.02 + vec2(11.3, 7.7);
    amp *= 0.5;
  }
  return sum;
}
`;

const SKY_COLOR = /* glsl */ `
vec3 skyBase(vec3 dir) {
  float h = dir.y;
  vec2 az = normalize(dir.xz + vec2(1e-5, 1e-5));
  vec2 sunAz = normalize(uSunDir.xz + vec2(1e-5, 1e-5));
  float sunSide = dot(az, sunAz);
  float toward = smoothstep(-0.15, 1.0, sunSide);
  float anti = 1.0 - smoothstep(-0.55, 0.85, sunSide);

  // Warm peach horizon, heated toward the lowering sun, pink-rose away from it.
  vec3 horizonLow = mix(uSkyHorizon, uSunColor, 0.24 * toward);
  horizonLow = mix(horizonLow, uFogColor, 0.12);
  horizonLow = mix(horizonLow, vec3(0.74, 0.22, 0.43), 0.27 * anti);
  horizonLow *= 1.0 + 0.1 * toward;

  // Violet mid-sky and indigo zenith. The horizon-to-violet transition happens
  // low in the sky so even a downward-looking establishing camera sees a rich
  // gradient band above the glowing horizon.
  vec3 midCol = mix(uSkyMid, uSkyHorizon, 0.13 + 0.25 * toward);
  midCol = mix(midCol, uSkyTop, 0.22 * anti);

  float hUp = clamp(h, 0.0, 1.0);
  float upMid = smoothstep(0.0, 0.042, hUp);
  float upTop = smoothstep(0.02, 0.2, hUp);
  vec3 col = mix(horizonLow, midCol, upMid);
  col = mix(col, uSkyTop, upTop * 0.92);

  // Warm golden haze hugging the horizon.
  float haze = exp(-max(h, 0.0) * 11.5);
  col += uSunColor * haze * (0.045 + 0.09 * toward);

  // Below the horizon: a plausible dusky warm glow rather than black void.
  float down = smoothstep(0.0, 0.7, -h);
  vec3 downCol = mix(horizonLow * 0.82, mix(uSkyMid, horizonLow, 0.5) * 0.62, down);
  col = mix(col, downCol, smoothstep(0.0, 0.03, -h));
  return col;
}

vec3 skyHalo(vec3 dir) {
  float s = max(dot(normalize(dir), uSunDir), 0.0);
  float wide = pow(s, 5.0) * 0.12;
  float mid = pow(s, 24.0) * 0.28;
  float tight = pow(s, 140.0) * 0.62;
  return uSunColor * (wide + mid + tight);
}

vec3 skySunDisc(vec3 dir) {
  float s = dot(normalize(dir), uSunDir);
  // Soft 2.7-degree disc with a compact bright core; kept just above bloom threshold
  // so the halo glows without washing out the surrounding sky.
  float disc = smoothstep(0.99890, 0.99970, s);
  float core = smoothstep(0.99950, 0.99995, s);
  vec3 tint = mix(uSunColor, vec3(1.0, 0.92, 0.78), 0.55 * core);
  return tint * (disc * 1.15 + core * 0.55);
}
`;

const SKY_ONLY = /* glsl */ `
float starField(vec3 dir) {
  float h = dir.y;
  if (h < 0.22) return 0.0;
  float sunMask = 1.0 - smoothstep(0.55, 0.95, dot(normalize(dir), uSunDir));
  float mask = smoothstep(0.22, 0.65, h) * sunMask;
  if (mask <= 0.0) return 0.0;
  vec2 proj = dir.xz / (h + 0.55) * 17.0;
  vec2 cell = floor(proj);
  vec2 f = fract(proj) - 0.5;
  float rnd = hash21(cell + 3.7);
  float present = step(0.84, rnd);
  vec2 off = (vec2(hash21(cell + 11.1), hash21(cell + 27.3)) - 0.5) * 0.55;
  float d = length(f - off);
  float star = 1.0 - smoothstep(0.0, 0.034, d);
  float twinkle = 0.55 + 0.45 * sin(uTime * (0.8 + rnd * 2.0) + rnd * 41.0);
  float brightness = 0.35 + clamp((rnd - 0.84) * 2.2, 0.0, 0.65);
  return present * star * twinkle * brightness * mask * smoothstep(0.22, 0.78, h);
}

float cirrusField(vec3 dir) {
  float h = dir.y;
  if (h < 0.04) return 0.0;
  float band = smoothstep(0.04, 0.18, h) * (1.0 - smoothstep(0.52, 0.9, h));
  if (band <= 0.0) return 0.0;
  vec2 p = dir.xz / (h + 0.32);
  vec2 q = vec2(p.x * 0.70 + p.y * 0.30, p.y * 1.35 - p.x * 0.28);
  q = q * 0.8 + vec2(uTime * 0.0045, uTime * 0.0018);
  float n1 = fbm3(q * 0.9 + vec2(2.7, 5.1));
  float n2 = fbm3(q * 2.1 - n1 * 1.3 + vec2(7.3, 1.9));
  float wisps = n1 * 0.60 + n2 * 0.48;
  return smoothstep(0.40, 0.66, wisps) * band;
}
`;

const SKY_VERTEX = /* glsl */ `
varying vec3 vWorldPosition;
void main() {
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vWorldPosition = worldPosition.xyz;
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`;

const SKY_FRAGMENT = /* glsl */ `
${COMMON}
${SKY_COLOR}
${SKY_ONLY}
varying vec3 vWorldPosition;
void main() {
  vec3 dir = normalize(vWorldPosition - cameraPosition);
  vec3 col = skyBase(dir);
  col += skyHalo(dir);
  col += skySunDisc(dir);

  float stars = starField(dir);
  col += vec3(1.0, 0.93, 0.84) * stars * 0.62;

  float cirrus = cirrusField(dir);
  vec3 cirrusCol = mix(uSunColor, vec3(1.0, 0.88, 0.82), 0.45);
  col = mix(col, col * 0.62 + cirrusCol * 0.62, cirrus * 0.32);

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const SEA_VERTEX = /* glsl */ `
varying vec3 vWorldPosition;
void main() {
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vWorldPosition = worldPosition.xyz;
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`;

const SEA_FRAGMENT = /* glsl */ `
${COMMON}
${SKY_COLOR}
varying vec3 vWorldPosition;

void main() {
  vec3 viewVec = vWorldPosition - cameraPosition;
  float viewDist = length(viewVec);
  vec3 dir = viewVec / max(viewDist, 1e-4);

  vec2 p = vWorldPosition.xz * 0.0042;
  vec2 driftA = vec2(uTime * 0.0075, uTime * 0.0028);
  vec2 driftB = vec2(-uTime * 0.0042, uTime * 0.0056);
  float n1 = fbm4(p * 1.35 + driftA);
  float n2 = fbm3(p * 3.1 - driftB + n1 * 1.1);
  float billow = n1 * 0.62 + n2 * 0.42;
  float hgt = smoothstep(0.27, 0.67, billow);
  float crest = smoothstep(0.56, 0.78, billow);

  // Keep the broad sea below the bloom threshold so only sun glints and lights halo.
  vec3 litCol = mix(uCloudShade, uCloudLit, 0.78) * 0.88;
  vec3 shadeCol = mix(uCloudShade, uFogColor, 0.35) * 0.44;
  vec3 col = mix(shadeCol, litCol, hgt);
  col = mix(col, litCol * 1.08, crest * 0.35);

  vec2 viewAz = normalize(viewVec.xz + vec2(1e-4, 1e-4));
  vec2 sunAz = normalize(uSunDir.xz + vec2(1e-4, 1e-4));
  float toward = smoothstep(-0.2, 1.0, dot(viewAz, sunAz));
  col = mix(col, col * vec3(1.06, 0.97, 0.87) + uSunColor * 0.04, toward * 0.65);
  col += uSunColor * crest * toward * 0.05;

  // A rose-violet haze band separates the sunlit cloud sea from the horizon.
  // It gives the far cloud field depth even when the camera looks down at the city
  // and only a thin strip of sky dome is visible above the horizon.
  vec3 horizonCol = skyBase(dir) + skyHalo(dir) * 0.85;
  vec3 farLavender = mix(uSkyMid, uSkyTop, 0.30);
  vec3 hazeBand = mix(farLavender, mix(uSkyHorizon, uSunColor, 0.26), 0.34 + 0.24 * toward);
  hazeBand *= 0.92;
  float bandMix = smoothstep(240.0, 700.0, viewDist) * (1.0 - smoothstep(880.0, 1340.0, viewDist));
  col = mix(col, hazeBand, bandMix * 0.7);

  float fade = smoothstep(640.0, 1260.0, viewDist);
  col = mix(col, horizonCol, fade);

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const WISP_FRAGMENT = /* glsl */ `
${COMMON}
${SKY_COLOR}
varying vec3 vWorldPosition;

void main() {
  vec3 viewVec = vWorldPosition - cameraPosition;
  float viewDist = length(viewVec);
  vec2 p = vWorldPosition.xz * 0.0085;
  vec2 q = p + vec2(uTime * 0.012, -uTime * 0.007);
  float n1 = fbm3(q * 1.1 + vec2(3.0, 8.0));
  float n2 = fbm3(q * 2.6 - n1 * 1.2 + vec2(9.0, 2.0));
  float wisps = n1 * 0.60 + n2 * 0.50;
  float mask = smoothstep(0.40, 0.64, wisps);
  float fade = 1.0 - smoothstep(420.0, 1050.0, viewDist);
  float alpha = mask * fade * 0.28;
  vec3 col = mix(uCloudLit, uSunColor, 0.45) * 0.84;
  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/**
 * Create the three coupled shader materials (sky dome, cloud sea, upper wisps)
 * sharing one uTime uniform so they animate in lockstep.
 */
export function createAtmosphereMaterials() {
  const sun = new THREE.Vector3(...SUN_DIRECTION).normalize();
  const uTime = { value: 0 };
  const shared = {
    uTime,
    uSunDir: { value: sun },
    uSkyTop: { value: new THREE.Color(PALETTE.skyTop) },
    uSkyMid: { value: new THREE.Color(PALETTE.skyMid) },
    uSkyHorizon: { value: new THREE.Color(PALETTE.skyHorizon) },
    uSunColor: { value: new THREE.Color(PALETTE.sun) },
    uFogColor: { value: new THREE.Color(PALETTE.fog) },
    uCloudLit: { value: new THREE.Color(PALETTE.cloudLit) },
    uCloudShade: { value: new THREE.Color(PALETTE.cloudShade) },
  };

  const sky = new THREE.ShaderMaterial({
    name: 'sky-dome-material',
    uniforms: { ...shared },
    vertexShader: SKY_VERTEX,
    fragmentShader: SKY_FRAGMENT,
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: true,
    fog: false,
    toneMapped: true,
  });

  const sea = new THREE.ShaderMaterial({
    name: 'cloud-sea-material',
    uniforms: { ...shared },
    vertexShader: SEA_VERTEX,
    fragmentShader: SEA_FRAGMENT,
    side: THREE.DoubleSide,
    depthWrite: true,
    fog: false,
    toneMapped: true,
  });

  const wisp = new THREE.ShaderMaterial({
    name: 'cloud-sea-wisp-material',
    uniforms: { ...shared },
    vertexShader: SEA_VERTEX,
    fragmentShader: WISP_FRAGMENT,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    fog: false,
    toneMapped: true,
  });

  return { sky, sea, wisp, uTime };
}
