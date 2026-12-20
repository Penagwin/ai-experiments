// Sky dome, sea-of-clouds shader, lighting presets and environment maps.
import * as THREE from 'three';
import { TERRAIN } from './terrain.js';
import { clamp } from './noise.js';

const v3 = (x, y, z) => new THREE.Vector3(x, y, z).normalize();
const col = (hex) => new THREE.Color(hex);

export const PRESETS = {
  golden: {
    label: 'Golden hour',
    sunDir: v3(-0.79, 0.155, -0.59), sunColor: col(0xffbd78), sunIntensity: 3.35, sunDisk: 3.8,
    fillDir: v3(0.8, 0.4, 0.44), fillColor: col(0x8298ff), fillIntensity: 0.66,
    hemiSky: col(0x7f9cff), hemiGround: col(0xffa87c), hemiIntensity: 0.4,
    envIntensity: 0.26, exposure: 0.93,
    bloomStrength: 0.3, bloomRadius: 0.5, bloomThreshold: 0.98,
    fogColor: col(0xec9b78), fogDensity: 0.00115,
    skyTop: col(0x0a1a5c), skyMid: col(0x2746ad), skyHorizon: col(0xff8e4f), skyBelow: col(0xf28f70),
    skySun: col(0xffcf88), skyCloudLit: col(0xffc59c), skyCloudShadow: col(0x4c56a0),
    skyGlow: 1.0, starOpacity: 0.0, cloudCover: 0.8, skyHaze: 1.0,
    seaShadow: col(0x3f559c), seaLit: col(0xffc79e), seaRim: col(0xfff0cf), seaDeep: col(0x263776), seaHaze: col(0xf28f70),
    windowBoost: 0.86, cloudEmissive: col(0xffb78e), cloudEmissiveIntensity: 0.5,
    grassBoost: 1.0, moonDir: v3(0, 1, 0), moonAmount: 0,
  },
  dusk: {
    label: 'Dusk',
    sunDir: v3(-0.68, 0.055, -0.73), sunColor: col(0xff7e62), sunIntensity: 1.45, sunDisk: 5.5,
    fillDir: v3(0.55, 0.35, 0.75), fillColor: col(0x5f73d8), fillIntensity: 0.45,
    hemiSky: col(0x6d7ee0), hemiGround: col(0xc96e84), hemiIntensity: 0.55,
    envIntensity: 0.5, exposure: 0.98,
    bloomStrength: 0.48, bloomRadius: 0.56, bloomThreshold: 0.97,
    fogColor: col(0xc8758a), fogDensity: 0.0014,
    skyTop: col(0x070c34), skyMid: col(0x27297c), skyHorizon: col(0xff716c), skyBelow: col(0xc8748a),
    skySun: col(0xffcba8), skyCloudLit: col(0xff958a), skyCloudShadow: col(0x473e92),
    skyGlow: 0.95, starOpacity: 0.5, cloudCover: 0.84, skyHaze: 1.0,
    seaShadow: col(0x3b3986), seaLit: col(0xec8f96), seaRim: col(0xffcdb0), seaDeep: col(0x24276a), seaHaze: col(0xc8748a),
    windowBoost: 1.16, cloudEmissive: col(0xb878b8), cloudEmissiveIntensity: 0.34,
    grassBoost: 0.85, moonDir: v3(0, 1, 0), moonAmount: 0,
  },
  night: {
    label: 'Midnight',
    sunDir: v3(0.42, 0.5, -0.76), sunColor: col(0xa9c1ff), sunIntensity: 1.6, sunDisk: 0.0,
    fillDir: v3(-0.5, 0.35, 0.6), fillColor: col(0x4c62b4), fillIntensity: 0.42,
    hemiSky: col(0x3a4d9c), hemiGround: col(0x232850), hemiIntensity: 0.8,
    envIntensity: 0.48, exposure: 1.05,
    bloomStrength: 0.52, bloomRadius: 0.56, bloomThreshold: 0.96,
    fogColor: col(0x18255a), fogDensity: 0.00135,
    skyTop: col(0x02051a), skyMid: col(0x0a1545), skyHorizon: col(0x253575), skyBelow: col(0x1f3068),
    skySun: col(0xd6e4ff), skyCloudLit: col(0x8097d8), skyCloudShadow: col(0x1d2b60),
    skyGlow: 0.55, starOpacity: 1.0, cloudCover: 0.72, skyHaze: 0.8,
    seaShadow: col(0x182558), seaLit: col(0x6d86c8), seaRim: col(0xc2d6ff), seaDeep: col(0x0c1640), seaHaze: col(0x1f3068),
    windowBoost: 1.32, cloudEmissive: col(0x6378bd), cloudEmissiveIntensity: 0.52,
    grassBoost: 0.68, moonDir: v3(-0.227, 0.155, -0.961), moonAmount: 1,
  },
};

export const MODE_ORDER = ['golden', 'dusk', 'night'];

const SKY_VERT = /* glsl */`
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const SKY_FRAG = /* glsl */`
uniform vec3 uTop, uMid, uHorizon, uBelow, uSunColor, uSunDir, uCloudLit, uCloudShadow, uMoonDir;
uniform float uTime, uStarOpacity, uGlow, uCloudCover, uDisk, uHaze, uMoon;
varying vec3 vDir;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm3(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++) {
    s += a * noise(p);
    p = p * 2.07 + vec2(17.1, 9.2);
    a *= 0.5;
  }
  return s / 0.875;
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) {
    s += a * noise(p);
    p = p * 2.03 + vec2(11.7, 5.3);
    a *= 0.5;
  }
  return s / 0.96875;
}

void main() {
  vec3 d = normalize(vDir);
  float y = d.y;

  // Base gradient: horizon -> mid -> zenith.
  vec3 col = mix(uHorizon, uMid, smoothstep(-0.02, 0.16, y));
  col = mix(col, uTop, smoothstep(0.10, 0.62, y));

  float mu = clamp(dot(d, uSunDir), -1.0, 1.0);
  float m = max(mu, 0.0);
  float glow1 = pow(m, 4.0);
  float glow2 = pow(m, 28.0);
  float glow3 = pow(m, 220.0);
  col += uSunColor * uGlow * (glow1 * 0.16 + glow2 * 0.34 + glow3 * 0.8);

  // Low horizon haze, warmed toward the sun.
  float hband = 1.0 - smoothstep(0.0, 0.34, abs(y));
  col = mix(col, uHorizon * 1.1 + uSunColor * 0.14, hband * 0.24 * (0.45 + 0.55 * glow1) * uHaze);

  // Stars for dusk / night.
  if (uStarOpacity > 0.002 && y > -0.02) {
    vec2 sp = vec2(atan(d.z, d.x) * 42.0, asin(clamp(d.y, -1.0, 1.0)) * 60.0);
    vec2 cell = floor(sp);
    vec2 f = fract(sp);
    float r = hash21(cell + 3.7);
    vec2 c = vec2(hash21(cell + 1.1), hash21(cell + 5.3)) * 0.7 + 0.15;
    float dist = length(f - c);
    float star = smoothstep(0.10, 0.0, dist) * step(0.84, r);
    star *= 0.55 + 0.45 * sin(uTime * (1.2 + r * 3.0) + r * 40.0);
    col += vec3(0.72, 0.84, 1.0) * star * uStarOpacity * smoothstep(0.0, 0.22, y) * 1.9;
    float band = exp(-pow((sp.y - 12.0 - sp.x * 0.16) * 0.085, 2.0));
    col += vec3(0.08, 0.12, 0.28) * band * uStarOpacity * 0.22 * fbm3(sp * 0.22);
  }

  // Sun / moon disc.
  float disk = smoothstep(0.99970, 0.99986, mu);
  col += uSunColor * disk * uDisk;

  // Painted cloud streaks projected onto a high ceiling.
  if (y > -0.02) {
    vec2 p = d.xz / (max(y, 0.0) + 0.14) * 0.42 + vec2(uTime * 0.0036, uTime * 0.0013);
    vec2 warp = vec2(fbm3(p * 0.55 + vec2(4.1, 1.3)), fbm3(p * 0.55 + vec2(8.7, 2.9))) - 0.5;
    vec2 q = p * 0.82 + warp * 1.15;
    vec2 base = vec2(1.7, 9.2);
    float c = fbm(q + base);
    float c2 = fbm(q + uSunDir.xz * 0.34 + base);
    float mask = smoothstep(0.46 - 0.05 * uCloudCover, 0.70, c) * uCloudCover;
    mask *= smoothstep(0.001, 0.035, y) * (1.0 - 0.45 * smoothstep(0.35, 0.95, y));
    float lightSide = clamp(0.5 + (c - c2) * 3.4, 0.0, 1.0);
    vec3 ccol = mix(uCloudShadow, uCloudLit, lightSide);
    ccol += uSunColor * pow(m, 3.0) * (1.0 - lightSide) * 0.8;
    col = mix(col, ccol, clamp(mask * 0.88, 0.0, 0.92));
  }

  // Moon for the midnight preset; drawn after the painted streaks so it stays readable.
  if (uMoon > 0.002) {
    float mm = clamp(dot(d, normalize(uMoonDir)), 0.0, 1.0);
    float halo = pow(mm, 16.0) * 0.07 + pow(mm, 140.0) * 0.18;
    float disc = smoothstep(0.99960, 0.99980, mm);
    vec2 mq = vec2(d.x + d.z * 0.7, d.y * 2.4 + d.x * 0.5) * 30.0;
    float mott = 0.80 + 0.20 * (0.62 * noise(mq + 3.0) + 0.38 * noise(mq * 2.1 + 7.0));
    col += vec3(0.42, 0.56, 1.0) * halo * uMoon;
    col += vec3(0.88, 0.93, 1.0) * disc * mott * 1.34 * uMoon;
  }

  // Below the horizon: melt into the cloud sea haze.
  float below = smoothstep(0.012, -0.045, y);
  col = mix(col, uBelow, below);

  // Fine dithering against banding in the gradient.
  float n = hash21(gl_FragCoord.xy * 0.71 + fract(uTime) * 7.0);
  col += (n - 0.5) * 0.006;

  gl_FragColor = vec4(max(col, 0.0), 1.0);
}`;

const SEA_VERT = /* glsl */`
varying vec3 vWorld;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const SEA_FRAG = /* glsl */`
uniform vec3 uShadow, uLit, uRim, uDeep, uHaze, uSunDir;
uniform float uTime;
varying vec3 vWorld;

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.7);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm4(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) {
    s += a * noise(p);
    p = p * 2.04 + vec2(13.7, 7.1);
    a *= 0.5;
  }
  return s / 0.9375;
}
float heightField(vec2 p) {
  vec2 drift = vec2(uTime * 0.012, uTime * 0.004);
  vec2 q = p * 0.0068 + drift;
  vec2 w = vec2(fbm4(q * 0.75 + vec2(1.3, 5.1)), fbm4(q * 0.75 + vec2(7.7, 9.2))) - 0.5;
  q += w * 0.9;
  float base = fbm4(q * 1.15 + vec2(2.2, 0.4));
  float det = fbm4(q * 2.6 + vec2(4.0, 8.0));
  // rounded billows: smoothstep lifts the puff tops out of the field
  float billow = smoothstep(0.30, 0.74, base * 0.84 + det * 0.16);
  return billow * 0.8 + det * 0.2;
}
void main() {
  vec2 p = vWorld.xz;
  float h = heightField(p);
  float hx = heightField(p + vec2(8.0, 0.0));
  float hz = heightField(p + vec2(0.0, 8.0));
  vec3 n = normalize(vec3((h - hx) * 12.0, 1.0, (h - hz) * 12.0));
  float ndl = dot(n, uSunDir);
  float diff = clamp(ndl * 1.15 + 0.34, 0.0, 1.0);
  float shade = smoothstep(0.26, 0.86, diff);
  float trough = 1.0 - smoothstep(0.24, 0.5, h);
  float crest = smoothstep(0.58, 0.86, h);

  vec3 c = mix(uDeep, uShadow, smoothstep(0.05, 0.5, diff));
  c = mix(c, uLit, shade);
  c = mix(c, uDeep, trough * 0.42);
  c = mix(c, uLit * 1.03, crest * (0.12 + 0.5 * shade));
  c += uRim * pow(max(ndl, 0.0), 2.2) * (0.22 + crest * 0.34);

  float dist = distance(vWorld, cameraPosition);
  // soft sheen toward the sun, suppressed with distance so it never bands across the horizon
  vec3 v = normalize(cameraPosition - vWorld);
  float sheen = pow(clamp(dot(v, reflect(-uSunDir, n)), 0.0, 1.0), 7.0);
  c += uRim * sheen * 0.14 * (1.0 - smoothstep(50.0, 240.0, dist));

  // subtle macro variation
  float macro = fbm4(p * 0.0045 + vec2(3.3, 8.1));
  c *= 0.9 + macro * 0.22;

  // melt into horizon haze with distance
  float haze = 1.0 - exp(-max(dist - 80.0, 0.0) * 0.0024);
  haze = clamp(haze + smoothstep(380.0, 700.0, dist), 0.0, 1.0);
  c = mix(c, uHaze, haze);

  float n2 = hash21(gl_FragCoord.xy * 0.7 + fract(uTime) * 3.0);
  c += (n2 - 0.5) * 0.006;
  gl_FragColor = vec4(max(c, 0.0), 1.0);
}`;

const ENV_VERT = /* glsl */`
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const ENV_FRAG = /* glsl */`
uniform vec3 uTop, uMid, uHorizon, uBelow, uCloudLit, uCloudShadow, uSea, uSunColor, uSunDir;
uniform float uGlow;
varying vec3 vDir;
void main() {
  vec3 d = normalize(vDir);
  float y = d.y;
  vec3 c = mix(uHorizon, uMid, smoothstep(0.0, 0.24, y));
  c = mix(c, uTop, smoothstep(0.14, 0.75, y));
  // cloud sea bounce below the horizon
  float low = smoothstep(0.02, -0.35, y);
  vec3 lowCol = mix(uSea, uHorizon, 0.3 * smoothstep(0.0, -0.12, y));
  c = mix(c, lowCol, low);
  float mu = max(dot(d, uSunDir), 0.0);
  c += uSunColor * uGlow * (pow(mu, 4.0) * 0.35 + pow(mu, 24.0) * 0.9 + pow(mu, 180.0) * 2.5);
  c += uSunColor * smoothstep(0.9995, 0.9998, mu) * 12.0;
  gl_FragColor = vec4(c, 1.0);
}`;

export class Atmosphere {
  constructor(renderer, scene, { mats, cloudMat, bloom, onApply }) {
    this.renderer = renderer;
    this.scene = scene;
    this.bloom = bloom;
    this.onApply = onApply;
    this.time = 0;

    this.skyUniforms = {
      uTop: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uHorizon: { value: new THREE.Color() },
      uBelow: { value: new THREE.Color() }, uSunColor: { value: new THREE.Color() }, uSunDir: { value: new THREE.Vector3() },
      uCloudLit: { value: new THREE.Color() }, uCloudShadow: { value: new THREE.Color() },
      uTime: { value: 0 }, uStarOpacity: { value: 0 }, uGlow: { value: 1 }, uCloudCover: { value: 0.8 },
      uDisk: { value: 6 }, uHaze: { value: 1 },
      uMoonDir: { value: new THREE.Vector3(0, 1, 0) }, uMoon: { value: 0 },
    };
    const skyMat = new THREE.ShaderMaterial({
      uniforms: this.skyUniforms, vertexShader: SKY_VERT, fragmentShader: SKY_FRAG,
      side: THREE.BackSide, depthTest: false, depthWrite: false, fog: false,
    });
    this.skyMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), skyMat);
    this.skyMesh.scale.setScalar(500);
    this.skyMesh.frustumCulled = false;
    this.skyMesh.renderOrder = -1000;
    scene.add(this.skyMesh);

    this.seaUniforms = {
      uShadow: { value: new THREE.Color() }, uLit: { value: new THREE.Color() }, uRim: { value: new THREE.Color() },
      uDeep: { value: new THREE.Color() }, uHaze: { value: new THREE.Color() }, uSunDir: { value: new THREE.Vector3() },
      uTime: { value: 0 },
    };
    const seaGeo = new THREE.PlaneGeometry(1800, 1800, 1, 1);
    seaGeo.rotateX(-Math.PI / 2);
    const seaMat = new THREE.ShaderMaterial({
      uniforms: this.seaUniforms, vertexShader: SEA_VERT, fragmentShader: SEA_FRAG, depthWrite: true, fog: false,
    });
    this.seaMesh = new THREE.Mesh(seaGeo, seaMat);
    this.seaMesh.position.set(0, TERRAIN.cloudSeaY, 0);
    this.seaMesh.frustumCulled = false;
    this.seaMesh.renderOrder = -10;
    scene.add(this.seaMesh);

    // Lights
    this.sun = new THREE.DirectionalLight(0xffffff, 3);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera;
    sc.left = -82; sc.right = 82; sc.top = 82; sc.bottom = -82; sc.near = 20; sc.far = 380;
    this.sun.shadow.bias = -0.00035;
    this.sun.shadow.normalBias = 0.35;
    scene.add(this.sun);
    scene.add(this.sun.target);
    this.sun.target.position.set(0, 12, 0);

    this.fill = new THREE.DirectionalLight(0xffffff, 0.8);
    scene.add(this.fill);
    scene.add(this.fill.target);
    this.fill.target.position.set(0, 14, 0);

    this.hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1);
    scene.add(this.hemi);

    scene.fog = new THREE.FogExp2(0xf3a585, 0.00135);

    this.envTargets = {};
    this.envScenes = {};
    for (const name of MODE_ORDER) this.envTargets[name] = this._makeEnv(name);

    this.mats = mats;
    this.cloudMat = cloudMat;
    this.state = this._toState(PRESETS.golden);
    this.target = this.state;
    this.current = 'golden';
    this.transition = 0;
    this._from = null;
    this._to = null;
    this.apply();
  }

  _toState(p) {
    const s = {};
    for (const k in p) {
      if (p[k] instanceof THREE.Color) s[k] = p[k].clone();
      else if (p[k] instanceof THREE.Vector3) s[k] = p[k].clone();
      else s[k] = p[k];
    }
    return s;
  }

  _makeEnv(name) {
    const p = PRESETS[name];
    const envScene = new THREE.Scene();
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      uniforms: {
        uTop: { value: p.skyTop }, uMid: { value: p.skyMid }, uHorizon: { value: p.skyHorizon },
        uBelow: { value: p.skyBelow }, uCloudLit: { value: p.skyCloudLit }, uCloudShadow: { value: p.skyCloudShadow },
        uSea: { value: p.seaHaze }, uSunColor: { value: p.sunColor }, uSunDir: { value: p.sunDir }, uGlow: { value: p.skyGlow },
      },
      vertexShader: ENV_VERT, fragmentShader: ENV_FRAG,
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), mat);
    envScene.add(dome);
    const sunBall = new THREE.Mesh(new THREE.SphereGeometry(3.4, 12, 8), new THREE.MeshBasicMaterial({ color: p.sunColor.clone().multiplyScalar(16) }));
    sunBall.position.copy(p.sunDir).multiplyScalar(45);
    envScene.add(sunBall);
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const rt = pmrem.fromScene(envScene, 0.035, 0.1, 200);
    mat.dispose();
    dome.geometry.dispose();
    sunBall.geometry.dispose();
    sunBall.material.dispose();
    pmrem.dispose();
    return rt;
  }

  setMode(name, immediate = false) {
    if (!PRESETS[name] || name === this.current && !this._to) return;
    this.current = name;
    this._to = this._toState(PRESETS[name]);
    if (immediate) {
      this.state = this._to;
      this._from = null; this._to = null; this.transition = 1;
      this.apply();
    } else {
      this._from = this._toState(this.state);
      this.transition = 0;
    }
  }

  update(dt, transitionDt = dt) {
    this.time += dt;
    let changed = false;
    if (this._from && this._to) {
      this.transition = Math.min(1, this.transition + transitionDt / 2.2);
      const t = this.transition;
      const e = t * t * (3 - 2 * t);
      for (const k in this._to) {
        const a = this._from[k], b = this._to[k];
        if (b instanceof THREE.Color) this.state[k].copy(a).lerp(b, e);
        else if (b instanceof THREE.Vector3) this.state[k].copy(a).lerp(b, e).normalize();
        else this.state[k] = a + (b - a) * e;
      }
      changed = true;
      if (t >= 1) {
        this.state = this._to;
        this._from = null; this._to = null;
        changed = false;
        this.apply();
      }
    }
    if (changed || this.alwaysApply) this.apply();
    this.skyUniforms.uTime.value = this.time;
    this.seaUniforms.uTime.value = this.time;
  }

  apply() {
    const s = this.state;
    const sk = this.skyUniforms, se = this.seaUniforms;
    sk.uTop.value.copy(s.skyTop); sk.uMid.value.copy(s.skyMid); sk.uHorizon.value.copy(s.skyHorizon);
    sk.uBelow.value.copy(s.skyBelow); sk.uSunColor.value.copy(s.skySun); sk.uSunDir.value.copy(s.sunDir);
    sk.uCloudLit.value.copy(s.skyCloudLit); sk.uCloudShadow.value.copy(s.skyCloudShadow);
    sk.uStarOpacity.value = s.starOpacity; sk.uGlow.value = s.skyGlow; sk.uCloudCover.value = s.cloudCover;
    sk.uDisk.value = s.sunDisk; sk.uHaze.value = s.skyHaze;
    sk.uMoonDir.value.copy(s.moonDir); sk.uMoon.value = s.moonAmount;

    se.uShadow.value.copy(s.seaShadow); se.uLit.value.copy(s.seaLit); se.uRim.value.copy(s.seaRim);
    se.uDeep.value.copy(s.seaDeep); se.uHaze.value.copy(s.seaHaze); se.uSunDir.value.copy(s.sunDir);

    this.sun.color.copy(s.sunColor);
    this.sun.intensity = s.sunIntensity;
    this.sun.position.copy(s.sunDir).multiplyScalar(190).add(this.sun.target.position);
    this.fill.color.copy(s.fillColor);
    this.fill.intensity = s.fillIntensity;
    this.fill.position.copy(s.fillDir).multiplyScalar(140).add(this.fill.target.position);
    this.hemi.color.copy(s.hemiSky);
    this.hemi.groundColor.copy(s.hemiGround);
    this.hemi.intensity = s.hemiIntensity;

    this.scene.fog.color.copy(s.fogColor);
    this.scene.fog.density = s.fogDensity;
    this.scene.environment = this.envTargets[this.current]?.texture || null;
    this.scene.environmentIntensity = s.envIntensity;
    this.renderer.toneMappingExposure = s.exposure;

    if (this.bloom) {
      this.bloom.strength = s.bloomStrength;
      this.bloom.radius = s.bloomRadius;
      this.bloom.threshold = s.bloomThreshold;
    }
    if (this.mats) this.mats.emissive.color.setRGB(s.windowBoost, s.windowBoost, s.windowBoost);
    if (this.cloudMat) {
      this.cloudMat.emissive.copy(s.cloudEmissive);
      this.cloudMat.emissiveIntensity = s.cloudEmissiveIntensity;
    }
    if (this.onApply) this.onApply(s);
  }
}
