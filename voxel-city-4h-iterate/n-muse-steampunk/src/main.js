import { createScene } from './scene.js';
import { buildWorld } from './world.js';
import { buildRails } from './rails.js';
import { buildAirships } from './airships.js';
import { buildWeather } from './weather.js';
import { buildBirds } from './birds.js';
import { createLogistics } from './logistics.js';
import { initUI } from './ui.js';
import { state } from './state.js';

function showError(message) {
  const banner = document.getElementById('error-banner');
  if (banner) {
    banner.textContent = message;
    banner.hidden = false;
    banner.classList.remove('hidden');
    banner.style.display = 'block';
  } else {
    console.error(message);
  }
}

function hideLoading() {
  const loading = document.getElementById('loading');
  if (loading) {
    loading.hidden = true;
    loading.classList.add('hidden');
    loading.style.display = 'none';
  }
}

window.onerror = (message, source, lineno, colno) => {
  showError(`${message} (${source || 'unknown'}:${lineno || '?'}:${colno || '?'})`);
};

function boot() {
  let sceneApi;
  try {
    sceneApi = createScene();
  } catch (err) {
    console.error('Scene/WebGL initialisation failed:', err);
    showError(`WebGL / scene initialisation failed: ${err?.message ?? err}`);
    return;
  }

  const { scene, camera, renderer, controls, clock } = sceneApi;

  // Build order per CONTRACT: scene -> world -> rails -> airships -> weather -> birds -> logistics -> ui.
  const world = buildWorld(scene, state);
  const rails = buildRails(scene, state);
  const airships = buildAirships(scene, state);
  const weather = buildWeather(sceneApi, state, camera);
  const birds = buildBirds(scene, state);

  // Logistics and UI are isolated: a failure there must not stop the city rendering.
  let logistics = null;
  try {
    logistics = createLogistics({ world, rails, airships, state, scene });
  } catch (err) {
    console.error('Logistics initialisation failed:', err);
    showError(`Logistics failed to start: ${err?.message ?? err}`);
  }

  let ui = null;
  try {
    ui = initUI(state, {
      sceneApi,
      scene,
      camera,
      renderer,
      controls,
      clock,
      world,
      rails,
      airships,
      weather,
      birds,
      logistics,
      setQuality: sceneApi.setQuality,
      onResize: sceneApi.onResize,
    });
  } catch (err) {
    console.error('UI initialisation failed:', err);
    showError(`UI failed to start: ${err?.message ?? err}`);
  }
  ui?.setLoadingDone?.();
  window.__city = { state, world, rails, airships, weather, birds, logistics, ui, sceneApi };

  let elapsedSim = 0;
  let firstFrame = true;
  const frameStats = { frames: 0, rawDtSum: 0, simDtSum: 0, lastRawDt: 0 };
  window.__frameStats = frameStats;

  function tick() {
    requestAnimationFrame(tick);

    const rawDt = clock.getDelta();
    const dt = Math.min(rawDt, 0.12); // generous clamp: no-op at 60fps, keeps sim moving on slow renderers
    const dtSim = state.paused ? 0 : dt * state.speed;
    elapsedSim += dtSim;
    frameStats.frames++; frameStats.rawDtSum += rawDt; frameStats.simDtSum += dtSim; frameStats.lastRawDt = rawDt;

    if (rawDt > 0) {
      const instantFps = 1 / rawDt;
      state.fps = state.fps ? state.fps + 0.2 * (instantFps - state.fps) : instantFps;
    }

    world?.animate?.(dtSim, elapsedSim);
    rails?.animate?.(dtSim, elapsedSim);
    airships?.animate?.(dtSim, elapsedSim);
    weather?.animate?.(dtSim, elapsedSim);
    birds?.animate?.(dtSim, elapsedSim);
    logistics?.animate?.(dtSim, elapsedSim);

    ui?.update?.(dt);
    controls.update();
    renderer.render(scene, camera);

    if (firstFrame) {
      firstFrame = false;
      hideLoading();
    }
  }

  requestAnimationFrame(tick);
}

boot();
