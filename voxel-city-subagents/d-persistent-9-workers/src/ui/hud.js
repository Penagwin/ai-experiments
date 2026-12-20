// HUD: clock + time controls, live transit map, arrival board, camera dock,
// keyboard shortcuts, toasts, loading screen state and clean-view mode.

import * as THREE from 'three';
import {
  ISLANDS, ROUTE_DEFS, STATIONS, CROSSINGS,
  getRouteSamples, stationPosition, isInIsland,
} from '../layout.js';
import { clamp, formatClock } from '../shared/utils.js';

const MODE_ICONS = {
  cinematic: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" stroke="currentColor" stroke-width="1.7"/><path d="M10 9.2l5 2.8-5 2.8z" fill="currentColor"/><path d="M3 9h18" stroke="currentColor" stroke-width="1.2" opacity=".5"/></svg>`,
  orbit: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="3.2" fill="currentColor"/><ellipse cx="12" cy="12" rx="9" ry="4.2" stroke="currentColor" stroke-width="1.6" transform="rotate(-28 12 12)"/><circle cx="19.2" cy="7.6" r="1.7" fill="currentColor"/></svg>`,
  'chase-orbital': `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="4.5" width="14" height="12.5" rx="3.2" stroke="currentColor" stroke-width="1.7"/><rect x="7.8" y="7.4" width="8.4" height="4" rx="1" fill="currentColor"/><circle cx="8.4" cy="18.6" r="1.6" fill="currentColor"/><circle cx="15.6" cy="18.6" r="1.6" fill="currentColor"/><path d="M9 19l-2 2.2M15 19l2 2.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  'chase-meridian': `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 15c2.5-1.2 4.2-4.8 6.8-6.3 2.2-1.3 4.8-.4 7.2 1.6 2 1.7 3.1 4 4 6.7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M6.5 16.6h11.2l2.6 2.4H8.8z" fill="currentColor"/><path d="M4 8.2l3.3 1.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  vista: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6.5 17.5h10.8a3.4 3.4 0 0 0 .3-6.8A5.4 5.4 0 0 0 7 9.9a3.9 3.9 0 0 0-.5 7.6z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M3 20.4h18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity=".55"/></svg>`,
};

const PRESET_HOURS = { golden: 17.35, dusk: 19.1, night: 22.5, dawn: 5.8, day: 12.0 };
const PRESET_ORDER = ['golden', 'dusk', 'night', 'dawn', 'day'];
const PRESET_LABELS = { golden: 'Golden hour', dusk: 'Dusk', night: 'Night', dawn: 'Dawn', day: 'Midday' };
const PERIOD_RGB = {
  golden: [255, 210, 122],
  dusk: [210, 180, 255],
  night: [166, 208, 255],
  dawn: [255, 194, 212],
  day: [166, 228, 255],
};

// Maps the clock to a small set of accent moods used by CSS (body[data-period])
// and the minimap camera cone. Ranges mirror periodFor().
function themePeriod(hours) {
  if (hours >= 20.6 || hours < 4.6) return 'night';
  if (hours >= 4.6 && hours < 6.9) return 'dawn';
  if (hours >= 6.9 && hours < 16.0) return 'day';
  if (hours >= 16.0 && hours < 18.4) return 'golden';
  return 'dusk';
}

function circularDistance(a, b) {
  const d = Math.abs(a - b) % 24;
  return d > 12 ? 24 - d : d;
}

function periodFor(hours, env) {
  if (hours >= 4.7 && hours < 6.8) return 'Dawn';
  if (hours >= 6.8 && hours < 11.3) return 'Morning';
  if (hours >= 11.3 && hours < 15.8) return 'Midday';
  if (hours >= 15.8 && hours < 18.3) return 'Golden hour';
  if (hours >= 18.3 && hours < 20.45) return 'Dusk';
  if (hours >= 20.45 || hours < 4.7) return 'Night';
  return 'Twilight';
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function createHud({ actions, cameraRig, sky, trains, city, air }) {
  const $ = (id) => document.getElementById(id);
  const el = {
    loading: $('loading'),
    loadFill: $('loading-fill'),
    loadStep: $('loading-step'),
    loadPercent: $('loading-percent'),
    loadLabel: $('loading-label'),
    loadError: $('loading-error'),
    clock: $('clock'),
    period: $('period-label'),
    skyOrb: $('sky-orb'),
    scrub: $('time-scrub'),
    autoBtn: $('auto-cycle'),
    presetBtns: Array.from(document.querySelectorAll('[data-preset]')),
    map: $('minimap'),
    arrivals: $('arrivals'),
    fleetSummary: $('fleet-summary'),
    caption: $('shot-caption'),
    shotKicker: $('shot-kicker'),
    shotTitle: $('shot-title'),
    shotSubtitle: $('shot-subtitle'),
    shotFill: $('shot-progress-fill'),
    dock: $('camera-dock'),
    pauseBtn: $('btn-pause'),
    qualityBtn: $('btn-quality'),
    qualityLabel: $('quality-label'),
    photoBtn: $('btn-photo'),
    hideBtn: $('btn-hide'),
    toastStack: $('toast-stack'),
    pauseFlag: $('pause-flag'),
    hints: $('hints'),
    toolDock: $('tool-dock'),
    helpBtn: $('btn-help'),
    helpPopover: $('help-popover'),
    helpClose: $('help-close'),
    nudge: $('shot-nudge'),
  };
  const reduceMotion = typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let autoOn = true;
  let paused = false;
  let hidden = false;
  let scrubbing = false;
  let disposed = false;
  let lastUiTick = -1;
  let lastMapTick = -1;
  let lastArrivalsTick = -1;
  let lastMode = null;
  let lastShotIndex = -1;
  let lastShotTitle = '';
  let lastKicker = '';
  let lastArrivalsSig = '';
  let lastClockText = '';
  let lastPeriod = '';
  let lastPreset = '';
  let lastOrbNight = null;
  let loadProgress = 0;
  let currentPeriod = document.body.dataset.period || 'golden';
  let lastAriaClock = '';
  let helpOpen = false;

  // ------------------------------------------------------------------ camera dock
  const modeButtons = new Map();
  if (el.dock) {
    const modes = cameraRig.getModes();
    el.dock.innerHTML = '';
    for (const mode of modes) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cam-btn';
      btn.dataset.mode = mode.id;
      btn.title = `${mode.label} (${mode.key})`;
      btn.innerHTML = `${MODE_ICONS[mode.id] || MODE_ICONS.cinematic}<span class="cam-label">${mode.label}</span><kbd>${mode.key}</kbd>`;
      btn.addEventListener('click', () => {
        actions.setCameraMode(mode.id);
        btn.blur();
      });
      el.dock.appendChild(btn);
      modeButtons.set(mode.id, btn);
    }
  }

  function captionKicker(state) {
    if (state.mode === 'cinematic') {
      return `Cinematic tour · ${String(state.shotIndex + 1).padStart(2, '0')} / ${String(state.shotCount).padStart(2, '0')}`;
    }
    if (state.mode === 'chase-orbital' || state.mode === 'chase-meridian') {
      return `Chase camera · ${state.modeLabel}`;
    }
    if (state.mode === 'vista') return `Vista · ${state.modeLabel}`;
    return `Camera · ${state.modeLabel}`;
  }

  function captionNudge(state) {
    if (state.mode === 'orbit') return '';
    if (state.mode === 'cinematic') return 'Drag or scroll to take control';
    return 'Drag to take control';
  }

  function playCaptionEntrance() {
    if (!el.caption || reduceMotion || typeof el.caption.animate !== 'function') return;
    try {
      // Slide-only entrance keeps the caption legible even on a slow frame.
      el.caption.animate(
        [
          { transform: 'translateY(8px)' },
          { transform: 'translateY(0)' },
        ],
        { duration: 420, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' },
      );
    } catch (_) { /* animation is non-critical */ }
  }

  function applyCameraState(state, animate = true) {
    if (!state) return;
    for (const [id, btn] of modeButtons) {
      btn.classList.toggle('is-active', id === state.mode);
      btn.setAttribute('aria-pressed', id === state.mode ? 'true' : 'false');
    }
    const modeChanged = state.mode !== lastMode;
    const shotChanged = state.shotIndex !== lastShotIndex || state.shotTitle !== lastShotTitle;
    if (modeChanged || shotChanged) {
      const kicker = captionKicker(state);
      const title = state.shotTitle || state.modeLabel;
      const subtitle = state.shotSubtitle || state.hint || '';
      if (kicker !== lastKicker && el.shotKicker) el.shotKicker.textContent = kicker;
      if (el.shotTitle) el.shotTitle.textContent = title;
      if (el.shotSubtitle) el.shotSubtitle.textContent = subtitle;
      const nudgeText = captionNudge(state);
      if (el.nudge) {
        el.nudge.classList.toggle('is-visible', !!nudgeText);
        const label = el.nudge.querySelector('span');
        if (label && nudgeText && label.textContent !== nudgeText) label.textContent = nudgeText;
      }
      lastKicker = kicker;
      lastShotTitle = state.shotTitle;
      if (el.caption) {
        el.caption.classList.toggle('is-cinematic', state.mode === 'cinematic');
        if (animate && lastMode !== null) playCaptionEntrance();
      }
    }
    lastMode = state.mode;
    lastShotIndex = state.shotIndex;
  }

  cameraRig.onChange = (state) => applyCameraState(state, true);
  applyCameraState(cameraRig.getState(), false);

  // ------------------------------------------------------------------ loading helpers
  function setLoading(progress, step, label) {
    loadProgress = clamp(progress, 0, 1);
    if (el.loadFill) el.loadFill.style.width = `${Math.round(loadProgress * 100)}%`;
    if (el.loadPercent) el.loadPercent.textContent = `${Math.round(loadProgress * 100)}%`;
    if (step && el.loadStep) el.loadStep.textContent = step;
    if (label && el.loadLabel) el.loadLabel.textContent = label;
  }

  function finishLoading() {
    setLoading(1, 'Ready for boarding', 'Welcome to Aurelia');
    if (el.loading) {
      // Let the 100% state paint before fading the overlay.
      window.setTimeout(() => el.loading.classList.add('is-done'), 180);
    }
  }

  function showError(message) {
    if (el.loadError) {
      el.loadError.hidden = false;
      el.loadError.textContent = String(message || 'Unknown error');
    }
    if (el.loadLabel) el.loadLabel.textContent = 'Something went wrong while building the skyline.';
    if (el.loading) el.loading.classList.remove('is-done');
  }

  // ------------------------------------------------------------------ toasts
  function toast(content, { duration = 2600, dotColor = '' } = {}) {
    if (!el.toastStack) return;
    while (el.toastStack.children.length >= 3) el.toastStack.firstElementChild.remove();
    const node = document.createElement('div');
    node.className = 'toast';
    const dot = document.createElement('span');
    dot.className = 'toast-dot';
    if (dotColor) dot.style.background = dotColor;
    const text = document.createElement('span');
    if (content instanceof Node) text.appendChild(content);
    else text.innerHTML = content;
    node.append(dot, text);
    el.toastStack.appendChild(node);
    window.setTimeout(() => {
      node.classList.add('is-leaving');
      window.setTimeout(() => node.remove(), 320);
    }, duration);
  }

  // ------------------------------------------------------------------ time controls
  function syncTimeUi(env) {
    const hours = env && Number.isFinite(env.timeOfDay) ? env.timeOfDay : 17.35;
    const clockText = formatClock(hours);
    if (clockText !== lastClockText && el.clock) {
      el.clock.textContent = clockText;
      lastClockText = clockText;
    }
    if (!scrubbing && el.scrub) {
      const v = String(hours);
      if (document.activeElement !== el.scrub || !scrubbing) el.scrub.value = v;
    }
    const period = periodFor(hours, env);
    if (period !== lastPeriod && el.period) {
      el.period.textContent = period;
      lastPeriod = period;
    }
    const ariaClock = `${clockText} · ${period}`;
    if (ariaClock !== lastAriaClock && el.scrub) {
      el.scrub.setAttribute('aria-valuetext', ariaClock);
      lastAriaClock = ariaClock;
    }
    const mood = themePeriod(hours);
    if (mood !== currentPeriod) {
      currentPeriod = mood;
      document.body.dataset.period = mood;
    }
    const isNight = env ? (env.nightFactor > 0.48 || (env.sunElevation !== undefined && env.sunElevation < -0.04)) : false;
    if (isNight !== lastOrbNight && el.skyOrb) {
      el.skyOrb.classList.toggle('is-night', isNight);
      lastOrbNight = isNight;
    }
    let activePreset = '';
    for (const name of PRESET_ORDER) {
      if (circularDistance(hours, PRESET_HOURS[name]) < 0.65) {
        activePreset = name;
        break;
      }
    }
    if (activePreset !== lastPreset) {
      for (const btn of el.presetBtns) {
        btn.classList.toggle('is-active', btn.dataset.preset === activePreset);
        btn.setAttribute('aria-pressed', btn.dataset.preset === activePreset ? 'true' : 'false');
      }
      lastPreset = activePreset;
    }
  }

  if (el.scrub) {
    el.scrub.addEventListener('pointerdown', () => { scrubbing = true; });
    window.addEventListener('pointerup', () => { scrubbing = false; });
    el.scrub.addEventListener('input', () => {
      const v = parseFloat(el.scrub.value);
      if (Number.isFinite(v)) actions.setTimeOfDay(v, { immediate: true, source: 'scrub' });
    });
    el.scrub.addEventListener('change', () => { scrubbing = false; });
  }

  for (const btn of el.presetBtns) {
    btn.addEventListener('click', () => {
      const name = btn.dataset.preset;
      actions.setPreset(name);
      toast(`<strong>${PRESET_LABELS[name] || name}</strong> · ${name === 'day' ? 'clear skies over the archipelago' : name === 'night' ? 'lanterns and starlight' : name === 'golden' ? 'the golden hour glow' : name === 'dusk' ? 'violet skies and city lights' : 'first light on the cloud sea'}`);
      btn.blur();
    });
  }

  function toggleAutoCycle() {
    const next = typeof actions.setAutoTime === 'function' ? actions.setAutoTime(!autoOn) : !autoOn;
    autoOn = next === undefined ? !autoOn : !!next;
    if (el.autoBtn) {
      el.autoBtn.classList.toggle('is-on', autoOn);
      el.autoBtn.setAttribute('aria-checked', autoOn ? 'true' : 'false');
    }
    toast(autoOn ? '<strong>Day/night cycle</strong> resumed' : '<strong>Day/night cycle</strong> paused on this hour', { duration: 2000 });
  }

  if (el.autoBtn) {
    el.autoBtn.addEventListener('click', () => {
      toggleAutoCycle();
      el.autoBtn.blur();
    });
  }

  // ------------------------------------------------------------------ tools
  function setPaused(next) {
    paused = !!next;
    document.body.classList.toggle('is-paused', paused);
    if (el.pauseBtn) {
      el.pauseBtn.classList.toggle('is-active', paused);
      const label = el.pauseBtn.querySelector('span');
      if (label) label.textContent = paused ? 'Resume' : 'Pause';
      const icon = el.pauseBtn.querySelector('svg path');
      if (icon) icon.setAttribute('d', paused ? 'M8 5l11 7-11 7z' : 'M7 5h3.4v14H7zM13.6 5H17v14h-3.4z');
    }
  }

  function doTogglePause() {
    if (typeof actions.togglePause === 'function') {
      const state = actions.togglePause();
      if (typeof state === 'boolean') setPaused(state);
    }
  }

  if (el.pauseBtn) {
    el.pauseBtn.addEventListener('click', () => { doTogglePause(); el.pauseBtn.blur(); });
  }

  if (el.qualityBtn) {
    el.qualityBtn.addEventListener('click', () => {
      const level = typeof actions.cycleQuality === 'function' ? actions.cycleQuality() : null;
      if (level && el.qualityLabel) el.qualityLabel.textContent = `Quality · ${level[0].toUpperCase()}${level.slice(1)}`;
      if (level) toast(`<strong>Render quality</strong> · ${level}`, { duration: 1900 });
      el.qualityBtn.blur();
    });
  }

  if (el.photoBtn) {
    el.photoBtn.addEventListener('click', () => {
      if (typeof actions.takePostcard === 'function') {
        actions.takePostcard();
        toast('<strong>Postcard saved</strong> · Aurelia, city in the clouds', { duration: 2600 });
      }
      el.photoBtn.blur();
    });
  }

  function setHidden(next) {
    hidden = !!next;
    if (hidden) setHelpOpen(false);
    document.body.classList.toggle('ui-hidden', hidden);
    return hidden;
  }

  if (el.hideBtn) {
    el.hideBtn.addEventListener('click', () => { setHidden(true); el.hideBtn.blur(); });
  }

  // ------------------------------------------------------------------ help popover
  function setHelpOpen(open) {
    const next = !!open && !hidden;
    if (next === helpOpen) return;
    helpOpen = next;
    if (el.helpPopover) {
      el.helpPopover.classList.toggle('is-open', helpOpen);
      el.helpPopover.setAttribute('aria-hidden', helpOpen ? 'false' : 'true');
    }
    if (el.helpBtn) el.helpBtn.setAttribute('aria-expanded', helpOpen ? 'true' : 'false');
  }

  if (el.helpBtn) {
    el.helpBtn.addEventListener('click', () => {
      setHelpOpen(!helpOpen);
      el.helpBtn.blur();
    });
  }

  if (el.helpClose) {
    el.helpClose.addEventListener('click', () => {
      setHelpOpen(false);
      if (el.helpBtn) el.helpBtn.focus({ preventScroll: true });
    });
  }

  function onDocumentPointerDown(e) {
    if (!helpOpen) return;
    const target = e.target;
    if (el.helpPopover && el.helpPopover.contains(target)) return;
    if (el.helpBtn && el.helpBtn.contains(target)) return;
    setHelpOpen(false);
  }
  window.addEventListener('pointerdown', onDocumentPointerDown, true);

  // ------------------------------------------------------------------ hints placement
  let hintsFrame = 0;
  let hintsObserver = null;

  function layoutHints() {
    if (!el.hints || !el.dock || !el.toolDock) return;
    if (window.matchMedia('(max-width: 980px)').matches) {
      if (helpOpen) setHelpOpen(false);
      return;
    }
    el.hints.classList.remove('is-tight', 'is-collapsed');
    el.hints.style.left = '';
    const dockRect = el.dock.getBoundingClientRect();
    const toolRect = el.toolDock.getBoundingClientRect();
    if (!dockRect.width || !toolRect.width) {
      el.hints.classList.add('is-collapsed');
      return;
    }
    const gap = toolRect.left - dockRect.right;
    if (gap < 140) {
      el.hints.classList.add('is-collapsed');
      return;
    }
    let hintsRect = el.hints.getBoundingClientRect();
    if (hintsRect.width > gap - 26) {
      el.hints.classList.add('is-tight');
      hintsRect = el.hints.getBoundingClientRect();
    }
    if (hintsRect.width > gap - 26) {
      el.hints.classList.add('is-collapsed');
      return;
    }
    el.hints.style.left = `${Math.round(dockRect.right + gap / 2)}px`;
  }

  function scheduleHintsLayout() {
    if (hintsFrame) return;
    hintsFrame = window.requestAnimationFrame(() => {
      hintsFrame = 0;
      layoutHints();
    });
  }

  if (typeof ResizeObserver !== 'undefined') {
    hintsObserver = new ResizeObserver(scheduleHintsLayout);
    if (el.dock) hintsObserver.observe(el.dock);
    if (el.toolDock) hintsObserver.observe(el.toolDock);
    if (el.hints) hintsObserver.observe(el.hints);
  }
  window.addEventListener('resize', scheduleHintsLayout);
  scheduleHintsLayout();

  // ------------------------------------------------------------------ keyboard
  function onKeyDown(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const target = e.target;
    const tag = target && target.tagName ? target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    const key = e.key;
    if (key >= '1' && key <= '5') {
      const mode = cameraRig.getModes()[Number(key) - 1];
      if (mode) {
        actions.setCameraMode(mode.id);
        e.preventDefault();
      }
      return;
    }
    if (e.code === 'Space') {
      doTogglePause();
      e.preventDefault();
      return;
    }
    const lower = key.toLowerCase();
    if (lower === 'h') {
      e.preventDefault();
      setHidden(!hidden);
      return;
    }
    if (lower === 't') {
      e.preventDefault();
      const env = sky.getEnv();
      const current = env ? env.timeOfDay : 12;
      let nearest = 0;
      let best = 1e9;
      for (let i = 0; i < PRESET_ORDER.length; i++) {
        const d = circularDistance(current, PRESET_HOURS[PRESET_ORDER[i]]);
        if (d < best) { best = d; nearest = i; }
      }
      const nextName = PRESET_ORDER[(nearest + (best < 0.5 ? 1 : 0)) % PRESET_ORDER.length];
      actions.setPreset(nextName);
      toast(`<strong>${PRESET_LABELS[nextName] || nextName}</strong> · time changes to ${formatClock(PRESET_HOURS[nextName])}`);
      return;
    }
    if (lower === 'c') {
      e.preventDefault();
      const modes = cameraRig.getModes();
      const idx = modes.findIndex((m) => m.id === cameraRig.getMode());
      actions.setCameraMode(modes[(idx + 1) % modes.length].id);
      return;
    }
    if (lower === 'a') {
      e.preventDefault();
      toggleAutoCycle();
      return;
    }
    if (lower === 'f') {
      e.preventDefault();
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.().catch(() => {});
      return;
    }
    if (cameraRig.getMode() === 'cinematic' && (key === 'ArrowRight' || key === 'ArrowLeft')) {
      e.preventDefault();
      cameraRig.skipShot(key === 'ArrowRight' ? 1 : -1);
      return;
    }
    if (key === '?' || (key === '/' && e.shiftKey)) {
      e.preventDefault();
      setHelpOpen(!helpOpen);
      return;
    }
    if (lower === 'escape') {
      if (helpOpen) {
        setHelpOpen(false);
        e.preventDefault();
        return;
      }
      if (hidden) setHidden(false);
    }
  }
  window.addEventListener('keydown', onKeyDown);

  // ------------------------------------------------------------------ minimap
  const MAP_BOUNDS = { minX: -172, maxX: 168, minZ: -84, maxZ: 116 };
  const mapState = {
    cssW: 264, cssH: 136, dpr: 1, ready: false,
    staticCanvas: document.createElement('canvas'),
    points: new Map(),
    islands: [],
  };

  // Precompute island outlines in world space.
  for (const island of ISLANDS) {
    const outline = [];
    const N = 84;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      let r = Math.max(island.rx, island.rz) * 1.25;
      // Shape function is monotone enough in radius for a bisection on each ray.
      let lo = 0;
      let hi = r * 1.1;
      for (let k = 0; k < 14; k++) {
        const mid = (lo + hi) / 2;
        const x = island.cx + Math.cos(a) * mid;
        const z = island.cz + Math.sin(a) * mid;
        if (isInIsland(island, x, z)) lo = mid; else hi = mid;
      }
      r = (lo + hi) / 2;
      outline.push([island.cx + Math.cos(a) * r, island.cz + Math.sin(a) * r]);
    }
    mapState.islands.push({ island, outline });
  }
  for (const routeId of Object.keys(ROUTE_DEFS)) {
    const samples = getRouteSamples(routeId, 260);
    mapState.points.set(routeId, samples.map((p) => [p.x, p.z]));
  }
  const stationPts = STATIONS.map((s) => {
    const p = stationPosition(s.id);
    return { ...s, x: p.x, z: p.z };
  });

  function mapXY(x, z, w, h) {
    const bw = MAP_BOUNDS.maxX - MAP_BOUNDS.minX;
    const bh = MAP_BOUNDS.maxZ - MAP_BOUNDS.minZ;
    const s = Math.min(w / bw, h / bh);
    const ox = (w - bw * s) / 2;
    const oy = (h - bh * s) / 2;
    return [ox + (x - MAP_BOUNDS.minX) * s, oy + (z - MAP_BOUNDS.minZ) * s, s];
  }

  function buildMapStatic() {
    const c = mapState.staticCanvas;
    c.width = Math.max(1, Math.round(mapState.cssW * mapState.dpr));
    c.height = Math.max(1, Math.round(mapState.cssH * mapState.dpr));
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(mapState.dpr, 0, 0, mapState.dpr, 0, 0);
    const w = mapState.cssW, h = mapState.cssH;
    ctx.clearRect(0, 0, w, h);

    // Subtle latitude/longitude grid.
    ctx.strokeStyle = 'rgba(190, 215, 255, 0.055)';
    ctx.lineWidth = 1;
    for (let gx = -150; gx <= 150; gx += 50) {
      const [x1, y1] = mapXY(gx, MAP_BOUNDS.minZ, w, h);
      const [x2, y2] = mapXY(gx, MAP_BOUNDS.maxZ, w, h);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    for (let gz = -50; gz <= 100; gz += 50) {
      const [x1, y1] = mapXY(MAP_BOUNDS.minX, gz, w, h);
      const [x2, y2] = mapXY(MAP_BOUNDS.maxX, gz, w, h);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }

    // Islands.
    for (const { island, outline } of mapState.islands) {
      ctx.beginPath();
      outline.forEach(([x, z], i) => {
        const [px, py] = mapXY(x, z, w, h);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.closePath();
      const isMain = island.id === 'main';
      ctx.fillStyle = isMain ? 'rgba(176, 196, 226, 0.16)' : 'rgba(164, 190, 224, 0.14)';
      ctx.fill();
      ctx.strokeStyle = isMain ? 'rgba(212, 228, 255, 0.42)' : 'rgba(200, 220, 250, 0.34)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }

    // Routes: soft under-glow + crisp stroke.
    for (const [routeId, pts] of mapState.points) {
      const color = routeId === 'orbital' ? '#ffc857' : '#59dcff';
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      pts.forEach(([x, z], i) => {
        const [px, py] = mapXY(x, z, w, h);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.strokeStyle = routeId === 'orbital' ? 'rgba(255, 190, 70, 0.18)' : 'rgba(70, 200, 255, 0.2)';
      ctx.lineWidth = 5.2;
      ctx.stroke();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.7;
      ctx.stroke();
    }

    // Island names (skip the main island, which is fully readable from its shape).
    const islandLabels = [
      { text: 'AERIE', x: 120, z: 0, dx: 0, dy: 14, align: 'center' },
      { text: 'BLOSSOM', x: -120, z: 0, dx: 0, dy: 14, align: 'center' },
      { text: 'LANTERN', x: 54, z: 93, dx: 0, dy: -10, align: 'center' },
    ];
    ctx.font = '700 6.5px ui-sans-serif, system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    for (const label of islandLabels) {
      const [px, py] = mapXY(label.x, label.z, w, h);
      ctx.textAlign = label.align;
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = 'rgba(5, 9, 22, 0.82)';
      ctx.strokeText(label.text, px + label.dx, py + label.dy);
      ctx.fillStyle = 'rgba(235, 243, 255, 0.68)';
      ctx.fillText(label.text, px + label.dx, py + label.dy);
    }

    // Junction diamonds.
    for (const c0 of CROSSINGS) {
      const [px, py] = mapXY(c0.x, c0.z, w, h);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#0b142c';
      ctx.strokeStyle = '#fff1d2';
      ctx.lineWidth = 1.2;
      ctx.fillRect(-3.2, -3.2, 6.4, 6.4);
      ctx.strokeRect(-3.2, -3.2, 6.4, 6.4);
      ctx.restore();
    }

    // Stations: small ringed dots, terminals get a halo ring.
    for (const st of stationPts) {
      const [px, py] = mapXY(st.x, st.z, w, h);
      const terminal = st.id === 'blossom' || st.id === 'aerie';
      const r = terminal ? 3 : 2.2;
      const color = st.routeId === 'orbital' ? '#ffd27a' : '#8be6ff';
      if (terminal) {
        ctx.beginPath();
        ctx.arc(px, py, r + 3.1, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(236, 244, 255, 0.42)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(px, py, r + 1.3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(6, 11, 26, 0.94)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px - r * 0.28, py - r * 0.28, Math.max(0.7, r * 0.32), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
      ctx.fill();
    }

    // North marker.
    ctx.fillStyle = 'rgba(232, 242, 255, 0.5)';
    ctx.font = '600 8px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('N', 7, 12);
    ctx.beginPath();
    ctx.moveTo(10.5, 15.5); ctx.lineTo(7.5, 20); ctx.lineTo(13.5, 20); ctx.closePath();
    ctx.fillStyle = 'rgba(232, 242, 255, 0.4)';
    ctx.fill();

    mapState.ready = true;
  }

  function resizeMap() {
    if (!el.map) return;
    const rect = el.map.getBoundingClientRect();
    const w = Math.round(rect.width);
    const h = Math.round(rect.height);
    if (w < 10 || h < 10) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (w === mapState.cssW && h === mapState.cssH && dpr === mapState.dpr && mapState.ready) return;
    mapState.cssW = w;
    mapState.cssH = h;
    mapState.dpr = dpr;
    el.map.width = Math.round(w * dpr);
    el.map.height = Math.round(h * dpr);
    buildMapStatic();
  }

  let resizeObserver = null;
  if (el.map && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => { resizeMap(); });
    resizeObserver.observe(el.map);
  }
  window.addEventListener('resize', resizeMap);
  resizeMap();

  function drawMap() {
    if (!el.map) return;
    resizeMap();
    if (!mapState.ready) return;
    const ctx = el.map.getContext('2d');
    if (!ctx) return;
    const w = mapState.cssW, h = mapState.cssH, dpr = mapState.dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(mapState.staticCanvas, 0, 0, w, h);

    // Camera view indicator (clamped gently to map bounds).
    const cam = cameraRig.camera;
    if (cam) {
      const [cx, cy] = mapXY(clamp(cam.position.x, MAP_BOUNDS.minX, MAP_BOUNDS.maxX), clamp(cam.position.z, MAP_BOUNDS.minZ, MAP_BOUNDS.maxZ), w, h);
      const dir = cam.getWorldDirection(tmpDir);
      const ang = Math.atan2(dir.z, dir.x);
      const [ar, ag, ab] = PERIOD_RGB[currentPeriod] || PERIOD_RGB.golden;
      // Soft period-tinted view cone.
      const coneR = 40;
      const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, coneR);
      grad.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, 0.34)`);
      grad.addColorStop(0.55, `rgba(${ar}, ${ag}, ${ab}, 0.12)`);
      grad.addColorStop(1, `rgba(${ar}, ${ag}, ${ab}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, coneR, ang - 0.44, ang + 0.44);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 0.32)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang - 0.44) * 35, cy + Math.sin(ang - 0.44) * 35);
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang + 0.44) * 35, cy + Math.sin(ang + 0.44) * 35);
      ctx.stroke();
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang + Math.PI / 2);
      ctx.beginPath();
      ctx.arc(0, 0, 6.4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(6, 11, 26, 0.55)';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -5.4); ctx.lineTo(3.9, 3.4); ctx.lineTo(0, 1.7); ctx.lineTo(-3.9, 3.4);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
      ctx.strokeStyle = 'rgba(8, 14, 30, 0.9)';
      ctx.lineWidth = 1;
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Trains.
    const list = trains && typeof trains.getTrains === 'function' ? trains.getTrains() : [];
    for (const t of list) {
      if (!t || !t.position) continue;
      const [px, py] = mapXY(t.position.x, t.position.z, w, h);
      const color = t.routeId === 'orbital' ? '#ffc857' : '#59dcff';
      ctx.beginPath();
      ctx.arc(px, py, 7.5, 0, Math.PI * 2);
      ctx.fillStyle = t.routeId === 'orbital' ? 'rgba(255, 200, 87, 0.16)' : 'rgba(89, 220, 255, 0.18)';
      ctx.fill();
      const angle = Math.atan2(Math.cos(t.heading || 0), Math.sin(t.heading || 0));
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle);
      roundRect(ctx, -5.4, -2.4, 10.8, 4.8, 2.2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(8, 14, 30, 0.9)';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(3.4, 0, 1.05, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.fill();
      if (t.state === 'boarding' || t.state === 'holding') {
        ctx.beginPath();
        ctx.arc(0, 0, 8.6, 0, Math.PI * 2);
        ctx.strokeStyle = t.state === 'holding' ? 'rgba(255, 180, 110, 0.85)' : 'rgba(160, 255, 224, 0.8)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  const tmpDir = new THREE.Vector3(0, 0, -1);

  // ------------------------------------------------------------------ arrivals board
  function routeBadge(t) {
    return t.routeId === 'orbital' ? 'ORB' : 'SKY';
  }

  function updateArrivals(now) {
    if (!el.arrivals) return;
    const list = trains && typeof trains.getTrains === 'function' ? trains.getTrains().slice() : [];
    const upcoming = list
      .filter((t) => t && t.nextStation)
      .sort((a, b) => (a.distanceToNextStation ?? 999) - (b.distanceToNextStation ?? 999));
    const chosen = upcoming.slice(0, 3);
    const rows = chosen.map((t) => {
      const eta = t.distanceToNextStation ?? 999;
      let etaText;
      let cls = '';
      if (t.state === 'boarding') { etaText = 'Boarding'; cls = 'is-boarding'; }
      else if (t.state === 'holding') { etaText = 'Signal hold'; cls = 'is-holding'; }
      else if (eta < 3) { etaText = `${Math.max(1, Math.round(eta))}s`; }
      else { etaText = `${Math.max(1, Math.round(t.nextStation.eta ?? eta / Math.max(t.speed || 8, 4)))}s`; }
      return {
        cls,
        html: `<div class="arrival-row ${cls}">
          <span class="arrival-badge ${t.routeId}">${routeBadge(t)}</span>
          <span class="arrival-main">
            <span class="arrival-train">${t.name || `${ROUTE_DEFS[t.routeId]?.name || 'Train'} ${t.id || ''}`}</span>
            <span class="arrival-dest"><span class="arrow">→</span>${t.nextStation.name}</span>
          </span>
          <span class="arrival-eta">${etaText}</span>
        </div>`,
      };
    });
    const sig = rows.map((r) => r.html).join('|');
    if (sig !== lastArrivalsSig) {
      el.arrivals.innerHTML = rows.length ? rows.map((r) => r.html).join('') : '<div class="arrival-row"><span></span><span class="arrival-dest">All trains in service</span><span></span></div>';
      lastArrivalsSig = sig;
    }
  }

  // ------------------------------------------------------------------ update loop
  function update(dt, elapsed) {
    if (disposed) return;
    const env = sky && typeof sky.getEnv === 'function' ? sky.getEnv() : null;

    // Camera caption progress every frame.
    const camState = cameraRig.getState();
    if (camState.mode !== lastMode || camState.shotIndex !== lastShotIndex || camState.shotTitle !== lastShotTitle) {
      applyCameraState(camState, true);
    }
    if (el.shotFill) {
      el.shotFill.style.width = camState.mode === 'cinematic' ? `${(camState.shotProgress * 100).toFixed(1)}%` : '0%';
    }

    if (elapsed - lastUiTick > 0.07) {
      lastUiTick = elapsed;
      syncTimeUi(env);
    }
    if (elapsed - lastMapTick > 0.045) {
      lastMapTick = elapsed;
      drawMap();
    }
    if (elapsed - lastArrivalsTick > 0.25) {
      lastArrivalsTick = elapsed;
      updateArrivals(elapsed);
    }
  }

  function dispose() {
    disposed = true;
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('resize', resizeMap);
    window.removeEventListener('resize', scheduleHintsLayout);
    window.removeEventListener('pointerdown', onDocumentPointerDown, true);
    if (resizeObserver) resizeObserver.disconnect();
    if (hintsObserver) hintsObserver.disconnect();
    if (hintsFrame) window.cancelAnimationFrame(hintsFrame);
  }

  return {
    update,
    toast,
    setLoading,
    finishLoading,
    showError,
    setPaused,
    setHidden,
    setAutoOn(v) {
      autoOn = !!v;
      if (el.autoBtn) {
        el.autoBtn.classList.toggle('is-on', autoOn);
        el.autoBtn.setAttribute('aria-checked', autoOn ? 'true' : 'false');
      }
    },
    dispose,
    elements: el,
  };
}
