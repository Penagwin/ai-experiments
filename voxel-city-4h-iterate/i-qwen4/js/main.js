// Nimbus Prime — scene integrator.
// Owns: renderer, camera modes, lights, post-processing, HUD, QA API.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';

import { CONFIG } from './config.js';
import { clamp, lerp, smoothstep, wrap01 } from './util.js';

import { createSky } from './world/sky.js';
import { createClouds } from './world/clouds.js';
import { createIslands } from './world/islands.js';
import { createCity } from './world/city.js';
import { createTrains } from './world/trains.js';
import { createVehicles } from './world/vehicles.js';
import { createEffects } from './world/effects.js';

// ---------------------------------------------------------------------------
// URL parameters (used by QA and by anyone who wants a specific starting view)
const params = new URLSearchParams(location.search);
const QA_MODE = params.get('qa') === '1';
const CAM_MODES = ['orbit', 'tour', 'ride'];
let camMode = CAM_MODES.includes(params.get('cam')) ? params.get('cam') : 'orbit';
let timeScale = clamp(Number(params.get('speed') || 1), 0, 64);
if (Number.isFinite(Number(params.get('t')))) {
  if (params.has('t')) CONFIG.startTime = wrap01(Number(params.get('t')) || 0);
}

// ---------------------------------------------------------------------------
// Renderer / scene / camera

const app = document.getElementById('app');
const renderer = new THREE.WebGLRenderer({
  antialias: false,
  stencil: false,
  powerPreference: 'high-performance',
});
renderer.info.autoReset = false; // accumulate draw calls across composer passes
renderer.setPixelRatio(QA_MODE ? 1 : Math.min(window.devicePixelRatio || 1, 1.75));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0a1230, 0.0016);

const camera = new THREE.PerspectiveCamera(
  55, window.innerWidth / window.innerHeight, 0.5, 2500);
camera.position.set(150, 85, 175);

// ---------------------------------------------------------------------------
// Lights (owned here; modules must not add lights except documented spotlights)

const sunLight = new THREE.DirectionalLight(0xffffff, 2.5);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.left = -150;
sunLight.shadow.camera.right = 150;
sunLight.shadow.camera.top = 150;
sunLight.shadow.camera.bottom = -150;
sunLight.shadow.camera.near = 50;
sunLight.shadow.camera.far = 950;
sunLight.shadow.bias = -0.0004;
sunLight.shadow.normalBias = 0.5;
scene.add(sunLight);
scene.add(sunLight.target);

const hemiLight = new THREE.HemisphereLight(0xbdd7f5, 0x3a4a3a, 0.55);
scene.add(hemiLight);

// bounce light from the cloud sea below so island/cloud undersides are not pure black
const bounceLight = new THREE.DirectionalLight(0x8ea6c8, 0.5);
bounceLight.position.set(0, -120, 0);
scene.add(bounceLight);

// ---------------------------------------------------------------------------
// Track curve (shared read-only by city + trains modules)

const trackCurve = new THREE.CatmullRomCurve3(
  CONFIG.track.points.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
  CONFIG.track.closed,
  'catmullrom',
  CONFIG.track.tension,
);
const trackLength = trackCurve.getLength();

// ---------------------------------------------------------------------------
// World modules

const ctx = { scene, camera, renderer, config: CONFIG, trackCurve, trackLength };

function build(name, factory) {
  try {
    return factory(ctx);
  } catch (err) {
    failBoot(`${name}: ${err && err.message ? err.message : err}`);
    throw err;
  }
}

const loadingNote = document.getElementById('loading-note');
const loadingFill = document.getElementById('loading-fill');
function setLoadProgress(f, note) {
  if (loadingFill) loadingFill.style.width = `${Math.round(f * 100)}%`;
  if (note && loadingNote) loadingNote.textContent = note;
}

setLoadProgress(0.15, 'raising the sky…');
const sky = build('sky', createSky);
setLoadProgress(0.3, 'scattering clouds…');
const clouds = build('clouds', createClouds);
setLoadProgress(0.45, 'carving the islands…');
const islands = build('islands', createIslands);
setLoadProgress(0.6, 'building the city…');
const city = build('city', createCity);
setLoadProgress(0.75, 'laying track…');
const trains = build('trains', createTrains);
setLoadProgress(0.85, 'launching zeppelins…');
const vehicles = build('vehicles', createVehicles);
const effects = build('effects', createEffects);

const worldModules = [sky, clouds, islands, city, trains, vehicles, effects];

// ---------------------------------------------------------------------------
// Post-processing: bloom + tonemap/sRGB output + FXAA

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.6,   // strength
  0.5,   // radius
  0.85,  // threshold
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

const fxaaPass = new ShaderPass(FXAAShader);
composer.addPass(fxaaPass);

function setFxaaResolution() {
  const pr = renderer.getPixelRatio();
  fxaaPass.material.uniforms.resolution.value.set(
    1 / (window.innerWidth * pr), 1 / (window.innerHeight * pr));
}
setFxaaResolution();

// ---------------------------------------------------------------------------
// Camera controls: orbit + cinematic tour + ride-along

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 10, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = CONFIG.orbit.minDistance;
controls.maxDistance = CONFIG.orbit.maxDistance;
controls.minPolarAngle = 0.12;
controls.maxPolarAngle = 2.65; // allow dipping below to admire the underside
controls.autoRotateSpeed = CONFIG.orbit.autoRotateSpeed;
controls.enabled = camMode === 'orbit';

let lastInteraction = performance.now() / 1000;
controls.addEventListener('start', () => {
  lastInteraction = performance.now() / 1000;
  controls.autoRotate = false;
});

// Cinematic tour path (closed loop around/above the island).
const tourCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(  10, 100, 200),
  new THREE.Vector3( 140,  60, 120),
  new THREE.Vector3( 170,  26, -30),
  new THREE.Vector3(  70,  16, -110),
  new THREE.Vector3( -75,  15,  -70),
  new THREE.Vector3(-110,  34,  40),
  new THREE.Vector3( -50,  58, 120),
  new THREE.Vector3(  60,  80, 170),
], true, 'catmullrom', 0.5);
const TOUR_PERIOD = 85; // seconds per loop at 1x
let tourT = 0;

const modeEnterTime = { orbit: 0, tour: 0, ride: 0 };
const capturedCamPos = new THREE.Vector3();
let camBlendFrom = null;

const tourPos = new THREE.Vector3();
const tourTarget = new THREE.Vector3();
const rideLook = new THREE.Vector3();
const rideDesired = new THREE.Vector3();
const RIDE_UP = new THREE.Vector3(0, 1, 0);

function setCamMode(mode) {
  if (!CAM_MODES.includes(mode) || mode === camMode) return;
  camBlendFrom = camera.position.clone();
  modeEnterTime[mode] = elapsedSim;
  camMode = mode;
  controls.enabled = mode === 'orbit';
  if (mode === 'orbit') {
    controls.target.set(0, 10, 0);
  }
  const btn = document.getElementById('btn-cam');
  if (btn) btn.textContent = `camera: ${mode}`;
}

// ---------------------------------------------------------------------------
// HUD

const hud = document.getElementById('hud');
const hudTime = document.getElementById('hud-time');
const hudPhase = document.getElementById('hud-phase');
const hudFps = document.getElementById('hud-fps');
const btnCam = document.getElementById('btn-cam');
const btnSpeed = document.getElementById('btn-speed');
const btnPause = document.getElementById('btn-pause');
const btnHud = document.getElementById('btn-hud');
let hudHidden = QA_MODE;
if (hudHidden) hud.classList.add('hidden');

function phaseLabel(hours) {
  if (hours >= 5 && hours < 8) return 'dawn';
  if (hours >= 8 && hours < 17.5) return 'day';
  if (hours >= 17.5 && hours < 20.5) return 'dusk';
  return 'night';
}

function refreshHud(env, fps) {
  if (hudHidden) return;
  const h = Math.floor(env.clockHours);
  const m = Math.floor((env.clockHours - h) * 60);
  hudTime.textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  hudPhase.textContent = phaseLabel(env.clockHours);
  hudFps.textContent = String(Math.round(fps));
}

btnCam?.addEventListener('click', () => {
  const next = CAM_MODES[(CAM_MODES.indexOf(camMode) + 1) % CAM_MODES.length];
  setCamMode(next);
});
btnSpeed?.addEventListener('click', cycleSpeed);
btnPause?.addEventListener('click', togglePause);
btnHud?.addEventListener('click', () => {
  hudHidden = !hudHidden;
  hud.classList.toggle('hidden', hudHidden);
});

const SPEED_STEPS = [0.5, 1, 2, 4, 8];
function cycleSpeed() {
  const i = SPEED_STEPS.indexOf(timeScale);
  timeScale = SPEED_STEPS[(i + 1) % SPEED_STEPS.length] ?? 1;
  if (btnSpeed) btnSpeed.textContent = `time: ${timeScale}x`;
}
let paused = false;
function togglePause() {
  paused = !paused;
  if (btnPause) btnPause.textContent = paused ? 'resume' : 'pause';
}

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyC') {
    const next = CAM_MODES[(CAM_MODES.indexOf(camMode) + 1) % CAM_MODES.length];
    setCamMode(next);
  } else if (e.code === 'KeyT') {
    cycleSpeed();
  } else if (e.code === 'Space') {
    e.preventDefault();
    togglePause();
  } else if (e.code === 'KeyH') {
    hudHidden = !hudHidden;
    hud.classList.toggle('hidden', hudHidden);
  }
});

// ---------------------------------------------------------------------------
// Resize

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
  setFxaaResolution();
});

// ---------------------------------------------------------------------------
// Main loop

const clock = new THREE.Clock();
let elapsedSim = 0;
let fps = 60;
let ready = false;
let firstFrameDone = false;

// Light direction hysteresis (sun vs moon side) to avoid a flip pop.
let lightSide = 1;
const lightDir = new THREE.Vector3(0, 1, 0);

function frame() {
  requestAnimationFrame(frame);

  const dtRaw = Math.min(clock.getDelta(), 0.05);
  const dtSim = paused ? 0 : dtRaw * timeScale;
  elapsedSim += dtSim;

  // Sky first: it produces env, everything else consumes it.
  sky.update(dtSim, elapsedSim);
  const env = sky.getEnv();

  // Apply lighting/fog/exposure from env.
  if (env.sunDir.y > 0.05) lightSide = 1;
  else if (env.sunDir.y < -0.05) lightSide = -1;
  lightDir.copy(env.sunDir).multiplyScalar(lightSide);
  sunLight.position.copy(lightDir).multiplyScalar(420);
  sunLight.color.copy(env.sunColor);
  sunLight.intensity = env.sunIntensity;
  hemiLight.color.copy(env.hemiSky);
  hemiLight.groundColor.copy(env.hemiGround);
  hemiLight.intensity = env.hemiIntensity;
  bounceLight.intensity = 0.15 + 1.7 * env.dayFactor;
  scene.fog.color.copy(env.fogColor);
  scene.fog.density = env.fogDensity;
  renderer.toneMappingExposure = lerp(
    renderer.toneMappingExposure, env.exposure, 0.1);

  // World modules.
  clouds.update(dtSim, elapsedSim, env);
  islands.update(dtSim, elapsedSim, env);
  city.update(dtSim, elapsedSim, env);
  trains.update(dtSim, elapsedSim, env);
  vehicles.update(dtSim, elapsedSim, env);
  effects.update(dtSim, elapsedSim, env);

  // Camera.
  if (camMode === 'orbit') {
    const idle = performance.now() / 1000 - lastInteraction;
    controls.autoRotate = !QA_MODE && idle > CONFIG.orbit.autoRotateDelay;
    controls.update();
    camBlendFrom = null;
  } else if (camMode === 'tour') {
    tourT = wrap01(tourT + dtSim / TOUR_PERIOD);
    tourCurve.getPointAt(tourT, tourPos);
    tourTarget.set(0, 15 + 8 * Math.sin(tourT * Math.PI * 4), 0);
    const blend = smoothstep(clamp((elapsedSim - modeEnterTime.tour) / 1.4, 0, 1));
    if (camBlendFrom && blend < 1) {
      camera.position.lerpVectors(camBlendFrom, tourPos, blend);
    } else {
      camera.position.copy(tourPos);
    }
    camera.lookAt(tourTarget);
  } else if (camMode === 'ride') {
    const st = trains.getTrainState();
    if (st) {
      rideLook.copy(st.position);
      rideLook.y += 1.5;
      rideDesired.copy(st.position)
        .addScaledVector(st.tangent, -24)
        .setY(st.position.y + 7.5);
      const blend = smoothstep(clamp((elapsedSim - modeEnterTime.ride) / 1.4, 0, 1));
      if (camBlendFrom && blend < 1) {
        camera.position.lerpVectors(camBlendFrom, rideDesired, blend);
      } else {
        camera.position.copy(rideDesired);
      }
      camera.lookAt(rideLook);
    }
  }

  renderer.info.reset();
  composer.render();

  // FPS (EMA) + HUD throttle.
  if (dtRaw > 0) fps = lerp(fps, 1 / dtRaw, 0.06);
  refreshHud(env, fps);

  if (!firstFrameDone) {
    firstFrameDone = true;
    setLoadProgress(1, 'welcome to Nimbus Prime');
    const loading = document.getElementById('loading');
    setTimeout(() => {
      loading?.classList.add('fade');
      if (!hudHidden) hud?.classList.remove('hidden');
    }, 250);
    window.__READY = true;
  }
  if (!ready) ready = true;
}

// ---------------------------------------------------------------------------
// QA / debug API

window.__app = {
  get ready() { return ready; },
  setTime(t01) {
    elapsedSim = (wrap01(t01) - CONFIG.startTime) * CONFIG.dayLength;
    if (elapsedSim < 0) elapsedSim += CONFIG.dayLength;
  },
  setSpeed(mult) {
    timeScale = clamp(mult, 0, 64);
    if (btnSpeed) btnSpeed.textContent = `time: ${timeScale}x`;
  },
  setCam(mode) { setCamMode(mode); },
  getCamMode() { return camMode; },
  pause(v = true) { paused = v; },
  getEnv() {
    const e = sky.getEnv();
    return {
      sunDir: e.sunDir.toArray(),
      dayFactor: e.dayFactor,
      nightFactor: e.nightFactor,
      clockHours: e.clockHours,
      isNight: e.isNight,
    };
  },
  get fps() { return fps; },
  cameraPos() { return camera.position.toArray(); },
  shootingStars() { return sky.activeShoots(); },
  signalStates() { return trains.getSignalDebug(); },
  setCamPos(x, y, z, tx, ty, tz) {
    setCamMode('orbit');
    camera.position.set(x, y, z);
    controls.target.set(tx, ty, tz);
    camera.lookAt(tx, ty, tz);
    controls.update();
  },
  shootDebug() { return sky.debugShoots(); },
  trainCars() { return trains.getCars ? trains.getCars() : []; },
  trainState() {
    const s = trains.getTrainState();
    return { position: s.position.toArray(), tangent: s.tangent.toArray(), speed: s.speed };
  },
  trainGap() {
    return typeof trains.getHeadway === 'function' ? trains.getHeadway() : null;
  },
  sceneInfo() {
    let meshes = 0, instanced = 0, instances = 0;
    scene.traverse((o) => {
      if (o.isInstancedMesh) {
        instanced++;
        instances += o.count;
      } else if (o.isMesh) meshes++;
    });
    return {
      meshes, instanced, instances,
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      programs: renderer.info.programs?.length ?? -1,
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
    };
  },
};

// Surface boot errors visibly (also helps QA screenshots).
function failBoot(msg) {
  const note = document.getElementById('loading-note');
  if (note) {
    note.textContent = `boot failed: ${msg}`;
    note.style.color = '#ff7b72';
  }
  console.error('[boot]', msg);
}
window.addEventListener('error', (e) => {
  if (!firstFrameDone) failBoot(e.message);
});

// Go.
frame();