import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createSky } from './sky.js';
import { createCity } from './citygen.js';
import { createTrainSystem } from './train.js';
import { createLife } from './life.js';
import { clamp, lerp, smoothstep, glowSprite, canvasTexture } from './util.js';

const params = new URLSearchParams(location.search);
const app = document.getElementById('app');

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.07;
renderer.outputColorSpace = THREE.SRGBColorSpace;
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xbfe0ff, 250, 920);

const camera = new THREE.PerspectiveCamera(52, innerWidth / innerHeight, 0.5, 3000);
camera.position.set(76, 82, 170);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(-6, 4, -6);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxDistance = 900;
controls.minDistance = 6;
controls.maxPolarAngle = Math.PI * 0.62;
controls.autoRotateSpeed = 0.55;

// ---- Lights ----
const hemi = new THREE.HemisphereLight(0xbfe3ff, 0x8a7a5f, 0.9);
scene.add(hemi);
const sunLight = new THREE.DirectionalLight(0xfff2d8, 3);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.left = -165; sunLight.shadow.camera.right = 165;
sunLight.shadow.camera.top = 165; sunLight.shadow.camera.bottom = -165;
sunLight.shadow.camera.near = 30; sunLight.shadow.camera.far = 620;
sunLight.shadow.bias = -0.0005;
sunLight.shadow.normalBias = 0.9;
scene.add(sunLight); scene.add(sunLight.target);
const moonLight = new THREE.DirectionalLight(0x8fb4ff, 0);
moonLight.shadow.mapSize.set(2048, 2048);
moonLight.shadow.camera.left = -165; moonLight.shadow.camera.right = 165;
moonLight.shadow.camera.top = 165; moonLight.shadow.camera.bottom = -165;
moonLight.shadow.camera.near = 30; moonLight.shadow.camera.far = 620;
moonLight.shadow.bias = -0.0005;
moonLight.shadow.normalBias = 0.9;
scene.add(moonLight); scene.add(moonLight.target);

// ---- World systems ----
const sky = createSky(scene);
scene.add(sky.group);
const city = createCity();
scene.add(city.group);
const train = createTrainSystem();
scene.add(train.group);
const life = createLife(city);
scene.add(life.group);

// Aircraft-warning beacon glows (sprites), pulsing together.
const beaconGlows = [];
const beaconMat = city.beaconMat || null;
(city.beaconPositions || []).slice(0, 28).forEach((p) => {
  const s = glowSprite(0xff4444, 5.5, 0.0);
  s.position.copy(p).y += 0.6;
  scene.add(s); beaconGlows.push(s);
});

const envMats = []; // {m, w} per-material env weights, animated in applyEnv
// ---- Environment reflections ----
// A tiny procedural scene (sky ball, warm ground disc, bright sun ball) is
// captured once with PMREM so smooth and metallic materials (glass, rails,
// train bodies, water) pick up believable reflections. Intensity is driven
// by darkness in applyEnv, so night scenes stay dark.
{
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  const skyBall = new THREE.Mesh(new THREE.SphereGeometry(50, 16, 12), new THREE.MeshBasicMaterial({ side: THREE.BackSide }));
  skyBall.material.color.setRGB(0.45, 0.62, 0.95);
  envScene.add(skyBall);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(48, 24), new THREE.MeshBasicMaterial());
  ground.material.color.setRGB(0.42, 0.36, 0.27);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -12;
  envScene.add(ground);
  const sunBall = new THREE.Mesh(new THREE.SphereGeometry(4, 12, 8), new THREE.MeshBasicMaterial());
  sunBall.material.color.setRGB(9, 8, 5.5);
  sunBall.position.set(28, 34, 14);
  envScene.add(sunBall);
  const envTex = pmrem.fromScene(envScene, 0.04).texture;
  scene.environment = envTex;
  envScene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  scene.environmentIntensity = 0.55;
  pmrem.dispose();
  const seenMats = new Set();
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (m && m.isMeshStandardMaterial && !seenMats.has(m)) {
        seenMats.add(m);
        // r170 only uploads per-material envMapIntensity when material.envMap
        // is set (scene.environmentIntensity alone would override it), so
        // assign the PMREM texture per material and drive weights in applyEnv.
        m.envMap = envTex;
        const w = m.roughness < 0.4 ? 1.15 : (m.metalness > 0.3 ? 0.9 : 0.28);
        m.envMapIntensity = w * 0.85;
        envMats.push({ m, w });
      }
    }
  });
}

// ---- State ----
let hour = parseFloat(params.get('hour') ?? '9.4');
if (!Number.isFinite(hour)) hour = 9.4;
hour = ((hour % 24) + 24) % 24;
let autoDay = !params.has('still') && params.get('cycle') !== '0';
let simSpeed = parseFloat(params.get('speed') ?? '1');
if (![0.5, 1, 2, 4].includes(simSpeed)) simSpeed = 1;
let autoOrbit = !params.has('still') && params.get('orbit') !== '0';
let chase = params.get('chase') === '1';
const tour = { active: false, idx: 0, t: 0, fromPos: null, toPos: null, fromTg: null, toTg: null, fromHour: 0, toHour: null };
let elapsed = 0;

const slider = document.getElementById('timeSlider');
const clockReadout = document.getElementById('clockReadout');
const cycleBtn = document.getElementById('cycleBtn');
const orbitBtn = document.getElementById('orbitBtn');
const chaseBtn = document.getElementById('chaseBtn');
const labelsBtn = document.getElementById('labelsBtn');
const tourBtn = document.getElementById('tourBtn');
const speedSel = document.getElementById('speedSel');
const statFps = document.getElementById('statFps');
const statTrain = document.getElementById('statTrain');
const statStop = document.getElementById('statStop');
const statClock = document.getElementById('statClock');
slider.value = String(hour);
speedSel.value = String(simSpeed);

// ---- Camera presets / tween ----
const VIEWS = {
  overview: { pos: [76, 82, 170], target: [-6, 4, -6] },
  tunnel: { pos: [54, 25, -54], target: [8, 17, -40] },
  ferris: { pos: [100, 16, 146], target: [100, 7, 90] },
  plaza: { pos: [17, 11, 23], target: [0, 3, 0] },
  cable: { pos: [-36, 31, -33], target: [-52, 23, -46] },
  fountain: { pos: [1.5, 5.5, 20.5], target: [9.5, 0.8, 9.5] },
  coach: { pos: [31, 19.5, 53], target: [8, 18, 40] },
  skyline: { pos: [-96, 24, 68], target: [12, 15, -12] },
  station: { pos: [21, 20.5, 60], target: [-2, 17.5, 38] },
  clouds: { pos: [42, -17, 152], target: [0, -2, 24] },
  night: { pos: [-108, 54, 124], target: [0, 8, 0] },
};
let tween = null;
function flyTo(name, instant = false) {
  const v = VIEWS[name]; if (!v) return;
  if (tour.active) stopTour();
  if (name === 'night' && !params.has('hour')) {
    hour = 19.32; autoDay = true; cycleBtn.classList.add('on'); slider.value = String(hour);
  }
  chase = false; chaseBtn.classList.remove('chase-on');
  controls.enabled = true;
  const toPos = new THREE.Vector3(...v.pos);
  const toTg = new THREE.Vector3(...v.target);
  if (instant) {
    camera.position.copy(toPos); controls.target.copy(toTg); tween = null;
  } else {
    tween = {
      t: 0, dur: 2.4,
      fromPos: camera.position.clone(), toPos,
      fromTg: controls.target.clone(), toTg,
    };
  }
  document.querySelectorAll('#viewBtns button[data-view]').forEach((b) => {
    b.classList.toggle('on', b.dataset.view === name);
  });
}
document.querySelectorAll('#viewBtns button[data-view]').forEach((b) => {
  b.addEventListener('click', () => {
    const name = b.dataset.view;
    if (name === 'night') {
      hour = 19.32; autoDay = true; cycleBtn.classList.add('on');
      slider.value = String(hour);
    }
    flyTo(name);
  });
});
chaseBtn.addEventListener('click', () => {
  if (tour.active) stopTour();
  chase = !chase;
  chaseBtn.classList.toggle('chase-on', chase);
  controls.enabled = !chase;
  tween = null;
  document.querySelectorAll('#viewBtns button[data-view]').forEach((b) => b.classList.remove('on'));
  if (!chase) {
    const c = train.getChase();
    controls.target.copy(c.position).y += 1;
  }
});
controls.addEventListener('start', () => {
  tween = null;
  document.querySelectorAll('#viewBtns button[data-view]').forEach((b) => b.classList.remove('on'));
  if (autoOrbit) { autoOrbit = false; orbitBtn.classList.remove('on'); }
});
cycleBtn.addEventListener('click', () => {
  autoDay = !autoDay;
  cycleBtn.classList.toggle('on', autoDay);
});
orbitBtn.addEventListener('click', () => {
  autoOrbit = !autoOrbit;
  orbitBtn.classList.toggle('on', autoOrbit);
});
slider.addEventListener('input', () => {
  if (tour.active) stopTour();
  hour = parseFloat(slider.value);
  autoDay = false; cycleBtn.classList.remove('on');
});
speedSel.addEventListener('change', () => { simSpeed = parseFloat(speedSel.value); });
cycleBtn.classList.toggle('on', autoDay);
orbitBtn.classList.toggle('on', autoOrbit);
chaseBtn.classList.toggle('chase-on', chase);
controls.enabled = !chase;

if (params.get('view')) flyTo(params.get('view'), true);
if (chase) controls.enabled = false;

// ---- Night material modulation for city batches ----
const winDay = new THREE.Color(0.42, 0.5, 0.62);
const winNight = new THREE.Color(1.5, 1.25, 0.9);
const lampDay = new THREE.Color(0.35, 0.38, 0.42);
const lampNight = new THREE.Color(1.9, 1.55, 1.05);
const tmpColor = new THREE.Color();
const HEMI_NIGHT = new THREE.Color(0x2a3c63);
const HEMI_DAY = new THREE.Color(0xbfe3ff);
const CHASE_OFF_Y = new THREE.Vector3(0, 7.0, 0);
const CHASE_AIM_Y = new THREE.Vector3(0, 1.0, 0);
function modulateNightMaterials(darkness, t) {
  if (city.windowMat) city.windowMat.color.copy(tmpColor.lerpColors(winDay, winNight, darkness));
  if (city.lampMat) city.lampMat.color.copy(tmpColor.lerpColors(lampDay, lampNight, darkness));
  // Beacons: slow double-pulse so they read as aircraft warnings.
  const ph = (t % 2.4) / 2.4;
  const blink = ph < 0.08 || (ph > 0.16 && ph < 0.24) ? 1 : 0.12;
  if (beaconMat && beaconMat.color) beaconMat.color.setRGB(1.6 * blink + 0.15, 1.6 * blink + 0.15, 1.6 * blink + 0.15);
  const ga = (0.15 + 0.85 * darkness) * blink;
  beaconGlows.forEach((s) => { s.material.opacity = ga * 0.75; });
  if (city.clockHands) updateClock(city.clockHands, hour);
}
const CLOCK_EPS = 1e-4;
function updateClock(hands, h) {
  // Hands built by citygen pivot around Z (tower clock faces outward).
  const m = -((h % 12) / 12) * Math.PI * 2;
  const s = -(((h * 60) % 60) / 60) * Math.PI * 2;
  if (hands.hour) hands.hour.rotation.z = m;
  if (hands.minute) hands.minute.rotation.z = s;
}

// ---- Per-frame environment application ----
function applyEnv(env) {
  sunLight.position.copy(env.sunDir).multiplyScalar(240);
  sunLight.color.copy(env.sunColor);
  sunLight.intensity = Math.max(0, env.sunI);
  hemi.intensity = env.hemiI;
  hemi.color.copy(tmpColor.lerpColors(HEMI_NIGHT, HEMI_DAY, 1 - env.darkness));
  hemi.groundColor.setHex(0xa08a6a).multiplyScalar(0.55 + 0.45 * (1 - env.darkness));
  moonLight.position.copy(env.moonDir).multiplyScalar(240);
  moonLight.intensity = env.darkness * 0.8;
  // Only one shadow-casting light at a time: sun by day, moon by night.
  const nightShadow = env.darkness > 0.5;
  if (moonLight.castShadow !== nightShadow) {
    moonLight.castShadow = nightShadow;
    sunLight.castShadow = !nightShadow;
  }
  scene.fog.color.copy(env.fogColor);
  const duskWarm = 1 - Math.abs(env.sunDir.y);
  const rainDim = env.rain || 0;
  scene.fog.near = lerp(320, 230, env.darkness) * (1 - 0.35 * rainDim);
  scene.fog.far = lerp(1150, 880, env.darkness) * (1 - 0.28 * rainDim);
  const envDay = lerp(0.85, 0.12, env.darkness);
  scene.environmentIntensity = envDay;
  for (const e of envMats) e.m.envMapIntensity = e.w * envDay;
  renderer.toneMappingExposure = (lerp(1.02, 1.12, env.darkness) + (env.sunDir.y > 0 && env.sunDir.y < 0.25 ? 0.05 : 0)) * (1 - 0.12 * rainDim);
  return duskWarm;
}

// ---- Simulation step (also used for fast-forward in tests) ----
function simStep(dt) {
  elapsed += dt;
  if (autoDay) {
    hour = (hour + dt * (24 / 300)) % 24; // full day in 5 minutes at 1x
    slider.value = String(hour);
  }
  const env = sky.applyTime(hour);
  sky.update(dt, env);
  // Periodic showers (deterministic weather cycle; ?rain=1 forces rain).
  const rainAmt = params.get('rain') === '1' ? 1 : smoothstep(0.25, 0.75, Math.sin(elapsed * 0.03 - 1.2));
  env.rain = rainAmt;
  const darkEnv = { darkness: env.darkness, hour, elapsed, rain: rainAmt };
  train.update(dt, darkEnv);
  life.update(dt, darkEnv);
  modulateNightMaterials(env.darkness, elapsed);
  applyEnv(env);
  return env;
}

// Optional fast-forward so screenshots/tests can jump the world forward.
const ff = parseFloat(params.get('ff') ?? '0') || 0;
if (ff > 0) {
  const step = 1 / 30;
  for (let t = 0; t < ff; t += step) simStep(Math.min(step, ff - t));
}

// ---- UI stats ----
let statTimer = 0, fpsEma = 60;
function fmtClock(h) {
  const hh = Math.floor(h), mm = Math.floor((h - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}
function updateStats(dt) {
  statTimer += dt;
  if (dt > 0.001) fpsEma = fpsEma * 0.92 + (1 / dt) * 0.08;
  if (statTimer < 0.25) return;
  statTimer = 0;
  statFps.textContent = `${Math.round(fpsEma)} fps`;
  const st = train.getState();
  let trainText = st.stopped ? (st.doorsOpen ? 'At station · doors open' : 'At station') : `${st.speedKmh} km/h`;
  const t2 = train.getTrains ? train.getTrains()[1] : null;
  if (t2) {
    const t2Text = t2.doorsOpen ? 'at station' : (t2.speed < 0.05 ? 'held' : `${t2.speedKmh} km/h`);
    trainText += ` · T2 ${t2Text}`;
  }
  statTrain.textContent = trainText;
  statStop.textContent = st.stopped ? '—' : `${Math.max(0, Math.round(st.distanceToStop))} m`;
  statClock.textContent = fmtClock(hour);
  clockReadout.textContent = fmtClock(hour);
}

// ---- Landmark labels (toggle) ----
const labelsGroup = new THREE.Group();
labelsGroup.visible = false;
scene.add(labelsGroup);
function addLabel(text, x, y, z) {
  const tex = canvasTexture(512, 96, (g, w, h) => {
    g.fillStyle = 'rgba(8,16,30,0.82)';
    if (g.roundRect) { g.beginPath(); g.roundRect(4, 14, w - 8, h - 28, 18); g.fill(); } else { g.beginPath(); g.rect(4, 14, w - 8, h - 28); g.fill(); }
    g.strokeStyle = 'rgba(160,210,255,0.85)'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#eaf4ff'; g.font = '600 40px "Segoe UI", system-ui, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + 2);
  });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sp.scale.set(19, 3.6, 1);
  sp.position.set(x, y, z);
  labelsGroup.add(sp);
}
addLabel('Central Tower', 0, 60, 0);
addLabel('Sky Central Station', 0, 26, 40);
addLabel('Tunnel Hill', 0, 39, -40);
addLabel('Construction Crane', -25, 33, 25);
addLabel('Cable Car', -50, 33, -45);
addLabel('Windmill Island', -96, 17, -76);
addLabel('Ferris Wheel', 100, 27, 90);
labelsBtn.addEventListener('click', () => {
  labelsGroup.visible = !labelsGroup.visible;
  labelsBtn.classList.toggle('on', labelsGroup.visible);
});
if (params.get('labels') === '1') {
  labelsGroup.visible = true;
  labelsBtn.classList.add('on');
}

// ---- Chase camera ----
const chasePos = new THREE.Vector3();
const chaseLook = new THREE.Vector3();
const fwdV = new THREE.Vector3(), rightV = new THREE.Vector3(), upV = new THREE.Vector3(0, 1, 0);
function updateChase(dt) {
  const c = train.getChase();
  fwdV.copy(c.forward); fwdV.y = 0; fwdV.normalize();
  rightV.crossVectors(upV, fwdV).normalize();
  chasePos.copy(c.position)
    .addScaledVector(fwdV, -14)
    .addScaledVector(rightV, 5.0)
    .add(CHASE_OFF_Y);
  const k = 1 - Math.exp(-2.6 * dt);
  camera.position.lerp(chasePos, k);
  chaseLook.copy(c.position).addScaledVector(fwdV, 2).add(CHASE_AIM_Y);
  controls.target.copy(chaseLook); // keep orbit target synced while chasing
  camera.lookAt(chaseLook);
}

// ---- Cinematic tour ----
const TOUR = [
  { pos: [76, 82, 170], tg: [-6, 4, -6], dur: 7 },
  { pos: [-96, 24, 68], tg: [12, 15, -12], dur: 9 },
  { pos: [24, 21, 62], tg: [0, 17, 38], dur: 10 },
  { pos: [56, 25, -56], tg: [6, 17, -40], dur: 9 },
  { pos: [-38, 32, -30], tg: [-70, 14, -58], dur: 10 },
  { pos: [100, 16, 146], tg: [100, 7, 90], dur: 9 },
  { pos: [42, -16, 150], tg: [0, 2, 20], dur: 9 },
  { pos: [-108, 54, 124], tg: [0, 8, 0], dur: 12, hour: 19.45 },
];
function tourBeginSegment(i) {
  const key = TOUR[i];
  tour.idx = i; tour.t = 0;
  tour.fromPos = camera.position.clone();
  tour.toPos = new THREE.Vector3(...key.pos);
  tour.fromTg = controls.target.clone();
  tour.toTg = new THREE.Vector3(...key.tg);
  tour.fromHour = hour;
  tour.toHour = key.hour ?? null;
}
function startTour() {
  if (tour.active) return;
  if (chase) controls.target.copy(chaseLook); // sync target to chase aim, avoids orientation snap
  tour.active = true;
  tween = null;
  chase = false; chaseBtn.classList.remove('chase-on');
  document.querySelectorAll('#viewBtns button[data-view]').forEach((b) => b.classList.remove('on'));
  controls.enabled = false;
  controls.autoRotate = false;
  tourBtn.classList.add('on');
  tourBtn.textContent = 'Stop tour';
  tourBeginSegment(0);
}
function stopTour() {
  if (!tour.active) return;
  tour.active = false;
  controls.enabled = !chase;
  tourBtn.classList.remove('on');
  tourBtn.textContent = 'Tour';
}
function updateTour(dt) {
  const key = TOUR[tour.idx];
  tour.t += dt;
  const u = clamp(tour.t / key.dur, 0, 1);
  const k = u * u * u * (u * (u * 6 - 15) + 10); // smootherstep
  camera.position.lerpVectors(tour.fromPos, tour.toPos, k);
  controls.target.lerpVectors(tour.fromTg, tour.toTg, k);
  if (tour.toHour !== null) {
    hour = lerp(tour.fromHour, tour.toHour, k);
    slider.value = String(hour);
  }
  camera.lookAt(controls.target);
  if (u >= 1) {
    if (tour.idx + 1 < TOUR.length) tourBeginSegment(tour.idx + 1);
    else stopTour();
  }
}
tourBtn.addEventListener('click', () => { tour.active ? stopTour() : startTour(); });
// Window capture phase so cancelling re-enables controls before OrbitControls
// sees the same gesture (target-phase ordering on the canvas is unreliable);
// the drag/zoom that cancels the tour then keeps working in orbit mode.
const tourCancel = (e) => { if (tour.active && e.target === renderer.domElement) stopTour(); };
addEventListener('pointerdown', tourCancel, true);
addEventListener('wheel', tourCancel, { passive: true, capture: true });
if (params.get('tour') === '1') startTour();

// ---- Main loop ----
const clock = new THREE.Clock();
let firstFrames = 0;
const easeInOut = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
function animate() {
  requestAnimationFrame(animate);
  const dtReal = clock.getDelta();
  const rawDt = Math.min(dtReal, 0.08);
  const dt = rawDt * simSpeed;
  if (dt > 0) simStep(dt);

  if (tween) {
    tween.t += rawDt / tween.dur;
    const k = easeInOut(clamp(tween.t, 0, 1));
    camera.position.lerpVectors(tween.fromPos, tween.toPos, k);
    controls.target.lerpVectors(tween.fromTg, tween.toTg, k);
    camera.lookAt(controls.target);
    if (tween.t >= 1) tween = null;
  }
  if (tour.active) updateTour(rawDt);
  else if (chase) updateChase(rawDt);
  else {
    controls.autoRotate = autoOrbit && !tween;
    controls.update();
  }
  updateStats(dtReal);
  renderer.render(scene, camera);
  if (firstFrames < 3) {
    firstFrames++;
    if (firstFrames === 3) document.getElementById('loader').classList.add('done');
  }
}
animate();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
});

// Test/debug handle (harmless in normal use).
window.__skyline = { scene, camera, renderer, train, city, life, sky, labelsGroup, isTourActive: () => tour.active, setHour: (h) => { hour = h; }, getHour: () => hour };
