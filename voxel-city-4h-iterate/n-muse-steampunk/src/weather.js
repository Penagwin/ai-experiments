import * as THREE from 'three';
import { clamp, lerp, smoothstep, mulberry32 } from './utils.js';
import { bus } from './state.js';

// buildWeather(ctx, state, camera)
// ctx is the createScene() return value ({ scene, camera, controls, lights,
// sky, skyUniforms, ... }). `camera` is accepted for callers that still pass
// it; the controls target on ctx is preferred for rain placement.
// animate(dt, t) receives an already-scaled dt (speed / pause applied by the
// caller), so day time advances by dt / state.dayLength with no extra speed
// multiplier. No per-frame allocation: all temps, cluster/rain/lightning
// buffers are preallocated once here.

const WEATHER_PRESETS = {
  clear: {
    fogDensity: 0.0038, fogColor: 0xd8c9a8, cloudOpacity: 0.55, cloudDensity: 0.55,
    windSpeed: 3, sunFactor: 1.0, grey: 0.0, ambient: 1.0, rainOpacity: 0,
  },
  overcast: {
    fogDensity: 0.0065, fogColor: 0xbfb9ad, cloudOpacity: 0.85, cloudDensity: 0.85,
    windSpeed: 5, sunFactor: 0.45, grey: 0.45, ambient: 1.05, rainOpacity: 0,
  },
  rain: {
    fogDensity: 0.0095, fogColor: 0x8f9aa3, cloudOpacity: 0.92, cloudDensity: 1.0,
    windSpeed: 7, sunFactor: 0.3, grey: 0.6, ambient: 1.0, rainOpacity: 0.6,
  },
  storm: {
    fogDensity: 0.0125, fogColor: 0x6f7d88, cloudOpacity: 0.96, cloudDensity: 1.0,
    windSpeed: 12, sunFactor: 0.2, grey: 0.7, ambient: 0.9, rainOpacity: 0.85,
  },
};

const CLOUD_CLUSTERS = 28;
const CLOUD_PUFFS_PER_CLUSTER = 5; // 28 * 5 = 140 instances
const CLOUD_HALF_EXTENT = 350; // 700-wide wrap box in x/z
const CLOUD_Y_MIN = 30;
const CLOUD_Y_SPAN = 220; // y in [30, 250]

const RAIN_COUNT = 3000;
const RAIN_HALF_X = 45;
const RAIN_HALF_Y = 40;
const RAIN_HALF_Z = 45;

const BOLT_POINTS = 14;
const SUN_DISTANCE = 280;

const DAY_TOP = 0x4a7fb5, DAY_HORIZON = 0xe8d9b0, DAY_BOTTOM = 0x9a8f7d;
const NIGHT_TOP = 0x0b1526, NIGHT_HORIZON = 0x1d2a42, NIGHT_BOTTOM = 0x0a0d12;
const SKY_GREY = 0xb9c0c6, NIGHT_FOG = 0x141c2a;
const SUN_NOON = 0xfff2d0, SUN_DUSK = 0xff9a4a, SUN_NIGHT = 0x39507a;

const isRainy = (name) => name === 'rain' || name === 'storm';

export function buildWeather(ctx, state, camera) {
  const scene = ctx?.scene ?? ctx ?? null;
  const cameraRef = camera ?? ctx?.camera ?? null;
  const controls = ctx?.controls ?? null;
  const lights = ctx?.lights ?? {};
  const sun = lights.sun ?? null;
  const hemi = lights.hemi ?? null;
  const fill = lights.fill ?? null;
  const skyUniforms = ctx?.skyUniforms ?? null;
  if (scene && !scene.fog) scene.fog = new THREE.FogExp2(0xd8c9a8, 0.0038);

  const st = state ?? { time: 0.32, dayLength: 180, weather: 'clear' };
  const rng = mulberry32(20241221);

  // Preallocated temps — reused by every animate() call.
  const _sunDir = new THREE.Vector3();
  const _sunPos = new THREE.Vector3();
  const _rainCenter = new THREE.Vector3(0, 18, 0);
  const _pos = new THREE.Vector3();
  const _scale = new THREE.Vector3();
  const _euler = new THREE.Euler();
  const _quat = new THREE.Quaternion();
  const _matrix = new THREE.Matrix4();
  const _sunColor = new THREE.Color();
  const _c1 = new THREE.Color();
  const _c2 = new THREE.Color();
  const _c3 = new THREE.Color();
  const _shade = new THREE.Color();

  const wind = new THREE.Vector3();
  const targetWind = new THREE.Vector3();
  const windDir = new THREE.Vector3(0.85, 0, 0.45).normalize();

  let currentDensity = 0.0038;
  let currentCloudOpacity = 0.55;
  let currentCloudDensity = 0.55;
  let currentRainOpacity = 0;
  let targetDensity = 0.0038;
  let targetCloudOpacity = 0.55;
  let targetCloudDensity = 0.55;
  let targetRainOpacity = 0;
  const currentFogColor = new THREE.Color(0xd8c9a8);
  const targetFogColor = new THREE.Color(0xd8c9a8);

  const group = new THREE.Group();
  group.name = 'weather';

  // ---- Clouds: 140 icosahedron puffs grouped into 28 drifting clusters ----
  const clusters = [];
  const cloudMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 1, metalness: 0,
    transparent: true, opacity: currentCloudOpacity, flatShading: true, depthWrite: false,
  });
  const clouds = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(1, 1), cloudMaterial, CLOUD_CLUSTERS * CLOUD_PUFFS_PER_CLUSTER,
  );
  clouds.name = 'clouds';
  clouds.castShadow = false;
  clouds.receiveShadow = false;
  clouds.frustumCulled = false;
  for (let c = 0; c < CLOUD_CLUSTERS; c++) {
    const puffs = [];
    for (let p = 0; p < CLOUD_PUFFS_PER_CLUSTER; p++) {
      puffs.push({
        dx: (rng() * 2 - 1) * 7,
        dy: (rng() * 2 - 1) * 1.6,
        dz: (rng() * 2 - 1) * 6,
        ry: rng() * Math.PI * 2,
        sx: 4 + rng() * 6,
        sy: 1.6 + rng() * 2.2,
        sz: 4 + rng() * 5,
      });
      const shade = 0.82 + rng() * 0.18;
      clouds.setColorAt(c * CLOUD_PUFFS_PER_CLUSTER + p, _shade.setRGB(shade, shade, shade));
    }
    clusters.push({
      x: (rng() * 2 - 1) * CLOUD_HALF_EXTENT,
      baseY: CLOUD_Y_MIN + rng() * CLOUD_Y_SPAN,
      z: (rng() * 2 - 1) * CLOUD_HALF_EXTENT,
      phase: rng() * Math.PI * 2,
      puffs,
    });
  }
  clouds.instanceMatrix.needsUpdate = true;
  if (clouds.instanceColor) clouds.instanceColor.needsUpdate = true;
  group.add(clouds);

  // ---- Cloud sea: broad flat banks below the islands (y -12..-34) ----
  // Gives the city something to float in. Larger, flatter puffs drifting
  // more slowly than the sky clouds, always visible (denser in bad weather).
  const SEA_CLUSTERS = 18, SEA_PUFFS = 5;
  const seaClusters = [];
  const seaMaterial = new THREE.MeshStandardMaterial({
    color: 0xf4ede0, roughness: 1, metalness: 0,
    transparent: true, opacity: 0.88, flatShading: true, depthWrite: false,
  });
  const seaClouds = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), seaMaterial, SEA_CLUSTERS * SEA_PUFFS);
  seaClouds.name = 'seaClouds'; seaClouds.castShadow = false; seaClouds.receiveShadow = false; seaClouds.frustumCulled = false;
  for (let c = 0; c < SEA_CLUSTERS; c++) {
    const puffs = [];
    for (let p = 0; p < SEA_PUFFS; p++) {
      puffs.push({ dx: (rng() * 2 - 1) * 14, dy: (rng() * 2 - 1) * 2, dz: (rng() * 2 - 1) * 12, ry: rng() * Math.PI * 2, sx: 12 + rng() * 12, sy: 3 + rng() * 2.5, sz: 10 + rng() * 9 });
      const shade = 0.88 + rng() * 0.12;
      seaClouds.setColorAt(c * SEA_PUFFS + p, _shade.setRGB(shade, shade, shade));
    }
    seaClusters.push({ x: (rng() * 2 - 1) * CLOUD_HALF_EXTENT, baseY: -14 - rng() * 20, z: (rng() * 2 - 1) * CLOUD_HALF_EXTENT, phase: rng() * Math.PI * 2, puffs });
  }
  seaClouds.instanceMatrix.needsUpdate = true;
  if (seaClouds.instanceColor) seaClouds.instanceColor.needsUpdate = true;
  group.add(seaClouds);
  function updateSeaClouds(dt, t) {
    if (dt <= 0) return;
    for (let c = 0; c < SEA_CLUSTERS; c++) {
      const cl = seaClusters[c];
      cl.x += wind.x * dt * 0.6; cl.z += wind.z * dt * 0.6;
      if (cl.x > CLOUD_HALF_EXTENT) cl.x -= CLOUD_HALF_EXTENT * 2; else if (cl.x < -CLOUD_HALF_EXTENT) cl.x += CLOUD_HALF_EXTENT * 2;
      if (cl.z > CLOUD_HALF_EXTENT) cl.z -= CLOUD_HALF_EXTENT * 2; else if (cl.z < -CLOUD_HALF_EXTENT) cl.z += CLOUD_HALF_EXTENT * 2;
      const y = cl.baseY + Math.sin(t * 0.12 + cl.phase) * 1.2;
      for (let p = 0; p < SEA_PUFFS; p++) {
        const puff = cl.puffs[p];
        _pos.set(cl.x + puff.dx, y + puff.dy, cl.z + puff.dz);
        _quat.setFromEuler(_euler.set(0, puff.ry, 0));
        _scale.set(puff.sx, puff.sy, puff.sz);
        _matrix.compose(_pos, _quat, _scale);
        seaClouds.setMatrixAt(c * SEA_PUFFS + p, _matrix);
      }
    }
    seaClouds.instanceMatrix.needsUpdate = true;
  }

  // ---- Rain: 3000 recycled points in a box around the controls target ----
  function makeStreakTexture() {
    try {
      if (typeof document === 'undefined') return null;
      const canvas = document.createElement('canvas');
      canvas.width = 16; canvas.height = 64;
      const g = canvas.getContext('2d');
      const grad = g.createLinearGradient(0, 0, 0, 64);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.5, 'rgba(255,255,255,1)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grad;
      g.fillRect(6, 0, 4, 64);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    } catch { return null; }
  }
  const rainPositions = new Float32Array(RAIN_COUNT * 3);
  const rainSpeeds = new Float32Array(RAIN_COUNT);
  for (let i = 0; i < RAIN_COUNT; i++) rainSpeeds[i] = 55 + rng() * 20;
  const rainGeometry = new THREE.BufferGeometry();
  rainGeometry.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3).setUsage(THREE.DynamicDrawUsage));
  const rainMaterial = new THREE.PointsMaterial({
    color: 0xaac4dd, size: 1.8, sizeAttenuation: true, transparent: true,
    opacity: 0, depthWrite: false, map: makeStreakTexture(),
  });
  const rainPoints = new THREE.Points(rainGeometry, rainMaterial);
  rainPoints.name = 'rain';
  rainPoints.frustumCulled = false;
  rainPoints.visible = false;
  group.add(rainPoints);

  // ---- Lightning bolt: one jagged, preallocated Line, throttled ----
  const boltPositions = new Float32Array(BOLT_POINTS * 3);
  const boltGeometry = new THREE.BufferGeometry();
  boltGeometry.setAttribute('position', new THREE.BufferAttribute(boltPositions, 3).setUsage(THREE.DynamicDrawUsage));
  const bolt = new THREE.Line(boltGeometry, new THREE.LineBasicMaterial({
    color: 0xdff2ff, transparent: true, opacity: 0.95, depthWrite: false,
  }));
  bolt.name = 'lightning';
  bolt.frustumCulled = false;
  bolt.visible = false;
  group.add(bolt);
  const islandTargets = [
    new THREE.Vector3(0, 2, 0),
    new THREE.Vector3(95, -4, 20),
    new THREE.Vector3(-95, -2, -10),
    new THREE.Vector3(30, 0, 40),
    new THREE.Vector3(-35, 0, -35),
  ];
  let flashTime = 0;
  let flashDuration = 1;
  let nextFlash = 2 + rng() * 3;

  function getRainCenter() {
    if (controls?.target) _rainCenter.copy(controls.target);
    else if (cameraRef?.position) _rainCenter.copy(cameraRef.position);
    else _rainCenter.set(0, 18, 0);
    return _rainCenter;
  }

  function recenterRain() {
    const center = getRainCenter();
    for (let i = 0; i < RAIN_COUNT; i++) {
      const idx = i * 3;
      rainPositions[idx] = center.x + (rng() * 2 - 1) * RAIN_HALF_X;
      rainPositions[idx + 1] = center.y + (rng() * 2 - 1) * RAIN_HALF_Y;
      rainPositions[idx + 2] = center.z + (rng() * 2 - 1) * RAIN_HALF_Z;
    }
    rainGeometry.attributes.position.needsUpdate = true;
  }
  recenterRain();

  function updateCloudCount() {
    const visibleClusters = Math.max(1, Math.min(CLOUD_CLUSTERS, Math.round(CLOUD_CLUSTERS * currentCloudDensity)));
    clouds.count = visibleClusters * CLOUD_PUFFS_PER_CLUSTER;
  }

  function applyWeather(name, { emit = false, snap = false } = {}) {
    const preset = WEATHER_PRESETS[name];
    if (!preset) return false;
    st.weather = name;
    targetDensity = preset.fogDensity;
    targetFogColor.setHex(preset.fogColor);
    targetCloudOpacity = preset.cloudOpacity;
    targetCloudDensity = preset.cloudDensity;
    targetRainOpacity = preset.rainOpacity;
    targetWind.copy(windDir).multiplyScalar(preset.windSpeed);
    if (snap) {
      currentDensity = targetDensity;
      currentFogColor.copy(targetFogColor);
      currentCloudOpacity = targetCloudOpacity;
      currentCloudDensity = targetCloudDensity;
      currentRainOpacity = targetRainOpacity;
      wind.copy(targetWind);
      cloudMaterial.opacity = currentCloudOpacity;
      rainMaterial.opacity = currentRainOpacity;
      updateCloudCount();
    }
    rainPoints.visible = isRainy(name);
    if (isRainy(name)) recenterRain();
    if (name !== 'storm') { bolt.visible = false; flashTime = 0; }
    else nextFlash = 0.8 + rng() * 1.5;
    if (emit) bus.emit('weather-changed', { weather: name });
    return true;
  }

  function setWeather(name) {
    const ok = applyWeather(name, { emit: true, snap: true });
    if (ok) updateAtmosphere(0); // apply snapped fog / sky / lights immediately
    return ok;
  }

  function updateWind(dt) {
    if (dt <= 0) return;
    wind.lerp(targetWind, 1 - Math.exp(-1.5 * dt));
  }

  function updateAtmosphere(dt) {
    const frac = ((st.time % 1) + 1) % 1;
    // phi = 2π·frac − π/2: sunrise at 0.25, noon at 0.5, sunset at 0.75.
    const phi = frac * Math.PI * 2 - Math.PI / 2;
    _sunDir.set(Math.cos(phi), Math.sin(phi), 0.35).normalize();
    const dayness = smoothstep(-0.06, 0.32, _sunDir.y);
    const horizonFactor = 1 - clamp(Math.abs(_sunDir.y) / 0.35, 0, 1);
    const preset = WEATHER_PRESETS[st.weather] ?? WEATHER_PRESETS.clear;

    _sunColor.setHex(SUN_NIGHT).lerp(_c2.setHex(SUN_NOON), dayness)
      .lerp(_c3.setHex(SUN_DUSK), horizonFactor * 0.55 * clamp(dayness * 2, 0, 1));
    if (sun) {
      _sunPos.copy(_sunDir).multiplyScalar(SUN_DISTANCE);
      sun.position.copy(_sunPos);
      sun.color.copy(_sunColor);
      let intensity = lerp(0.04, 2.6, dayness) * preset.sunFactor;
      if (flashTime > 0) intensity += 2.4 * (flashTime / flashDuration);
      sun.intensity = intensity;
    }
    if (hemi) {
      hemi.intensity = lerp(0.16, 0.85, dayness) * preset.ambient;
      hemi.color.copy(_c1.setHex(0x2e4a72)).lerp(_c2.setHex(0xbfd4e6), dayness);
      if (hemi.groundColor) hemi.groundColor.copy(_c1.setHex(0x1c1a18)).lerp(_c2.setHex(0x8a6a4a), dayness);
    }
    if (fill) fill.intensity = lerp(0.04, 0.35, dayness) * (0.4 + 0.6 * preset.sunFactor);
    if (skyUniforms) {
      _c1.setHex(DAY_TOP).lerp(_c2.setHex(NIGHT_TOP), 1 - dayness).lerp(_c3.setHex(SKY_GREY), preset.grey * 0.55);
      skyUniforms.topColor.value.copy(_c1);
      _c1.setHex(DAY_HORIZON).lerp(_c2.setHex(NIGHT_HORIZON), 1 - dayness).lerp(_c3.setHex(SKY_GREY), preset.grey * 0.55);
      skyUniforms.horizonColor.value.copy(_c1);
      _c1.setHex(DAY_BOTTOM).lerp(_c2.setHex(NIGHT_BOTTOM), 1 - dayness).lerp(_c3.setHex(SKY_GREY), preset.grey * 0.55);
      skyUniforms.bottomColor.value.copy(_c1);
      skyUniforms.sunDirection.value.copy(_sunDir);
      if (skyUniforms.sunColor) skyUniforms.sunColor.value.copy(_sunColor);
    }
    if (dt > 0) {
      const f = 1 - Math.exp(-2.4 * dt);
      currentDensity += (targetDensity - currentDensity) * f;
      currentFogColor.lerp(targetFogColor, f);
      currentCloudOpacity += (targetCloudOpacity - currentCloudOpacity) * f;
      currentCloudDensity += (targetCloudDensity - currentCloudDensity) * f;
      currentRainOpacity += (targetRainOpacity - currentRainOpacity) * f;
    }
    if (scene?.fog) {
      _c1.copy(currentFogColor).lerp(_c2.setHex(NIGHT_FOG), (1 - dayness) * 0.7);
      scene.fog.color.copy(_c1);
      scene.fog.density = currentDensity * lerp(1.25, 1, dayness);
    }
    cloudMaterial.opacity = currentCloudOpacity;
    cloudMaterial.color.copy(_c1.setHex(0xffffff)).lerp(_c2.setHex(0x2c3644), (1 - dayness) * 0.65)
      .lerp(_c3.setHex(0xb8bfc4), preset.grey * 0.45);
    updateCloudCount();
    rainMaterial.opacity = currentRainOpacity;
  }

  function updateClouds(dt, t) {
    if (dt <= 0) return;
    const visibleClusters = Math.floor(clouds.count / CLOUD_PUFFS_PER_CLUSTER);
    for (let c = 0; c < visibleClusters; c++) {
      const cluster = clusters[c];
      cluster.x += wind.x * dt;
      cluster.z += wind.z * dt;
      if (cluster.x > CLOUD_HALF_EXTENT) cluster.x -= CLOUD_HALF_EXTENT * 2;
      else if (cluster.x < -CLOUD_HALF_EXTENT) cluster.x += CLOUD_HALF_EXTENT * 2;
      if (cluster.z > CLOUD_HALF_EXTENT) cluster.z -= CLOUD_HALF_EXTENT * 2;
      else if (cluster.z < -CLOUD_HALF_EXTENT) cluster.z += CLOUD_HALF_EXTENT * 2;
      const y = cluster.baseY + Math.sin(t * 0.25 + cluster.phase) * 1.4;
      for (let p = 0; p < CLOUD_PUFFS_PER_CLUSTER; p++) {
        const puff = cluster.puffs[p];
        _pos.set(cluster.x + puff.dx, y + puff.dy, cluster.z + puff.dz);
        _quat.setFromEuler(_euler.set(0, puff.ry, 0));
        _scale.set(puff.sx, puff.sy, puff.sz);
        _matrix.compose(_pos, _quat, _scale);
        clouds.setMatrixAt(c * CLOUD_PUFFS_PER_CLUSTER + p, _matrix);
      }
    }
    clouds.instanceMatrix.needsUpdate = true;
  }

  function updateRain(dt) {
    if (dt <= 0 || !rainPoints.visible) return;
    const center = getRainCenter();
    const top = center.y + RAIN_HALF_Y;
    const bottom = center.y - RAIN_HALF_Y;
    for (let i = 0; i < RAIN_COUNT; i++) {
      const idx = i * 3;
      let x = rainPositions[idx] + wind.x * dt * 0.6;
      let y = rainPositions[idx + 1] - rainSpeeds[i] * dt;
      let z = rainPositions[idx + 2] + wind.z * dt * 0.6;
      if (y < bottom) {
        y = top + rng() * 4;
        x = center.x + (rng() * 2 - 1) * RAIN_HALF_X;
        z = center.z + (rng() * 2 - 1) * RAIN_HALF_Z;
      }
      if (x < center.x - RAIN_HALF_X) x += RAIN_HALF_X * 2;
      else if (x > center.x + RAIN_HALF_X) x -= RAIN_HALF_X * 2;
      if (z < center.z - RAIN_HALF_Z) z += RAIN_HALF_Z * 2;
      else if (z > center.z + RAIN_HALF_Z) z -= RAIN_HALF_Z * 2;
      rainPositions[idx] = x;
      rainPositions[idx + 1] = y;
      rainPositions[idx + 2] = z;
    }
    rainGeometry.attributes.position.needsUpdate = true;
  }

  function triggerBolt() {
    const start = clusters[Math.floor(rng() * clusters.length)];
    const target = islandTargets[Math.floor(rng() * islandTargets.length)];
    const sx = start.x + (rng() * 2 - 1) * 10;
    const sy = start.baseY + 4;
    const sz = start.z + (rng() * 2 - 1) * 10;
    const ex = target.x + (rng() * 2 - 1) * 12;
    const ey = target.y + 1;
    const ez = target.z + (rng() * 2 - 1) * 12;
    for (let i = 0; i < BOLT_POINTS; i++) {
      const f = i / (BOLT_POINTS - 1);
      const bend = Math.sin(f * Math.PI);
      const idx = i * 3;
      boltPositions[idx] = lerp(sx, ex, f) + (rng() * 2 - 1) * 14 * bend;
      boltPositions[idx + 1] = lerp(sy, ey, f) + (rng() * 2 - 1) * 4 * bend;
      boltPositions[idx + 2] = lerp(sz, ez, f) + (rng() * 2 - 1) * 14 * bend;
    }
    boltGeometry.attributes.position.needsUpdate = true;
    bolt.visible = true;
    flashDuration = 0.14 + rng() * 0.1;
    flashTime = flashDuration;
    nextFlash = 1.8 + rng() * 4.2;
  }

  function updateLightning(dt) {
    if (st.weather !== 'storm') {
      if (bolt.visible) bolt.visible = false;
      flashTime = 0;
      nextFlash = 0.8 + rng() * 1.5;
      return;
    }
    if (dt <= 0) return;
    if (flashTime > 0) {
      flashTime -= dt;
      if (flashTime <= 0) { flashTime = 0; bolt.visible = false; }
      return;
    }
    nextFlash -= dt;
    if (nextFlash <= 0) triggerBolt();
  }

  let elapsed = 0;
  function animate(dt, t) {
    const d = Number.isFinite(dt) ? Math.max(0, dt) : 0;
    const time = Number.isFinite(t) ? t : elapsed;
    if (d > 0) {
      elapsed += d;
      const dayLength = st.dayLength > 0 ? st.dayLength : 180;
      st.time = (((st.time + d / dayLength) % 1) + 1) % 1;
    }
    updateWind(d);
    updateLightning(d);
    updateAtmosphere(d);
    updateClouds(d, time);
    updateSeaClouds(d, time);
    seaMaterial.opacity = 0.82 + 0.16 * (currentCloudDensity - 0.55) / 0.45;
    updateRain(d);
  }

  applyWeather(WEATHER_PRESETS[st.weather] ? st.weather : 'clear', { emit: false, snap: true });
  updateAtmosphere(0);
  if (scene) scene.add(group);

  return { group, animate, setWeather, clouds, seaClouds, wind, rainPoints, rain: rainPoints, lightning: bolt };
}
export default buildWeather;
