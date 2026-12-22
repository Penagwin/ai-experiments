import { bus, formatClock } from './state.js';

const WEATHER_ORDER = ['clear', 'overcast', 'rain', 'storm'];
const WEATHER_LABELS = { clear: 'Clear', overcast: 'Overcast', rain: 'Rain', storm: 'Storm' };

const CAMERA_PRESETS = [
  { id: 'overview', name: 'Overview', position: [95, 62, 115], target: [0, 14, 0] },
  { id: 'shipyard', name: 'Shipyard', position: [122, 36, 58], target: [95, 4, 20] },
  { id: 'trainyard', name: 'Trainyard', position: [-126, 32, 28], target: [-95, 4, -10] },
  { id: 'spire', name: 'Spire', position: [24, 40, 30], target: [0, 34, 0] },
  { id: 'docks', name: 'Docks', position: [108, 22, 54], target: [82, 0, 20] },
];

const FALLBACK_DISTRICTS = [
  { id: 'main', name: 'Main City' },
  { id: 'east', name: 'East Shipyard' },
  { id: 'west', name: 'West Trainyard' },
  { id: 'spire', name: 'Central Spire' },
  { id: 'docks', name: 'Docks' },
];

const nowMs = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const capitalise = (value) => (value ? String(value).charAt(0).toUpperCase() + String(value).slice(1) : '—');

export function initUI(state, apis = {}) {
  if (typeof document === 'undefined') {
    return { update() {}, setLoadingDone() {} };
  }
  const appState = state && typeof state === 'object' ? state : {};
  const ctx = apis?.ctx ?? (apis?.camera ? apis : {});
  const world = apis?.world;
  const rails = apis?.rails;
  const airships = apis?.airships;
  const weather = apis?.weather;
  const logistics = apis?.logistics;
  const camera = ctx?.camera;
  const controls = ctx?.controls;

  const root = document.getElementById('app') ?? document.body;
  const ensureElement = (id, tag = 'div') => {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement(tag);
      el.id = id;
      root.appendChild(el);
    }
    return el;
  };
  const makeEl = (tag, className = '', text = '') => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  };
  const makeButton = (label, { onClick, active = false, pressed = null, dataset = {} } = {}) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn' + (active ? ' active' : '');
    button.textContent = label;
    if (pressed !== null) button.setAttribute('aria-pressed', String(Boolean(pressed)));
    for (const [key, value] of Object.entries(dataset)) button.dataset[key] = value;
    if (onClick) button.addEventListener('click', onClick);
    return button;
  };

  // Header title (preserve static markup from index.html when present).
  const header = ensureElement('hud-header', 'header');
  header.classList.add('hud-header');
  if (!header.querySelector('h1')) {
    header.appendChild(makeEl('h1', '', 'Voxel City in the Clouds'));
  }
  if (!header.querySelector('.subtitle')) {
    header.appendChild(makeEl('p', 'subtitle', 'Steampunk Skyline · Brass & Steam'));
  }

  // Panels.
  const statsEl = ensureElement('stats', 'aside');
  statsEl.classList.add('panel', 'stats-panel');
  const controlsEl = ensureElement('controls', 'section');
  controlsEl.classList.add('panel', 'controls-panel');
  const tickerEl = ensureElement('ticker', 'div');
  tickerEl.classList.add('panel', 'ticker-panel');
  const loadingEl = document.getElementById('loading');

  // --- Stats (refreshed at 4 Hz from update()) ---
  statsEl.innerHTML = '';
  statsEl.appendChild(makeEl('h2', '', 'Telemetry'));
  const statRefs = {};
  const addStat = (id, label) => {
    const row = makeEl('div', 'stat-row');
    row.dataset.stat = id;
    const dt = makeEl('dt', '', label);
    const dd = makeEl('dd', '', '—');
    dd.id = `stat-${id}`;
    const wrapper = document.createElement('div');
    wrapper.className = 'stat';
    wrapper.append(dt, dd);
    statRefs[id] = dd;
    return wrapper;
  };
  const statsList = document.createElement('dl');
  statsList.className = 'stats-list';
  statsList.append(
    addStat('fps', 'FPS'),
    addStat('clock', 'Clock'),
    addStat('delivered', 'Cargo Delivered'),
    addStat('shipped', 'Cargo Shipped'),
    addStat('in-transit', 'Cargo In Transit'),
    addStat('trains', 'Trains'),
    addStat('ships', 'Airships'),
    addStat('weather', 'Weather'),
    addStat('wind', 'Wind'),
  );
  statsEl.appendChild(statsList);

  const formatWindSpeed = (speed) => (typeof speed === 'number' && Number.isFinite(speed)
    ? `${Math.round(speed * 10) / 10} m/s`
    : null);
  const windTextFromValue = (value) => {
    const direct = formatWindSpeed(value);
    if (direct) return direct;
    if (value && typeof value === 'object') {
      // THREE.Vector3 (and other vector-likes): magnitude via .length().
      if (typeof value.length === 'function') {
        try {
          const fromLength = formatWindSpeed(value.length());
          if (fromLength) return fromLength;
        } catch {
          /* fall through to speed fields below */
        }
      }
      return formatWindSpeed(value.speed ?? value.value ?? value.current);
    }
    return null;
  };
  const windText = () => {
    try {
      if (typeof weather?.getWind === 'function') {
        const formatted = windTextFromValue(weather.getWind());
        if (formatted) return formatted;
      }
      return windTextFromValue(weather?.wind ?? weather?.windSpeed) ?? '—';
    } catch {
      return '—';
    }
  };
  const refreshStats = () => {
    const cargo = logistics?.stats && typeof logistics.stats === 'object' ? logistics.stats : {};
    const fallbackCargo = appState.cargoStats ?? {};
    const set = (id, value) => { if (statRefs[id]) statRefs[id].textContent = String(value); };
    set('fps', Math.round(Number(appState.fps) || 0));
    try { set('clock', formatClock(appState.time ?? 0)); } catch { set('clock', '—'); }
    set('delivered', cargo.delivered ?? fallbackCargo.delivered ?? 0);
    set('shipped', cargo.shipped ?? fallbackCargo.shipped ?? 0);
    set('in-transit', cargo.inTransit ?? cargo.in_transit ?? cargo.transit ?? fallbackCargo.inTransit ?? 0);
    set('trains', appState.trainsActive || rails?.trains?.length || 0);
    set('ships', appState.shipsActive || airships?.ships?.length || 0);
    set('weather', capitalise(appState.weather));
    set('wind', windText());
  };

  // --- Camera tween (reused plain vectors; no per-tween allocation) ---
  const _fromPos = { x: 0, y: 0, z: 0 };
  const _toPos = { x: 0, y: 0, z: 0 };
  const _fromTarget = { x: 0, y: 0, z: 0 };
  const _toTarget = { x: 0, y: 0, z: 0 };
  let cameraTween = null;
  let activeCameraButton = null;
  const lerpInto = (target, from, to, t) => {
    target.x = from.x + (to.x - from.x) * t;
    target.y = from.y + (to.y - from.y) * t;
    target.z = from.z + (to.z - from.z) * t;
  };
  const startCameraPreset = (preset, button = null) => {
    if (!camera?.position || !controls?.target) return;
    _fromPos.x = camera.position.x; _fromPos.y = camera.position.y; _fromPos.z = camera.position.z;
    _toPos.x = preset.position[0]; _toPos.y = preset.position[1]; _toPos.z = preset.position[2];
    _fromTarget.x = controls.target.x; _fromTarget.y = controls.target.y; _fromTarget.z = controls.target.z;
    _toTarget.x = preset.target[0]; _toTarget.y = preset.target[1]; _toTarget.z = preset.target[2];
    cameraTween = { elapsed: 0, duration: 1.2 };
    if (activeCameraButton) activeCameraButton.classList.remove('active');
    activeCameraButton = button;
    if (button) button.classList.add('active');
  };
  const advanceCameraTween = (dtSeconds) => {
    if (!cameraTween || !camera?.position || !controls?.target) { cameraTween = null; return; }
    cameraTween.elapsed += dtSeconds;
    const progress = Math.min(1, cameraTween.elapsed / cameraTween.duration);
    const eased = easeInOutCubic(progress);
    lerpInto(camera.position, _fromPos, _toPos, eased);
    lerpInto(controls.target, _fromTarget, _toTarget, eased);
    if (progress >= 1) cameraTween = null;
    controls.update?.();
  };
  controls?.addEventListener?.('start', () => { cameraTween = null; });

  // --- Controls ---
  controlsEl.innerHTML = '';
  const group = (heading) => {
    const section = makeEl('div', 'hud-group');
    section.appendChild(makeEl('h2', '', heading));
    const body = makeEl('div', 'hud-group-body');
    section.appendChild(body);
    controlsEl.appendChild(section);
    return body;
  };

  // Weather.
  const weatherButtons = new Map();
  const weatherBody = group('Weather');
  for (const name of WEATHER_ORDER) {
    const button = makeButton(WEATHER_LABELS[name], {
      active: appState.weather === name,
      dataset: { weather: name },
      onClick: () => setWeather(name),
    });
    weatherButtons.set(name, button);
    weatherBody.appendChild(button);
  }
  function setWeather(name) {
    if (!WEATHER_ORDER.includes(name)) return;
    appState.weather = name;
    try { weather?.setWeather?.(name); } catch (e) { console.warn('[ui] setWeather', e); }
    for (const [key, button] of weatherButtons) button.classList.toggle('active', key === name);
  }
  const cycleWeather = () => {
    const next = WEATHER_ORDER[(WEATHER_ORDER.indexOf(appState.weather) + 1) % WEATHER_ORDER.length];
    setWeather(next);
  };

  // Pause + speed.
  const simBody = group('Simulation');
  const pauseButton = makeButton('Pause', { onClick: togglePause });
  simBody.appendChild(pauseButton);
  const speedButtons = new Map();
  for (const speed of [1, 2, 4]) {
    const button = makeButton(`${speed}x`, {
      active: appState.speed === speed,
      dataset: { speed: String(speed) },
      onClick: () => setSpeed(speed),
    });
    speedButtons.set(speed, button);
    simBody.appendChild(button);
  }
  function togglePause() {
    appState.paused = !appState.paused;
    syncPauseButton();
  }
  function syncPauseButton() {
    pauseButton.textContent = appState.paused ? 'Resume' : 'Pause';
    pauseButton.classList.toggle('active', Boolean(appState.paused));
    pauseButton.setAttribute('aria-pressed', String(Boolean(appState.paused)));
  }
  function setSpeed(speed) {
    appState.speed = speed;
    for (const [value, button] of speedButtons) button.classList.toggle('active', value === speed);
  }
  syncPauseButton();

  // Camera presets.
  const cameraBody = group('Camera');
  CAMERA_PRESETS.forEach((preset) => {
    const button = makeButton(preset.name, {
      active: preset.id === 'overview',
      dataset: { camera: preset.id },
      onClick: () => startCameraPreset(preset, button),
    });
    if (preset.id === 'overview') activeCameraButton = button;
    cameraBody.appendChild(button);
  });

  // Display toggles.
  const displayBody = group('Display');
  const labelsButton = makeButton('Labels', {
    pressed: appState.showLabels !== false,
    onClick: () => setShowLabels(!appState.showLabels),
  });
  const pathsButton = makeButton('Paths', {
    pressed: Boolean(appState.showPaths),
    onClick: () => setShowPaths(!appState.showPaths),
  });
  const qualityButton = makeButton('', {
    pressed: appState.quality === 'low',
    onClick: () => {
      const next = appState.quality === 'low' ? 'high' : 'low';
      appState.quality = next;
      try { ctx?.setQuality?.(next); } catch (e) { console.warn('[ui] setQuality', e); }
      syncQualityButton();
    },
  });
  displayBody.append(labelsButton, pathsButton, qualityButton);
  function setShowLabels(on) {
    appState.showLabels = Boolean(on);
    try { world?.setShowLabels?.(appState.showLabels); } catch (e) { console.warn('[ui] setShowLabels', e); }
    if (world?.labels) world.labels.visible = appState.showLabels;
    labelsButton.classList.toggle('active', appState.showLabels);
    labelsButton.setAttribute('aria-pressed', String(appState.showLabels));
  }
  function setShowPaths(on) {
    appState.showPaths = Boolean(on);
    if (rails?.pathHighlight) rails.pathHighlight.visible = appState.showPaths;
    if (Array.isArray(rails?.pathHighlights)) {
      for (const highlight of rails.pathHighlights) if (highlight) highlight.visible = appState.showPaths;
    }
    pathsButton.classList.toggle('active', appState.showPaths);
    pathsButton.setAttribute('aria-pressed', String(appState.showPaths));
  }
  function syncQualityButton() {
    const low = appState.quality === 'low';
    qualityButton.textContent = `Quality: ${low ? 'Low' : 'High'}`;
    qualityButton.classList.toggle('active', low);
    qualityButton.setAttribute('aria-pressed', String(low));
  }
  setShowLabels(appState.showLabels !== false);
  setShowPaths(Boolean(appState.showPaths));
  syncQualityButton();

  // District buttons.
  const districts = (Array.isArray(world?.districts) && world.districts.length)
    ? world.districts.map((d) => ({ id: d.id ?? d.name, name: d.name ?? d.id })).filter((d) => d.id)
    : FALLBACK_DISTRICTS;
  const districtBody = group('Districts');
  const districtButtons = new Map();
  for (const district of districts) {
    const button = makeButton(district.name, {
      active: appState.selectedDistrict === district.id,
      dataset: { district: district.id },
      onClick: () => setDistrict(district.id),
    });
    districtButtons.set(district.id, button);
    districtBody.appendChild(button);
  }
  function setDistrict(id) {
    appState.selectedDistrict = id;
    try { world?.setHighlight?.(id); } catch (e) { console.warn('[ui] setHighlight', e); }
    for (const [key, button] of districtButtons) button.classList.toggle('active', key === id);
  }

  // --- Ticker (last 6 bus events) ---
  if (!tickerEl.querySelector('h2')) tickerEl.prepend(makeEl('h2', '', 'Shipment Ticker'));
  let tickerList = tickerEl.querySelector('ul');
  if (!tickerList) {
    tickerList = document.createElement('ul');
    tickerList.id = 'ticker-list';
    tickerList.className = 'ticker-list';
    tickerEl.appendChild(tickerList);
  }
  tickerList.innerHTML = '';
  const tickerTime = () => { try { return formatClock(appState.time ?? 0); } catch { return '00:00'; } };
  const describeEvent = (event, payload) => {
    if (typeof payload === 'string') return payload;
    if (!payload || typeof payload !== 'object') return event;
    const amount = payload.amount ?? payload.qty ?? payload.quantity;
    const suffix = amount !== undefined ? ` (${amount})` : '';
    switch (event) {
      case 'cargo-delivered': {
        const type = payload.type ?? payload.cargoType ?? payload.cargo ?? 'cargo';
        const to = payload.to ?? payload.destination ?? payload.warehouse ?? payload.district ?? payload.name;
        return to ? `Cargo delivered: ${type} → ${to}${suffix}` : `Cargo delivered: ${type}${suffix}`;
      }
      case 'train-arrived': {
        const station = payload.station ?? payload.stationName ?? payload.name ?? payload.id;
        return station ? `Train arrived at ${station}${suffix}` : `Train arrived${suffix}`;
      }
      case 'ship-docked': {
        const dock = payload.dock ?? payload.dockName ?? payload.station ?? payload.name ?? payload.id;
        return dock ? `Ship docked at ${dock}${suffix}` : `Ship docked${suffix}`;
      }
      case 'weather-changed': {
        const weatherName = payload.weather ?? payload.name ?? payload.value;
        return `Weather changed: ${WEATHER_LABELS[weatherName] ?? capitalise(weatherName)}`;
      }
      default: return event;
    }
  };
  const addTickerEntry = (event, payload) => {
    const item = makeEl('li', 'ticker-entry', `[${tickerTime()}] ${describeEvent(event, payload)}`);
    item.dataset.event = event;
    tickerList.prepend(item);
    while (tickerList.children.length > 6) tickerList.lastElementChild?.remove();
  };
  for (const event of ['cargo-delivered', 'train-arrived', 'ship-docked', 'weather-changed']) {
    bus?.on?.(event, (payload) => addTickerEntry(event, payload));
  }

  // --- Keyboard ---
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', (event) => {
      const target = event.target;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) return;
      if (event.key >= '1' && event.key <= '5') {
        const preset = CAMERA_PRESETS[Number(event.key) - 1];
        if (preset) {
          const button = [...cameraBody.querySelectorAll('button')].find((b) => b.dataset.camera === preset.id);
          startCameraPreset(preset, button ?? null);
        }
      } else if (event.key === ' ' || event.key === 'Spacebar') {
        event.preventDefault();
        togglePause();
      } else if ((event.key === 'w' || event.key === 'W') && !event.ctrlKey && !event.metaKey && !event.altKey) {
        cycleWeather();
      }
    });
  }

  let lastStatsMs = Number.NEGATIVE_INFINITY; // first update() renders immediately
  let lastUpdateMs = nowMs();
  function update(dt) {
    const now = nowMs();
    let dtSeconds = typeof dt === 'number' && Number.isFinite(dt) ? dt : (now - lastUpdateMs) / 1000;
    lastUpdateMs = now;
    if (dtSeconds < 0) dtSeconds = 0;
    advanceCameraTween(dtSeconds);
    if (now - lastStatsMs >= 250) { // 4 Hz
      lastStatsMs = now;
      refreshStats();
    }
  }

  function setLoadingDone() {
    if (!loadingEl) return;
    loadingEl.classList.add('hidden');
    loadingEl.style.display = 'none';
    loadingEl.setAttribute('aria-hidden', 'true');
  }

  return { update, setLoadingDone };
}
export default initUI;
