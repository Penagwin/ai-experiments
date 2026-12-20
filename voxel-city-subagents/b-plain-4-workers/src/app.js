// AURELIA application shell.
// Owns renderer, scene, lights, post-processing, camera direction, HUD, input,
// quality adaptation, and the public debug API used for verification.

import * as THREE from 'three';
import { createCity } from './city.js';
import { createEnvironment } from './environment.js';
import { createTransit } from './transit.js';
import { createLife } from './life.js';
import { createPostPipeline } from './post.js';
import { createCameraDirector } from './camera.js';
import {
  CAMERA,
  PALETTE,
  RAIL_LINES,
  SUN_DIRECTION,
} from './core/layout.js';
import { clamp, formatClock } from './core/utils.js';

const CLOCK_START_MINUTES = 18 * 60 + 24; // 18:24 local
const CLOCK_MINUTES_PER_SECOND = 0.16;
const HUD_INTERVAL_MS = 140;

function hexToRgba(hex, alpha) {
  try {
    const c = new THREE.Color(hex);
    const r = Math.round(c.r * 255);
    const g = Math.round(c.g * 255);
    const b = Math.round(c.b * 255);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  } catch {
    return `rgba(255, 122, 89, ${alpha})`;
  }
}

function safeCall(fn, fallback = null) {
  try {
    return fn();
  } catch (error) {
    console.warn('[Aurelia] non-fatal state read failed', error);
    return fallback;
  }
}

export function createApp({ canvas, onProgress = () => {} } = {}) {
  if (!canvas) throw new Error('Missing #scene canvas element.');

  const params = new URLSearchParams(window.location.search);
  const qualityParam = (params.get('quality') || 'auto').toLowerCase();
  const explicitQuality = qualityParam === 'high' || qualityParam === 'low' ? qualityParam : 'auto';
  const setProgress = (percent, label) => {
    try {
      onProgress(percent, label);
    } catch {
      /* loader is optional */
    }
  };

  // ---------------------------------------------------------------------------
  // Renderer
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
      failIfMajorPerformanceCaveat: false,
    });
  } catch (error) {
    const wrapped = new Error(
      'WebGL 2 is required to render Aurelia. Enable hardware acceleration or open this page in a current browser.',
    );
    wrapped.cause = error;
    throw wrapped;
  }

  const gl = renderer.getContext();
  const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
  const gpuName = debugInfo ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '') : '';
  const softwareRenderer = /swiftshader|llvmpipe|softpipe|software|swangle|basic render/i.test(gpuName);
  const lowQualityHint = explicitQuality === 'low';

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = true;
  renderer.setClearColor(0x1a1c3c, 1);

  let viewWidth = Math.max(2, window.innerWidth || 1280);
  let viewHeight = Math.max(2, window.innerHeight || 720);
  const dprCap = softwareRenderer ? 1 : explicitQuality === 'high' ? 2 : 1.5;
  // Resolution steps are a fill-rate safety valve for real GPUs. Under a software
  // rasteriser the frame cost is geometry/shading bound, so lowering resolution barely
  // helps and only softens the image; software WebGL therefore stays at native scale.
  const scaleSteps = softwareRenderer ? [1] : [1, 0.86, 0.74, 0.64];
  let scaleIndex = 0;
  if (explicitQuality === 'low' && !softwareRenderer) scaleIndex = 2;

  function targetPixelRatio() {
    const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    return Math.max(0.5, dpr * scaleSteps[scaleIndex]);
  }

  // ---------------------------------------------------------------------------
  // Scene, camera, lights
  // ---------------------------------------------------------------------------
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PALETTE.skyMid);
  scene.fog = new THREE.FogExp2(new THREE.Color(PALETTE.fog), 0.00115);

  const camera = new THREE.PerspectiveCamera(CAMERA.fov, viewWidth / viewHeight, CAMERA.near, CAMERA.far);
  camera.position.set(...CAMERA.heroPosition);
  camera.lookAt(new THREE.Vector3(...CAMERA.heroTarget));

  const sunDir = new THREE.Vector3(...SUN_DIRECTION).normalize();
  const lightTarget = new THREE.Vector3(0, 4, 0);

  const sunLight = new THREE.DirectionalLight(0xffd2a6, 3.35);
  sunLight.name = 'sun-light';
  sunLight.position.copy(lightTarget).addScaledVector(sunDir, 280);
  sunLight.target.position.copy(lightTarget);
  sunLight.castShadow = true;
  const shadowRes = lowQualityHint ? 1024 : 2048;
  sunLight.shadow.mapSize.set(shadowRes, shadowRes);
  sunLight.shadow.camera.left = -136;
  sunLight.shadow.camera.right = 136;
  sunLight.shadow.camera.top = 132;
  sunLight.shadow.camera.bottom = -132;
  sunLight.shadow.camera.near = 20;
  sunLight.shadow.camera.far = 560;
  sunLight.shadow.bias = -0.00032;
  sunLight.shadow.normalBias = 0.55;
  sunLight.shadow.radius = 2.2;
  sunLight.shadow.camera.updateProjectionMatrix();
  scene.add(sunLight);
  scene.add(sunLight.target);

  const hemiLight = new THREE.HemisphereLight(0x8fa6ff, 0xff9474, 0.9);
  hemiLight.name = 'sky-hemisphere';
  scene.add(hemiLight);

  // Cool sky bounce from the opposite side keeps shadowed facades readable.
  const fillLight = new THREE.DirectionalLight(0x7c8cff, 0.42);
  fillLight.name = 'sky-fill';
  fillLight.position.set(80, 70, -110);
  fillLight.target.position.set(0, 12, 0);
  scene.add(fillLight);
  scene.add(fillLight.target);

  const ambientLight = new THREE.AmbientLight(0x5a4a86, 0.16);
  ambientLight.name = 'ambient';
  scene.add(ambientLight);

  // ---------------------------------------------------------------------------
  // Scene modules (each factory is isolated so one failure does not blank the view)
  // ---------------------------------------------------------------------------
  const moduleErrors = [];
  function initModule(name, factory) {
    try {
      return factory(scene, { lowQuality: lowQualityHint });
    } catch (error) {
      console.error(`[Aurelia] ${name} module failed to initialise`, error);
      moduleErrors.push({ module: name, message: error?.message || String(error) });
      return null;
    }
  }

  setProgress(34, 'Raising the sky islands');
  const city = initModule('city', createCity);

  setProgress(48, 'Painting the golden-hour clouds');
  const environment = initModule('environment', createEnvironment);

  setProgress(62, 'Laying the sky rails');
  const transit = initModule('transit', createTransit);

  setProgress(76, 'Waking the city');
  const life = initModule('life', createLife);

  setProgress(86, 'Focusing the lens');
  const post = createPostPipeline(renderer, scene, camera, {
    bloomStrength: lowQualityHint ? 0.42 : 0.56,
    bloomRadius: 0.6,
    bloomThreshold: 0.82,
  });

  if (lowQualityHint) {
    post.setGrade({ grain: 0.008, vignette: 0.2 });
  }

  // ---------------------------------------------------------------------------
  // Canvas sizing
  // ---------------------------------------------------------------------------
  let director = null;
  let resizePending = false;
  function applyResolution() {
    viewWidth = Math.max(2, window.innerWidth || viewWidth);
    viewHeight = Math.max(2, window.innerHeight || viewHeight);
    const pr = targetPixelRatio();
    renderer.setPixelRatio(pr);
    renderer.setSize(viewWidth, viewHeight, false);
    camera.aspect = viewWidth / viewHeight;
    camera.updateProjectionMatrix();
    director?.setViewportAspect(camera.aspect);
    post.setPixelRatio(pr);
    post.setSize(viewWidth, viewHeight);
    resizePending = false;
  }
  function requestResize() {
    if (resizePending) return;
    resizePending = true;
    window.requestAnimationFrame(() => {
      if (resizePending) applyResolution();
    });
  }
  window.addEventListener('resize', requestResize, { passive: true });
  window.addEventListener('orientationchange', requestResize, { passive: true });
  applyResolution();

  // ---------------------------------------------------------------------------
  // Camera director
  // ---------------------------------------------------------------------------
  const transitForCamera = transit || {
    getChaseTarget: () => null,
    getState: () => ({ lines: [], collisionCount: 0, totalLaps: 0 }),
  };
  const fallbackTransit = transitForCamera;

  // DOM references used by HUD / camera callbacks (declared before use).
  const ui = {
    clock: document.getElementById('clock'),
    trainCount: document.getElementById('train-count'),
    safetyText: document.getElementById('safety-text'),
    safetyPill: document.querySelector('.safety-pill'),
    lineList: document.getElementById('line-list'),
    modeName: document.getElementById('mode-name'),
    modeDetail: document.getElementById('mode-detail'),
    modeButtons: Array.from(document.querySelectorAll('.mode-btn')),
    btnPause: document.getElementById('btn-pause'),
    btnHide: document.getElementById('btn-hide'),
    btnFull: document.getElementById('btn-full'),
    btnShow: document.getElementById('btn-show'),
    toast: document.getElementById('toast'),
  };

  let uiHidden = false;
  let paused = false;
  let simTime = 0;
  let toastTimer = 0;
  let lastAnnouncedChaseTrain = null;
  let lastHudAt = 0;

  function showToast(text, duration = 2200) {
    if (!ui.toast || uiHidden) return;
    ui.toast.textContent = text;
    ui.toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => ui.toast.classList.remove('is-visible'), duration);
  }

  function updateModeUI(info) {
    if (ui.modeName) ui.modeName.textContent = info.modeName;
    if (ui.modeDetail) ui.modeDetail.textContent = info.detail;
    for (const button of ui.modeButtons) {
      const active = button.dataset.mode === info.mode;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
    if (info.mode === 'chase') {
      if (info.trainId !== lastAnnouncedChaseTrain) {
        lastAnnouncedChaseTrain = info.trainId;
        showToast(`Chasing ${info.trainLabel}`, 1500);
      }
    } else {
      lastAnnouncedChaseTrain = null;
    }
  }

  director = createCameraDirector({
    camera,
    domElement: canvas,
    transit: transitForCamera,
    onChange: updateModeUI,
    onOrbitStart: () => {
      /* reserved for future onboarding tips */
    },
  });
  document.body.classList.remove('mode-cinematic', 'mode-orbit', 'mode-chase');
  document.body.classList.add(`mode-${director.getMode()}`);
  updateModeUI(director.getInfo());

  // ---------------------------------------------------------------------------
  // HUD: build transit rows and update them from live simulation state
  // ---------------------------------------------------------------------------
  const lineRows = new Map();

  function buildLineRows() {
    if (!ui.lineList) return;
    ui.lineList.textContent = '';
    for (const line of RAIL_LINES) {
      const row = document.createElement('div');
      row.className = 'line-row';
      row.dataset.line = line.id;
      row.style.setProperty('--line', line.color);
      row.style.setProperty('--line-glow', hexToRgba(line.color, 0.55));

      const swatch = document.createElement('span');
      swatch.className = 'line-swatch';
      swatch.setAttribute('aria-hidden', 'true');

      const main = document.createElement('div');
      main.className = 'line-main';

      const top = document.createElement('div');
      top.className = 'line-top';
      const name = document.createElement('span');
      name.className = 'line-name';
      name.textContent = line.name;
      const code = document.createElement('span');
      code.className = 'line-code';
      code.textContent = `${line.shortName} · ${line.trainCount} trains`;
      const state = document.createElement('span');
      state.className = 'line-state';
      state.dataset.state = 'moving';
      state.textContent = 'En route';
      top.append(name, code, state);

      const bottom = document.createElement('div');
      bottom.className = 'line-bottom';
      const next = document.createElement('span');
      next.className = 'line-next';
      const nextLabel = document.createElement('b');
      nextLabel.textContent = 'Next';
      const nextName = document.createElement('span');
      nextName.textContent = '—';
      next.append(nextLabel, nextName);
      const speed = document.createElement('span');
      speed.className = 'line-speed';
      const speedValue = document.createElement('b');
      speedValue.textContent = '0';
      speed.append(speedValue, document.createTextNode(' km/h'));

      bottom.append(next, speed);
      const strip = document.createElement('div');
      strip.className = 'signal-strip';
      strip.setAttribute('role', 'img');
      strip.setAttribute('aria-label', 'Block signals');
      const blocks = line.blockCount || 8;
      const cells = [];
      for (let i = 0; i < blocks; i++) {
        const cell = document.createElement('span');
        strip.append(cell);
        cells.push(cell);
      }

      main.append(top, bottom, strip);
      row.append(swatch, main);
      ui.lineList.append(row);

      lineRows.set(line.id, { row, code, state, nextLabel, nextName, speedValue, strip, cells, line });
    }
  }
  buildLineRows();

  function describeTrainState(train) {
    const raw = train?.state || 'moving';
    const speed = Math.abs(Number(train?.speed) || 0);
    if (raw === 'dwelling' || (train?.dwellRemaining > 0.05 && speed < 0.25)) {
      return ['dwelling', 'At platform'];
    }
    if (raw === 'held') {
      return speed > 0.35 ? ['braking', 'Braking'] : ['held', 'Holding'];
    }
    if (raw === 'braking') {
      return speed < 1.1 ? ['braking', 'Arriving'] : ['braking', 'Braking'];
    }
    if (speed < 0.25) return ['held', 'Holding'];
    return ['moving', 'En route'];
  }

  function updateHud(force = false) {
    const now = performance.now();
    if (!force && now - lastHudAt < HUD_INTERVAL_MS) return;
    lastHudAt = now;

    if (ui.clock) {
      ui.clock.textContent = formatClock(CLOCK_START_MINUTES + simTime * CLOCK_MINUTES_PER_SECOND);
    }

    const state = safeCall(() => transitForCamera.getState(), null);
    const liveLines = Array.isArray(state?.lines) ? state.lines : [];
    let totalTrains = 0;
    let totalConflicts = Math.max(0, Number(state?.collisionCount) || 0);

    for (const meta of RAIL_LINES) {
      const refs = lineRows.get(meta.id);
      if (!refs) continue;
      const live = liveLines.find((item) => item.id === meta.id);
      const trains = Array.isArray(live?.trains) ? live.trains : [];
      totalTrains += trains.length;
      refs.code.textContent = `${meta.shortName} · ${trains.length} trains`;

      // Prefer the lead train; its stop lifecycle is the most legible summary.
      const train = trains[0];
      if (!train) {
        refs.state.dataset.state = 'held';
        refs.state.textContent = 'Awaiting';
        refs.nextLabel.textContent = 'Next';
        refs.nextName.textContent = '—';
        refs.speedValue.textContent = '0';
        continue;
      }

      const [stateKey, stateText] = describeTrainState(train);
      refs.state.dataset.state = stateKey;
      refs.state.textContent = stateText;

      const dwelling = stateKey === 'dwelling';
      const stopName = (dwelling ? train.currentStop : train.nextStop) || train.nextStop || train.currentStop || '—';
      refs.nextLabel.textContent = dwelling ? 'At' : 'Next';
      refs.nextName.textContent = stopName;

      const kmh = Math.round(Math.abs(Number(train.speed) || 0) * 3.6);
      refs.speedValue.textContent = String(kmh);

      const signals = Array.isArray(live.signals) ? live.signals : [];
      let amber = 0;
      let red = 0;
      for (let i = 0; i < refs.cells.length; i++) {
        const sig = signals.find((s) => s.blockIndex === i) || signals[i];
        const sigState = sig?.state || 'green';
        const cell = refs.cells[i];
        cell.className = sigState === 'red' ? 'red' : sigState === 'amber' ? 'amber' : '';
        if (sigState === 'red') red++;
        else if (sigState === 'amber') amber++;
      }
      refs.strip.setAttribute(
        'aria-label',
        `${meta.name} block signals: ${Math.max(0, refs.cells.length - amber - red)} clear, ${amber} caution, ${red} occupied`,
      );
    }

    if (ui.trainCount) {
      ui.trainCount.textContent = totalTrains > 0 ? `${totalTrains} trains running` : 'Transit offline';
    }
    if (ui.safetyText) {
      const conflicts = Number.isFinite(totalConflicts) ? totalConflicts : 0;
      ui.safetyText.textContent = conflicts === 0 ? '0 conflicts' : `${conflicts} conflict${conflicts === 1 ? '' : 's'}`;
      ui.safetyPill?.classList.toggle('is-warn', conflicts > 0);
    }
  }
  updateHud(true);

  function updatePauseButton() {
    if (!ui.btnPause) return;
    const label = paused ? 'Resume simulation' : 'Pause simulation';
    ui.btnPause.setAttribute('aria-label', label);
    ui.btnPause.title = `${label} (Space)`;
    ui.btnPause.setAttribute('aria-pressed', paused ? 'true' : 'false');
  }
  updatePauseButton();

  // ---------------------------------------------------------------------------
  // App actions
  // ---------------------------------------------------------------------------
  function togglePause(forceValue) {
    const next = typeof forceValue === 'boolean' ? forceValue : !paused;
    if (next === paused) return;
    paused = next;
    document.body.classList.toggle('is-paused', paused);
    updatePauseButton();
    showToast(paused ? 'Simulation paused' : 'Simulation resumed', 1600);
  }

  function setUiHidden(forceValue) {
    const next = typeof forceValue === 'boolean' ? forceValue : !uiHidden;
    if (next === uiHidden) return;
    uiHidden = next;
    document.body.classList.toggle('ui-hidden', uiHidden);
    if (ui.btnShow) {
      ui.btnShow.setAttribute('aria-label', uiHidden ? 'Show interface' : 'Hide interface');
      ui.btnShow.tabIndex = uiHidden ? 0 : -1;
    }
    for (const hudEl of document.querySelectorAll('.hud')) {
      if ('inert' in hudEl) hudEl.inert = uiHidden;
    }
    if (uiHidden) {
      if (ui.toast) ui.toast.classList.remove('is-visible');
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    } else {
      showToast('Interface restored', 1400);
    }
  }
  if (ui.btnShow) ui.btnShow.tabIndex = -1;

  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        if (!document.documentElement.requestFullscreen) {
          showToast('Fullscreen is not available in this browser');
          return;
        }
        await document.documentElement.requestFullscreen();
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      showToast('Fullscreen was blocked by the browser');
    }
  }

  function setCameraPose(position, target, fov) {
    if (!Array.isArray(position) || position.length < 3 || !Array.isArray(target) || target.length < 3) return;
    director.setMode('orbit');
    camera.position.set(Number(position[0]), Number(position[1]), Number(position[2]));
    director.controls.target.set(Number(target[0]), Number(target[1]), Number(target[2]));
    if (typeof fov === 'number' && Number.isFinite(fov)) camera.fov = clamp(fov, 20, 80);
    else camera.fov = CAMERA.fov;
    camera.updateProjectionMatrix();
    director.controls.update();
  }

  function cycleChaseTrain(direction = 1) {
    if (director.getMode() !== 'chase') {
      director.setMode('chase');
    } else {
      director.cycleTrain(direction);
    }
  }

  function cycleCameraMode() {
    const current = director.getMode();
    const next = current === 'cinematic' ? 'orbit' : current === 'orbit' ? 'chase' : 'cinematic';
    director.setMode(next);
  }

  // ---------------------------------------------------------------------------
  // Input bindings
  // ---------------------------------------------------------------------------
  for (const button of ui.modeButtons) {
    button.addEventListener('click', () => {
      director.setMode(button.dataset.mode);
      button.blur();
    });
  }
  ui.btnPause?.addEventListener('click', (event) => {
    togglePause();
    event.currentTarget.blur();
  });
  ui.btnHide?.addEventListener('click', (event) => {
    setUiHidden(true);
    event.currentTarget.blur();
  });
  ui.btnShow?.addEventListener('click', (event) => {
    setUiHidden(false);
    event.currentTarget.blur();
  });
  ui.btnFull?.addEventListener('click', (event) => {
    toggleFullscreen();
    event.currentTarget.blur();
  });

  function onKeyDown(event) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    if (target instanceof HTMLElement && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
      return;
    }
    if (event.repeat) return;

    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (key === ' ' || event.code === 'Space') {
      event.preventDefault();
      togglePause();
      return;
    }
    switch (key) {
      case '1':
        director.setMode('cinematic');
        break;
      case '2':
        director.setMode('orbit');
        break;
      case '3':
        director.setMode('chase');
        break;
      case 'c':
        cycleCameraMode();
        break;
      case 't':
        cycleChaseTrain(1);
        break;
      case 'h':
        setUiHidden(!uiHidden);
        break;
      case 'Escape':
        if (uiHidden) setUiHidden(false);
        break;
      case 'f':
        toggleFullscreen();
        break;
      default:
        break;
    }
  }
  window.addEventListener('keydown', onKeyDown);

  // ---------------------------------------------------------------------------
  // Simulation loop, quality adaptation, HUD updates
  // ---------------------------------------------------------------------------
  const modules = [city, environment, transit, life].filter(Boolean);
  let holding = true; // true until the loading veil finishes and the reveal begins
  let ready = false;
  let started = false;
  let frames = 0;
  let lastFrameTime = performance.now();
  let rafId = 0;
  let running = true;

  const perf = {
    emaMs: 16.7,
    windowTime: 0,
    windowFrames: 0,
    sinceStep: 0,
    windowAvgMs: 0,
    lastStepAt: 0,
    adaptCount: 0,
  };

  function stepModules(dtSim, elapsed) {
    for (const mod of modules) {
      if (typeof mod.update === 'function') {
        mod.update(dtSim, elapsed);
      }
    }
  }

  function frame(now) {
    rafId = window.requestAnimationFrame(frame);
    if (!running) return;

    let rawDt = (now - lastFrameTime) / 1000;
    lastFrameTime = now;
    if (!Number.isFinite(rawDt) || rawDt < 0) rawDt = 0;
    // A long gap means a background tab or debugger pause: do not jump the sim.
    if (rawDt > 0.75) rawDt = 0;

    const frameDt = Math.min(rawDt, 0.1);
    const simDt = paused || holding ? 0 : frameDt;
    if (simDt > 0) simTime += simDt;

    stepModules(simDt, simTime);
    // Camera blends/smoothing use real frame time (not the simulation cap) so mode
    // transitions still finish on time at low frame rates.
    director.update(simDt, holding ? 0.016 : Math.min(Math.max(rawDt, 0), 0.25));
    updateHud(false);
    post.render(simTime);

    frames++;

    if (!holding && !paused) {
      perf.sinceStep += rawDt;
      if (rawDt > 0 && rawDt < 0.5) {
        perf.emaMs += (rawDt * 1000 - perf.emaMs) * 0.06;
        perf.windowTime += rawDt;
        perf.windowFrames++;
      }
      // Auto quality: step resolution down only, never up (avoids oscillation).
      if (explicitQuality === 'auto' && perf.sinceStep > 2.4 && perf.windowFrames >= 8) {
        const avgMs = (perf.windowTime / perf.windowFrames) * 1000;
        perf.windowAvgMs = avgMs;
        const shouldAdapt = !softwareRenderer && avgMs > 44;
        if (shouldAdapt && scaleIndex < scaleSteps.length - 1) {
          const drop = avgMs > 95 ? 2 : 1;
          const nextIndex = Math.min(scaleSteps.length - 1, scaleIndex + drop);
          if (nextIndex !== scaleIndex) {
            scaleIndex = nextIndex;
            perf.adaptCount++;
            applyResolution();
          }
        }
        perf.windowTime = 0;
        perf.windowFrames = 0;
        perf.sinceStep = 0;
      }
    }
  }

  function startSimulation() {
    if (started) return;
    started = true;
    holding = false;
    lastFrameTime = performance.now();
    perf.windowTime = 0;
    perf.windowFrames = 0;
    perf.sinceStep = 0;
    perf.emaMs = 16.7;
    updateHud(true);
  }

  applyResolution();
  rafId = window.requestAnimationFrame(frame);

  // ---------------------------------------------------------------------------
  // Debug / verification API
  // ---------------------------------------------------------------------------
  function getDebugState() {
    const transitState = safeCall(() => transitForCamera.getState(), null);
    return {
      ready,
      started,
      mode: director.getMode(),
      paused,
      uiHidden,
      simTime,
      frames,
      viewport: { width: viewWidth, height: viewHeight },
      camera: {
        position: camera.position.toArray().map((v) => Math.round(v * 100) / 100),
        orbitTarget: director.controls.target.toArray().map((v) => Math.round(v * 100) / 100),
        fov: Math.round(camera.fov * 100) / 100,
      },
      pixelRatio: targetPixelRatio(),
      renderScale: scaleSteps[scaleIndex],
      quality: explicitQuality,
      softwareRenderer,
      gpu: gpuName,
      fps: Math.round((1000 / Math.max(1, perf.emaMs)) * 10) / 10,
      avgFrameMs: Math.round(perf.emaMs * 100) / 100,
      windowAvgMs: Math.round(perf.windowAvgMs * 100) / 100,
      adaptCount: perf.adaptCount,
      moduleErrors,
      collisions: transitState?.collisionCount ?? null,
      modules: {
        city: city ? { stats: city.stats || null, state: safeCall(() => city.getState?.(), null) } : null,
        environment: environment ? { stats: environment.stats || null, state: safeCall(() => environment.getState?.(), null) } : null,
        transit: transitState,
        life: life ? { stats: life.stats || null, state: safeCall(() => life.getState?.(), null) } : null,
      },
    };
  }

  const api = {
    ready: false,
    version: '1.0.0',
    startSimulation,
    markReady() {
      ready = true;
      api.ready = true;
    },
    setMode(mode) {
      director.setMode(mode);
    },
    getMode() {
      return director.getMode();
    },
    cycleCameraMode,
    cycleTrain(direction = 1) {
      cycleChaseTrain(direction);
    },
    togglePause,
    setPaused(value) {
      togglePause(Boolean(value));
    },
    setUiHidden,
    toggleFullscreen,
    setCameraPose,
    getDebugState,
    getTransitState() {
      return safeCall(() => transitForCamera.getState(), null);
    },
    getCameraInfo() {
      return director.getInfo();
    },
    getFps() {
      return Math.round((1000 / Math.max(1, perf.emaMs)) * 10) / 10;
    },
  };

  return api;
}
