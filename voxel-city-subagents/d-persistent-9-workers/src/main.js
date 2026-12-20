// Aurelia — City in the Clouds. Application entry point: creates the renderer,
// assembles every subsystem, runs the simulation/render loop and exposes a small
// control/debug surface for the HUD and automated verification.

import * as THREE from 'three';
import * as layout from './layout.js';
import { createSky } from './world/sky.js';
import { createCity } from './world/city.js';
import { createTrainSystem } from './world/trains.js';
import { createAirTraffic } from './world/air.js';
import { createCameraRig } from './camera.js';
import { createHud } from './ui/hud.js';
import { formatClock, lerp, clamp } from './shared/utils.js';

const canvas = document.getElementById('scene');
const app = {
  ready: false,
  error: null,
  errors: [],
  paused: false,
  simTime: 0,
  elapsed: 0,
  frames: 0,
  fps: 0,
  quality: 'high',
  version: '1.0.0',
};
window.__aurelia = app;

// ---------------------------------------------------------------------------
// Boot helpers
// ---------------------------------------------------------------------------
const dom = {
  loading: document.getElementById('loading'),
  fill: document.getElementById('loading-fill'),
  step: document.getElementById('loading-step'),
  percent: document.getElementById('loading-percent'),
  label: document.getElementById('loading-label'),
  error: document.getElementById('loading-error'),
  toastStack: document.getElementById('toast-stack'),
};

function setBoot(progress, step, label) {
  const pct = Math.round(clamp(progress, 0, 1) * 100);
  if (dom.fill) dom.fill.style.width = `${pct}%`;
  if (dom.percent) dom.percent.textContent = `${pct}%`;
  if (step && dom.step) dom.step.textContent = step;
  if (label && dom.label) dom.label.textContent = label;
}

function showFatal(message) {
  app.error = String(message);
  if (dom.error) {
    dom.error.hidden = false;
    dom.error.textContent = String(message);
  }
  if (dom.label) dom.label.textContent = 'Aurelia could not be built in this browser.';
  if (dom.loading) dom.loading.classList.remove('is-done');
}

function recordError(err, context = '') {
  const msg = err && err.stack ? err.stack : String(err);
  const entry = context ? `[${context}] ${msg}` : msg;
  app.errors.push(entry);
  if (app.errors.length <= 40) console.error(context || 'Aurelia error', err);
  if (!app.ready && !app.error) showFatal(entry);
}

window.addEventListener('error', (e) => {
  if (e && e.message) recordError(e.error || e.message, 'window');
});
window.addEventListener('unhandledrejection', (e) => {
  recordError(e.reason || 'Unhandled promise rejection', 'promise');
});

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve()));
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ---------------------------------------------------------------------------
// Renderer + scene
// ---------------------------------------------------------------------------
let renderer;
try {
  renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
    depth: true,
    stencil: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  });
} catch (err) {
  recordError(new Error(`WebGL is required to run Aurelia. ${err && err.message ? err.message : err}`), 'webgl');
}

if (!renderer) {
  // Boot cannot continue; leave the loading panel visible with the error.
} else {
  boot().catch((err) => recordError(err, 'boot'));
}

async function boot() {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(0x0b1636, 1);
  renderer.info.autoReset = false;

  const scene = new THREE.Scene();
  scene.name = 'Aurelia';
  const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.5, 950);

  let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  setBoot(0.04, 'Weaving the sky', 'Painting golden hour over the archipelago…');
  await nextFrame();

  // --- sky, lighting, clouds, post-processing -----------------------------
  const sky = createSky({ scene, renderer });
  app.sky = sky;
  app.scene = scene;
  app.camera = camera;
  app.renderer = renderer;

  await nextFrame();
  setBoot(0.2, 'Lighting the heavens', 'Hanging the sun, the moon and ten thousand stars…');
  await wait(30);

  // --- city ---------------------------------------------------------------
  const city = createCity(scene, { layout });
  app.city = city;
  await nextFrame();
  setBoot(0.52, 'Raising Aurelia', 'Stacking voxels, towers, gardens and lanterns…');
  await wait(30);

  // --- rail network + trains ---------------------------------------------
  const trains = createTrainSystem(scene, { layout });
  app.trains = trains;
  await nextFrame();
  setBoot(0.76, 'Opening the rail lines', 'Threading six trains through nine stations and four junctions…');
  await wait(30);

  // --- airborne life ------------------------------------------------------
  const air = createAirTraffic(scene, { layout, colliders: city.colliders || [] });
  app.air = air;
  await nextFrame();
  setBoot(0.88, 'Releasing the balloons', 'Letting airships, sky rays and lanterns loose…');
  await wait(30);

  // --- camera + HUD -------------------------------------------------------
  const cameraRig = createCameraRig({
    camera,
    domElement: canvas,
    colliders: city.colliders || [],
    trains,
    initialMode: 'cinematic',
  });
  app.cameraRig = cameraRig;

  // -------------------------------------------------------------------------
  // Actions shared with HUD / debug API
  // -------------------------------------------------------------------------
  let autoTime = true;
  let postcardRequested = false;
  const QUALITY_ORDER = ['high', 'medium', 'low'];

  function applyResolution() {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    const dpr = window.devicePixelRatio || 1;
    const cap = app.quality === 'high' ? 2 : app.quality === 'medium' ? 1.25 : 1;
    pixelRatio = Math.min(dpr, cap);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (sky && typeof sky.resize === 'function') sky.resize(w, h, pixelRatio);
  }

  const actions = {
    setCameraMode(mode) {
      const ok = cameraRig.setMode(mode);
      return ok;
    },
    setPreset(name) {
      if (typeof sky.setPreset === 'function') return sky.setPreset(name);
      return false;
    },
    setTimeOfDay(hours, opts = {}) {
      if (typeof sky.setTimeOfDay === 'function') return sky.setTimeOfDay(hours, opts);
      return false;
    },
    setAutoTime(enabled) {
      autoTime = !!enabled;
      if (typeof sky.setAutoAdvance === 'function') sky.setAutoAdvance(autoTime);
      if (app.hud && typeof app.hud.setAutoOn === 'function') app.hud.setAutoOn(autoTime);
      return autoTime;
    },
    togglePause() {
      app.paused = !app.paused;
      document.body.classList.toggle('is-paused', app.paused);
      if (app.hud) app.hud.setPaused(app.paused);
      return app.paused;
    },
    setPaused(value) {
      app.paused = !!value;
      document.body.classList.toggle('is-paused', app.paused);
      if (app.hud) app.hud.setPaused(app.paused);
      return app.paused;
    },
    cycleQuality() {
      const idx = QUALITY_ORDER.indexOf(app.quality);
      app.quality = QUALITY_ORDER[(idx + 1) % QUALITY_ORDER.length];
      if (typeof sky.setQuality === 'function') sky.setQuality(app.quality);
      applyResolution();
      return app.quality;
    },
    setQuality(level) {
      if (!QUALITY_ORDER.includes(level)) return app.quality;
      app.quality = level;
      if (typeof sky.setQuality === 'function') sky.setQuality(level);
      applyResolution();
      return app.quality;
    },
    takePostcard() {
      postcardRequested = true;
    },
  };
  app.actions = actions;

  const hud = createHud({ actions, cameraRig, sky, trains, city, air });
  app.hud = hud;

  applyResolution();
  window.addEventListener('resize', () => {
    applyResolution();
  });

  // Songbird welcome when the loading screen has faded.
  window.setTimeout(() => {
    if (!app.ready) return;
    try {
      hud.toast('<strong>Welcome to Aurelia</strong> · drag anywhere to take the camera', { duration: 3400 });
    } catch (_) { /* non-critical */ }
  }, 1900);

  // -------------------------------------------------------------------------
  // Postcard export
  // -------------------------------------------------------------------------
  function savePostcard() {
    try {
      const w = canvas.width;
      const h = canvas.height;
      if (!w || !h) return;
      const out = document.createElement('canvas');
      out.width = w;
      out.height = h;
      const ctx = out.getContext('2d');
      ctx.drawImage(canvas, 0, 0, w, h);
      const s = Math.max(1, h / 1080);
      // Gentle bottom gradient for legible imprint text.
      const g = ctx.createLinearGradient(0, h * 0.82, 0, h);
      g.addColorStop(0, 'rgba(4, 8, 22, 0)');
      g.addColorStop(1, 'rgba(4, 8, 22, 0.62)');
      ctx.fillStyle = g;
      ctx.fillRect(0, h * 0.82, w, h * 0.18);
      ctx.fillStyle = 'rgba(255, 253, 247, 0.94)';
      ctx.font = `500 ${Math.round(30 * s)}px Georgia, "Times New Roman", serif`;
      ctx.fillText('Aurelia — City in the Clouds', 34 * s, h - 44 * s);
      const env = sky.getEnv();
      const camState = cameraRig.getState();
      ctx.fillStyle = 'rgba(255, 210, 122, 0.94)';
      ctx.font = `600 ${Math.round(11 * s)}px ui-sans-serif, system-ui, sans-serif`;
      ctx.fillText(
        `SKYLINE ARCHIPELAGO  ·  ${formatClock(env.timeOfDay)}  ·  ${(camState.modeLabel || '').toUpperCase()}`,
        35 * s,
        h - 24 * s,
      );
      out.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const stamp = formatClock(env.timeOfDay).replace(':', '');
        a.href = url;
        a.download = `aurelia-postcard-${stamp}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 6000);
      }, 'image/png');
    } catch (err) {
      recordError(err, 'postcard');
    }
  }

  // -------------------------------------------------------------------------
  // Animation loop
  // -------------------------------------------------------------------------
  let lastNow = performance.now();
  let elapsedReal = 0;
  let simTime = 0;
  let errorBurst = 0;
  let pendingFrames = [];
  let fps = 60;

  function frame(now) {
    if (app.stopped) return;
    requestAnimationFrame(frame);
    const rawDt = (now - lastNow) / 1000;
    lastNow = now;
    const dtReal = clamp(Number.isFinite(rawDt) ? rawDt : 0.016, 0, 0.1);
    elapsedReal += dtReal;
    const dtSim = app.paused ? 0 : dtReal;
    simTime += dtSim;
    app.elapsed = elapsedReal;
    app.simTime = simTime;
    if (rawDt > 0.0005) fps = lerp(fps, 1 / rawDt, 0.06);
    app.fps = fps;

    try {
      const env = typeof sky.update === 'function' ? sky.update(dtSim, simTime) || sky.getEnv() : sky.getEnv();

      if (city && typeof city.update === 'function') city.update(dtSim, simTime, env);
      if (trains && typeof trains.update === 'function') trains.update(dtSim, simTime, env);
      if (air && typeof air.update === 'function') air.update(dtSim, simTime, env);

      cameraRig.update(dtReal, elapsedReal);
      hud.update(dtReal, elapsedReal);

      renderer.info.reset();
      if (typeof sky.render === 'function') sky.render(scene, camera);
      else renderer.render(scene, camera);

      if (postcardRequested) {
        postcardRequested = false;
        savePostcard();
      }

      app.frames++;
      errorBurst = 0;

      if (pendingFrames.length) {
        const still = [];
        for (const item of pendingFrames) {
          item.left--;
          if (item.left <= 0) item.resolve(); else still.push(item);
        }
        pendingFrames = still;
      }
    } catch (err) {
      errorBurst++;
      if (errorBurst <= 8) recordError(err, 'frame');
      if (errorBurst > 30) {
        app.stopped = true;
        showFatal(`Rendering stopped after repeated errors:\n${err && err.stack ? err.stack : err}`);
      }
    }
  }

  function waitFrames(n = 1) {
    return new Promise((resolve) => pendingFrames.push({ left: n, resolve }));
  }

  // Start rendering, then wait for two full frames (shader compile + first frame).
  requestAnimationFrame(frame);
  await waitFrames(2);
  await nextFrame();

  // -------------------------------------------------------------------------
  // Debug / verification surface
  // -------------------------------------------------------------------------
  app.waitFrames = waitFrames;

  app.getSnapshot = function getSnapshot() {
    const env = sky.getEnv();
    const camState = cameraRig.getState();
    const trainList = trains && typeof trains.getTrains === 'function' ? trains.getTrains() : [];
    const info = renderer.info;
    return {
      ready: app.ready,
      error: app.error,
      errors: app.errors.slice(-5),
      frames: app.frames,
      fps: Number(app.fps.toFixed(1)),
      paused: app.paused,
      autoTime,
      simTime: Number(simTime.toFixed(2)),
      quality: app.quality,
      timeOfDay: env && Number.isFinite(env.timeOfDay) ? Number(env.timeOfDay.toFixed(3)) : null,
      preset: env ? env.preset : null,
      lightsOn: env && Number.isFinite(env.lightsOn) ? Number(env.lightsOn.toFixed(3)) : null,
      sunElevation: env && env.sunDir ? Number(env.sunDir.y.toFixed(3)) : null,
      camera: {
        mode: camState.mode,
        shotIndex: camState.shotIndex,
        shotTitle: camState.shotTitle,
        position: camera.position.toArray().map((v) => Number(v.toFixed(2))),
        fov: Number(camera.fov.toFixed(1)),
      },
      cameraRig: camState,
      render: {
        calls: info.render.calls,
        triangles: info.render.triangles,
        points: info.render.points,
        geometries: info.memory.geometries,
        textures: info.memory.textures,
      },
      city: city && city.stats ? city.stats : null,
      air: air && air.stats ? air.stats : null,
      trainStats: trains && typeof trains.getStats === 'function' ? trains.getStats() : null,
      trains: trainList.map((t) => ({
        id: t.id, name: t.name, routeId: t.routeId, state: t.state,
        speed: Number((t.speed || 0).toFixed(2)),
        u: Number((t.u || 0).toFixed(4)),
        s: Number((t.s || 0).toFixed(2)),
        nextStation: t.nextStation ? t.nextStation.name : null,
        dwellRemaining: Number((t.dwellRemaining || 0).toFixed(2)),
        position: t.position ? [Number(t.position.x.toFixed(2)), Number(t.position.y.toFixed(2)), Number(t.position.z.toFixed(2))] : null,
      })),
    };
  };

  app.setCameraMode = (mode) => actions.setCameraMode(mode);
  app.setPreset = (name) => actions.setPreset(name);
  app.setTimeOfDay = (hours, opts) => actions.setTimeOfDay(hours, opts);
  app.setAutoTime = (enabled) => actions.setAutoTime(enabled);
  app.setPaused = (v) => actions.setPaused(v);
  app.setQuality = (q) => actions.setQuality(q);
  app.setOrbitView = (opts) => cameraRig.setOrbitView(opts);
  app.jumpToShot = (index) => cameraRig.jumpToShot(index);
  app.skipShot = (dir) => cameraRig.skipShot(dir);

  // OK Computer: render is clean, reveal the interface.
  setBoot(1, 'Ready for boarding', 'Welcome to Aurelia');
  if (hud && typeof hud.setLoading === 'function') hud.setLoading(1, 'Ready for boarding', 'Welcome to Aurelia');
  app.ready = true;
  if (hud && typeof hud.finishLoading === 'function') hud.finishLoading();
}
