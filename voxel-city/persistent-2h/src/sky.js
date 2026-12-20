import * as THREE from 'three';
import { makeCloudTexture, makeNoiseTexture, mulberry32, TAU, VoxelBatch } from './utils.js';

/** Direction of the visible sun low on the horizon (left of the opening shot). */
export const SUN_VISUAL_DIR = new THREE.Vector3(-0.6, 0.09, 0.64).normalize();
/** Direction used for scene lighting (a little higher for readable modelling). */
export const SUN_LIGHT_DIR = new THREE.Vector3(-0.56, 0.42, 0.6).normalize();

export const SKY_COLORS = {
  zenith: 0x111033,
  upper: 0x352b82,
  mid: 0xb1497f,
  horizon: 0xff9a6b,
  glow: 0xffb46b,
  below: 0xf2948e,
  sun: 0xfff0c8,
};

const skyVertex = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vDir = wp.xyz;
    vec4 clip = projectionMatrix * viewMatrix * wp;
    gl_Position = clip.xyww; // pin to the far plane
  }
`;

const skyFragment = /* glsl */ `
  precision highp float;
  uniform vec3 uSunDir;
  uniform vec3 uZenith;
  uniform vec3 uUpper;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform vec3 uGlow;
  uniform vec3 uBelow;
  uniform vec3 uLit;
  uniform vec3 uSunColor;
  uniform sampler2D uNoise;
  uniform float uTime;
  varying vec3 vDir;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 345.45));
    p += dot(p, p + 34.345);
    return fract(p.x * p.y);
  }

  void main() {
    vec3 d = normalize(vDir);
    float h = d.y;

    float sd = max(dot(d, uSunDir), 0.0);
    vec2 dh = normalize(d.xz + vec2(1e-5));
    vec2 sh = normalize(uSunDir.xz);
    float az = max(dot(dh, sh), 0.0);

    // Shared horizon haze with the cloud-sea shader (keeps the horizon seamless).
    vec3 haze = mix(uBelow, uGlow, pow(az, 4.0) * 0.88);
    haze = mix(haze, uLit, 0.12);

    vec3 col = haze;
    if (h > 0.0) {
      vec3 band = mix(uHorizon, uGlow, pow(az, 4.0) * 0.45);
      col = mix(haze, band, smoothstep(0.0, 0.045, h));
      col = mix(col, uMid, smoothstep(0.02, 0.18, h));
      col = mix(col, uUpper, smoothstep(0.14, 0.44, h));
      col = mix(col, uZenith, smoothstep(0.4, 0.98, h));
      // warm horizon glow hugging the sun side
      col += uGlow * pow(az, 5.0) * exp(-h * 12.0) * 0.35;
    }

    // High cirrus streaks projected onto the dome.
    vec2 p = d.xz / (abs(d.y) + 0.24);
    vec2 wind = vec2(uTime * 0.0022, uTime * 0.0007);
    float n1 = texture2D(uNoise, p * vec2(0.085, 0.24) + wind).r;
    float n2 = texture2D(uNoise, p * vec2(0.20, 0.55) + wind * 1.7 + 0.31).g;
    float n3 = texture2D(uNoise, p * vec2(0.32, 1.1) - wind * 0.8 + 0.63).b;
    float cirrus = smoothstep(0.52, 0.84, n1 * 0.58 + n2 * 0.30 + n3 * 0.12);
    cirrus *= smoothstep(0.015, 0.16, h) * (1.0 - smoothstep(0.48, 0.95, h));
    vec3 cirrusCol = mix(vec3(0.62, 0.26, 0.50), vec3(1.25, 0.68, 0.48), pow(az, 2.0));
    cirrusCol += uSunColor * pow(sd, 6.0) * 0.9;
    col = mix(col, cirrusCol, cirrus * 0.55);

    // A sparse scatter of early stars near the zenith.
    vec2 suv = d.xz / (d.y + 0.35) * 42.0;
    vec2 cell = floor(suv);
    vec2 f = fract(suv) - 0.5;
    float rnd = hash21(cell);
    float twinkle = 0.65 + 0.35 * sin(uTime * (1.5 + rnd * 3.0) + rnd * 40.0);
    float star = step(0.965, rnd) * smoothstep(0.24, 0.02, length(f));
    star *= smoothstep(0.30, 0.72, h) * twinkle;
    col += vec3(0.75, 0.82, 1.25) * star * 1.4;

    // The sun: bright core, wide bloom-friendly halo, low warm scatter.
    float disc = smoothstep(0.99962, 0.99986, sd);
    float halo = pow(sd, 260.0) * 0.8 + pow(sd, 26.0) * 0.32;
    col += uSunColor * (disc * 10.0 + halo * 1.7 + pow(sd, 5.0) * 0.24);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const seaVertex = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorld = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const seaFragment = /* glsl */ `
  precision highp float;
  uniform sampler2D uNoise;
  uniform float uTime;
  uniform vec3 uSunDir;
  uniform vec3 uDeep;
  uniform vec3 uShade;
  uniform vec3 uMid;
  uniform vec3 uLit;
  uniform vec3 uSunColor;
  uniform vec3 uBelow;
  uniform vec3 uGlow;
  varying vec3 vWorld;

  void main() {
    vec2 p = vWorld.xz;
    float t = uTime;
    vec2 q = p * 0.0048 + vec2(t * 0.0036, t * 0.0013);
    float warp = texture2D(uNoise, q * 0.52 + vec2(0.17, 0.41)).r;
    vec2 qw = q + (warp - 0.5) * 0.2;
    vec2 drift = vec2(t * 0.0016, t * 0.0005);

    float a = texture2D(uNoise, qw + drift).r;
    float b = texture2D(uNoise, qw * 1.9 + vec2(0.31, 0.57) + drift * 1.7).g;
    float c = texture2D(uNoise, qw * 3.7 + vec2(0.77, 0.19) + drift * 2.2).b;
    float n = a * 0.69 + b * 0.25 + c * 0.06;

    // Probe density toward the sun to fake a sunlit billow side.
    vec2 sunH = normalize(uSunDir.xz);
    vec2 off = sunH * 0.06;
    vec2 q2 = qw + off;
    float a2 = texture2D(uNoise, q2 + drift).r;
    float b2 = texture2D(uNoise, q2 * 1.9 + vec2(0.31, 0.57) + drift * 1.7).g;
    float n2 = a2 * 0.69 + b2 * 0.25 + c * 0.06;

    float light = clamp((n - n2) * 14.0 + 0.53, 0.0, 1.0);
    float billow = smoothstep(0.22, 0.8, n);
    float fine = texture2D(uNoise, qw * 3.3 + vec2(0.12, 0.66) + drift * 1.8).a;
    float crest = billow * (0.76 + fine * 0.24);

    vec3 col = mix(uDeep, uShade, smoothstep(0.10, 0.46, light + (1.0 - billow) * 0.16));
    col = mix(col, uMid, smoothstep(0.34, 0.7, light));
    col = mix(col, uLit, smoothstep(0.58, 0.95, light) * crest);
    col = mix(uDeep, col, 0.24 + 0.76 * smoothstep(0.14, 0.64, billow));
    col += uSunColor * pow(light, 5.0) * crest * 0.36;

    vec3 viewVec = vWorld - cameraPosition;
    float dist = length(viewVec);
    vec2 vd = normalize(viewVec.xz + vec2(1e-5));
    float az = max(dot(vd, sunH), 0.0);
    vec3 haze = mix(uBelow, uGlow, pow(az, 4.0) * 0.88);
    haze = mix(haze, uLit, 0.12);
    // Keep some cloud texture until far out, then ease into the exact sky haze colour.
    float fogF = smoothstep(360.0, 1480.0, dist);
    col = mix(col, haze, fogF);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createSky(scene, { quality = 'high' } = {}) {
  const noise = makeNoiseTexture(256);
  const group = new THREE.Group();
  group.name = 'sky';

  const sunDir = SUN_VISUAL_DIR.clone();
  const col = (hex) => new THREE.Color(hex);

  // --- Sky dome -----------------------------------------------------------
  const skyMat = new THREE.ShaderMaterial({
    vertexShader: skyVertex,
    fragmentShader: skyFragment,
    uniforms: {
      uSunDir: { value: sunDir },
      uZenith: { value: col(SKY_COLORS.zenith) },
      uUpper: { value: col(SKY_COLORS.upper) },
      uMid: { value: col(SKY_COLORS.mid) },
      uHorizon: { value: col(SKY_COLORS.horizon) },
      uGlow: { value: col(SKY_COLORS.glow) },
      uBelow: { value: col(SKY_COLORS.below) },
      uLit: { value: new THREE.Color(0xffd9b4) },
      uSunColor: { value: col(SKY_COLORS.sun) },
      uNoise: { value: noise },
      uTime: { value: 0 },
    },
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1300, 48, 24), skyMat);
  dome.frustumCulled = false;
  dome.renderOrder = -50;
  group.add(dome);

  // --- Cloud sea ----------------------------------------------------------
  const seaMat = new THREE.ShaderMaterial({
    vertexShader: seaVertex,
    fragmentShader: seaFragment,
    uniforms: {
      uNoise: { value: noise },
      uTime: { value: 0 },
      uSunDir: { value: sunDir },
      uDeep: { value: new THREE.Color(0x2d2a66) },
      uShade: { value: new THREE.Color(0x5b4d9c) },
      uMid: { value: new THREE.Color(0xb56da4) },
      uLit: { value: new THREE.Color(0xffd6ad) },
      uSunColor: { value: new THREE.Color(0xffd49a) },
      uBelow: { value: new THREE.Color(SKY_COLORS.below) },
      uGlow: { value: new THREE.Color(SKY_COLORS.glow) },
    },
    fog: false,
    depthWrite: true,
  });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(3600, 3600, 1, 1), seaMat);
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = -31;
  sea.name = 'cloud-sea';
  group.add(sea);

  // --- Billboard cloud banks ----------------------------------------------
  const cloudTextures = [
    makeCloudTexture(7, 0),
    makeCloudTexture(13, 1),
    makeCloudTexture(29, 2),
    makeCloudTexture(41, 3),
  ];
  const rng = mulberry32(90210);
  const drifters = [];
  const cloudRoot = new THREE.Group();
  cloudRoot.name = 'cloud-banks';
  group.add(cloudRoot);
  const WRAP = 620;

  const addSprite = (cfg) => {
    const mat = new THREE.SpriteMaterial({
      map: cloudTextures[cfg.tex],
      color: new THREE.Color(cfg.tint || 0xffffff),
      transparent: true,
      opacity: cfg.opacity,
      depthWrite: false,
      fog: true,
      rotation: cfg.rotation || 0,
      toneMapped: true,
    });
    const sp = new THREE.Sprite(mat);
    sp.center.set(0.5, 0.42);
    sp.scale.set(cfg.sx, cfg.sy, 1);
    sp.position.set(cfg.x, cfg.y, cfg.z);
    sp.renderOrder = cfg.renderOrder ?? 2;
    cloudRoot.add(sp);
    drifters.push({
      obj: sp,
      baseX: cfg.x,
      z: cfg.z,
      y: cfg.y,
      speed: cfg.speed,
      bob: cfg.bob || 0,
      phase: cfg.phase || 0,
      wrap: cfg.wrap !== false,
    });
    return sp;
  };

  // Low cloud floor below and around the islands.
  for (let i = 0; i < 38; i++) {
    const a = rng() * TAU;
    const r = 28 + Math.pow(rng(), 0.72) * 230;
    const x = Math.cos(a) * r * 1.15;
    const z = Math.sin(a) * r;
    const sx = rng.range(68, 138) * (0.75 + r / 380);
    const sy = sx * rng.range(0.32, 0.45);
    const y = rng.range(-24, -12) + (r < 60 ? -2 : 0);
    addSprite({
      tex: i % 4,
      x,
      y,
      z,
      sx,
      sy,
      opacity: rng.range(0.62, 0.9),
      tint: i % 3 === 0 ? 0xffe6d8 : i % 3 === 1 ? 0xf3dcf0 : 0xffffff,
      speed: rng.range(0.6, 1.8) * (i % 5 === 0 ? -1 : 1),
      bob: rng.range(0.3, 0.8),
      phase: rng() * TAU,
      rotation: rng.range(-0.08, 0.08),
    });
  }

  // Mid-level clouds hugging the outer islands. They start clear of the city centre.
  for (let i = 0; i < 22; i++) {
    const a = rng() * TAU;
    const r = rng.range(78, 170);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const sx = rng.range(42, 86);
    const sy = sx * rng.range(0.28, 0.36);
    addSprite({
      tex: (i + 1) % 4,
      x,
      y: rng.range(-15, 1.5),
      z,
      sx,
      sy,
      opacity: rng.range(0.34, 0.62),
      tint: i % 2 ? 0xffe9dc : 0xf8def0,
      speed: rng.range(1.2, 2.8),
      bob: rng.range(0.5, 1.3),
      phase: rng() * TAU,
      rotation: rng.range(-0.1, 0.1),
      wrap: false,
    });
  }

  // High, thin wisps for depth in the upper sky.
  for (let i = 0; i < 11; i++) {
    const a = rng() * TAU;
    const r = rng.range(235, 370);
    const sx = rng.range(160, 270);
    addSprite({
      tex: (i + 2) % 4,
      x: Math.cos(a) * r,
      y: rng.range(58, 112),
      z: Math.sin(a) * r,
      sx,
      sy: sx * rng.range(0.2, 0.3),
      opacity: rng.range(0.14, 0.28),
      tint: i % 2 ? 0xffd9cf : 0xe9d2f5,
      speed: rng.range(0.5, 1.2) * rng.sign(),
      bob: rng.range(0.3, 0.8),
      phase: rng() * TAU,
      rotation: rng.range(-0.16, 0.16),
      wrap: false,
      renderOrder: 1,
    });
  }

  // Two soft foreground veils near the bottom corners of the opening framing.
  addSprite({
    tex: 0, x: 66, y: -7, z: 116, sx: 150, sy: 52, opacity: 0.34, tint: 0xffe2d2,
    speed: 1.4, bob: 0.8, phase: 0.4, wrap: false, rotation: -0.05,
  });
  addSprite({
    tex: 2, x: -108, y: 4, z: 86, sx: 140, sy: 48, opacity: 0.28, tint: 0xffdccb,
    speed: 1.0, bob: 0.6, phase: 2.1, wrap: false, rotation: 0.06,
  });

  // --- Small voxel cloudlets (lit, slowly drifting) -----------------------
  const voxelClouds = [];
  const cloudDefs = [
    { x: -19, y: -23, z: 47, sx: 4, sy: 2, sz: 3, seed: 3, amp: 3.5, speed: 0.010 },
    { x: 63, y: -21, z: -11, sx: 4, sy: 2, sz: 2, seed: 5, amp: 2.5, speed: -0.008 },
    { x: -72, y: -20, z: 6, sx: 4, sy: 2, sz: 3, seed: 8, amp: 2.0, speed: 0.007 },
    { x: 8, y: -20, z: 57, sx: 3, sy: 2, sz: 2, seed: 13, amp: 3.0, speed: -0.009 },
    { x: 22, y: 27, z: -68, sx: 4, sy: 2, sz: 3, seed: 21, amp: 2.0, speed: 0.006 },
    { x: 94, y: 3, z: 28, sx: 4, sy: 2, sz: 2, seed: 34, amp: 2.5, speed: -0.006 },
  ];
  const cloudMats = {
    top: new THREE.Color(0xfff2df),
    warm: new THREE.Color(0xffdcc8),
    shade: new THREE.Color(0xdba6c8),
    cool: new THREE.Color(0xa392d2),
  };
  for (const def of cloudDefs) {
    const crng = mulberry32(def.seed * 131 + 9);
    const batch = new VoxelBatch();
    const c = new THREE.Color();
    const cell = 1.42;
    const rxs = def.sx + 0.35, rys = def.sy + 0.6, rzs = def.sz + 0.35;
    for (let ix = -def.sx - 1; ix <= def.sx + 1; ix++) {
      for (let iz = -def.sz - 1; iz <= def.sz + 1; iz++) {
        for (let iy = -def.sy; iy <= def.sy; iy++) {
          const nx = ix / rxs, ny = iy / rys, nz = iz / rzs;
          // lobed silhouette: offset the ellipsoid by a couple of cosine lobes
          const ang = Math.atan2(iz + 0.3 * ix, ix + 0.2 * iz);
          const lobe = 1.0 + 0.1 * Math.cos(ang * 2.0 + def.seed) + 0.07 * Math.cos(ang * 3.0 - def.seed * 0.7);
          const rr = Math.sqrt(nx * nx + ny * ny * 1.05 + nz * nz) / lobe;
          if (rr > 1.0) continue;
          if (rr > 0.86 && crng.chance(0.28)) continue;
          // flat-ish bottoms, puffy crowns
          if (iy === -def.sy && rr > 0.62 && crng.chance(0.55)) continue;
          const size = cell * crng.range(0.9, 1.0);
          if (iy === def.sy) c.copy(cloudMats.top);
          else if (ny > 0.18) c.copy(crng.chance(0.55) ? cloudMats.top : cloudMats.warm);
          else if (ny > -0.25) c.copy(crng.chance(0.6) ? cloudMats.warm : cloudMats.shade);
          else c.copy(crng.chance(0.55) ? cloudMats.shade : cloudMats.cool);
          c.offsetHSL(crng.range(-0.01, 0.01), crng.range(-0.02, 0.02), crng.range(-0.03, 0.03));
          batch.add(ix * cell + crng.range(-0.05, 0.05), iy * cell * 0.88 + crng.range(-0.04, 0.04), iz * cell + crng.range(-0.05, 0.05), size, cell * 0.86, size, c.clone());
        }
      }
    }
    const mesh = batch.build(scene.userData.solidMat, { ao: true, castShadow: false, receiveShadow: false, name: 'voxel-cloud' });
    mesh.position.set(def.x, def.y, def.z);
    group.add(mesh);
    voxelClouds.push({ mesh, ...def, phase: crng() * TAU });
  }

  scene.add(group);

  function update(time, dt) {
    skyMat.uniforms.uTime.value = time;
    seaMat.uniforms.uTime.value = time;
    for (const d of drifters) {
      let x = d.baseX + time * d.speed;
      if (d.wrap) {
        x = ((((x + WRAP / 2) % WRAP) + WRAP) % WRAP) - WRAP / 2;
      }
      d.obj.position.x = x;
      if (d.bob) d.obj.position.y = d.y + Math.sin(time * 0.16 + d.phase) * d.bob;
    }
    for (const c of voxelClouds) {
      c.mesh.position.x = c.x + Math.sin(time * 0.045 + c.phase) * c.amp + time * c.speed * 34.0;
      c.mesh.position.y = c.y + Math.sin(time * 0.21 + c.phase) * 0.7;
    }
  }

  return { group, dome, sea, update, noise, cloudTextures };
}
