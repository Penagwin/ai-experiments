import * as THREE from 'three';
import { Path3, clamp, damp, smoothstep } from '../core/math.js';

/**
 * HUD / minimap / camera directors for Aetherhold.
 *
 * Owns all DOM (injected under document.body) plus camera director modes:
 * Orbit (cameraController = null), Cinematic spline tour, Follow Train,
 * Follow Airship, Top orbit. Director switches blend over 0.6 s so the
 * camera never jumps. Orbit controls themselves live in engine.js and are
 * never touched here — we only set sim.engine.cameraController and
 * sim.state (timeScale / weather).
 */

const AMBER = '#d8b46a';
const HUD_STYLE_ID = 'hud-style';

// ---------------------------------------------------------------- styles
const STYLE_CSS = `
#hud-vignette {
  position: fixed; inset: 0; pointer-events: none; z-index: 4;
  background: radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(8,6,3,0.45) 100%);
}
#hud-root {
  position: fixed; inset: 0; pointer-events: none; z-index: 10;
  font-family: Georgia, 'Times New Roman', serif; color: ${AMBER};
  user-select: none;
}
.hud-panel {
  position: absolute;
  background: rgba(20,16,10,0.72);
  border: 1px solid rgba(216,180,106,0.55);
  border-radius: 6px;
  box-shadow: 0 2px 16px rgba(0,0,0,0.5), inset 0 0 22px rgba(216,180,106,0.05);
  backdrop-filter: blur(3px);
  -webkit-backdrop-filter: blur(3px);
}
/* ---- title / stats panel (top-left) ---- */
#hud-title { top: 14px; left: 14px; padding: 10px 16px 12px; min-width: 218px; }
#hud-title h1 {
  margin: 0; font-size: 21px; font-weight: normal; letter-spacing: 7px;
  text-shadow: 0 0 18px rgba(216,180,106,0.35);
}
#hud-title .hud-sub {
  margin: 1px 0 8px; font-size: 10px; font-style: italic; letter-spacing: 1px;
  color: #8a7448;
}
#hud-stats {
  display: grid; grid-template-columns: auto auto; gap: 2px 14px;
  font-size: 12px;
}
#hud-stats .k {
  font-variant: small-caps; letter-spacing: 1px; font-size: 10.5px; color: #9a8455;
  text-align: right;
}
#hud-stats .v { color: #ecd9a8; font-variant-numeric: tabular-nums; }
/* ---- minimap (top-right) ---- */
#hud-minimap { top: 14px; right: 14px; padding: 7px 7px 4px; }
#hud-minimap canvas { display: block; width: 210px; height: 210px; }
#hud-minimap .hud-cap {
  margin-top: 3px; text-align: center; font-variant: small-caps;
  letter-spacing: 2px; font-size: 9.5px; color: #9a8455;
}
/* ---- event ticker (bottom-left) ---- */
#hud-ticker {
  position: absolute; left: 16px; bottom: 16px; width: 296px;
  display: flex; flex-direction: column; gap: 3px;
}
#hud-ticker .tick-line {
  font-size: 12px; font-style: italic; color: #e3cf9d;
  text-shadow: 0 1px 3px rgba(0,0,0,0.9);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  transition: opacity 0.4s linear;
}
#hud-ticker .tick-line::before { content: '— '; color: #9a8455; }
/* ---- control bar (bottom-center) ---- */
#hud-controls {
  left: 50%; transform: translateX(-50%); bottom: 14px;
  display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
  justify-content: center; padding: 6px 10px;
  pointer-events: auto; max-width: min(1020px, calc(100vw - 340px));
}
.hud-group { display: flex; align-items: center; gap: 5px; }
.hud-group .hud-lab {
  font-variant: small-caps; letter-spacing: 1.5px; font-size: 10px;
  color: #9a8455; margin-right: 2px;
}
.hud-sep { width: 1px; align-self: stretch; background: rgba(216,180,106,0.3); margin: 2px 2px; }
.hud-btn {
  font-family: Georgia, 'Times New Roman', serif;
  font-variant: small-caps; letter-spacing: 1px; font-size: 10.5px;
  color: ${AMBER}; background: rgba(48,38,20,0.85);
  border: 1px solid rgba(216,180,106,0.4); border-radius: 4px;
  padding: 4px 8px; cursor: pointer; line-height: 1.25;
}
.hud-btn:hover { background: rgba(84,66,34,0.9); border-color: rgba(216,180,106,0.75); }
.hud-btn.hud-on {
  background: ${AMBER}; color: #1a1408; border-color: #ecd9a8;
  box-shadow: 0 0 10px rgba(216,180,106,0.35);
}
`;

function injectStyle() {
  if (document.getElementById(HUD_STYLE_ID)) return;
  const el = document.createElement('style');
  el.id = HUD_STYLE_ID;
  el.textContent = STYLE_CSS;
  document.head.appendChild(el);
}

function el(tag, cls, parent) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (parent) parent.appendChild(e);
  return e;
}

// ---------------------------------------------------------------- directors
const LOOP_SECONDS = 90;

function makeCinematicDirector() {
  // Closed spline tour: plaza -> cargo yard -> Irongull shipyard ->
  // Brierwood residential -> waterfall -> station -> bridge -> home.
  // Heights stay >= 20 over the island (r=46) so the spline never clips
  // town buildings (which reach y~30 near the center, ring corridor clear).
  // Heights stay above the airship lanes (24-64) so the tour never
  // intersects a passing envelope.
  const stops = [
    { pos: [0, 66, -74], look: [0, 10, 0] },      // plaza + clock tower from the south
    { pos: [46, 62, -52], look: [22, 6, -14] },   // east cargo yard / docks
    { pos: [68, 66, -58], look: [92, 10, -62] },  // Irongull shipyard
    { pos: [16, 68, 70], look: [18, 12, 96] },    // Brierwood residential
    { pos: [54, 60, 72], look: [28, -18, 40] },   // waterfall plunge
    { pos: [-24, 64, 66], look: [0, 8, 40] },     // Civic Reach Station
    { pos: [-68, 62, 44], look: [-78, 8, 27] },   // bridge span
    { pos: [-80, 66, -10], look: [-28, 8, 0] },   // west gate, back toward town
    { pos: [-36, 68, -60], look: [0, 10, 0] },    // closing approach to plaza
  ];
  const posPath = new Path3(stops.map(s => new THREE.Vector3(...s.pos)), { closed: true, step: 2, fillet: 8 });
  const lookPath = new Path3(stops.map(s => new THREE.Vector3(...s.look)), { closed: true, step: 2, fillet: 4 });
  const p = new THREE.Vector3(), l = new THREE.Vector3();

  return {
    reset() {},
    pose(outPos, outLook, t) {
      const u = (t % LOOP_SECONDS) / LOOP_SECONDS;
      // gentle speed easing (continuous around the loop) + soft vertical bob
      const s = posPath.wrap(posPath.length * (u + 0.012 * Math.sin(u * Math.PI * 4)));
      posPath.pointAt(s, p);
      lookPath.pointAt(s, l);
      p.y += Math.sin(t * 0.4) * 0.6;
      outPos.copy(p);
      outLook.copy(l);
    },
  };
}

// Chase cam behind/above the lead train, exponentially damped toward the
// desired pose so station stops and direction flips don't snap the camera.
function makeFollowTrainDirector(sim) {
  const pos = new THREE.Vector3(), look = new THREE.Vector3();
  const wantPos = new THREE.Vector3(), wantLook = new THREE.Vector3();
  const fwd = new THREE.Vector3();
  let init = false;

  return {
    reset() { init = false; },
    pose(outPos, outLook, t, dt) {
      const tr = sim.trains?.[0];
      if (!tr || !tr.pos) {
        // fallback: slow circle over the plaza until a train exists
        const a = t * 0.12;
        outPos.set(Math.sin(a) * 60, 34, Math.cos(a) * 60);
        outLook.set(0, 6, 0);
        init = false;
        return;
      }
      if (tr.group) fwd.set(0, 0, 1).applyQuaternion(tr.group.quaternion);
      else fwd.set(1, 0, 0);
      // near-overhead chase: y+26 clears every structure the ring passes
      // (towers only rise near the centre, which the ring never enters)
      wantPos.copy(tr.pos).addScaledVector(fwd, -6);
      wantPos.y += 26;
      // safety: never let the chase camera end up inside a solid voxel
      const w = sim.world;
      if (w && w.typeAt) {
        let guard = 0;
        while (guard++ < 30 &&
          w.typeAt(Math.round(wantPos.x), Math.round(wantPos.y), Math.round(wantPos.z)) >= 0) {
          wantPos.y += 1;
        }
      }
      wantLook.copy(tr.pos).addScaledVector(fwd, 5);
      wantLook.y += 1.0;
      if (!init) {
        pos.copy(wantPos);
        look.copy(wantLook);
        init = true;
      }
      pos.x = damp(pos.x, wantPos.x, 2.6, dt);
      pos.y = damp(pos.y, wantPos.y, 2.6, dt);
      pos.z = damp(pos.z, wantPos.z, 2.6, dt);
      look.x = damp(look.x, wantLook.x, 3.2, dt);
      look.y = damp(look.y, wantLook.y, 3.2, dt);
      look.z = damp(look.z, wantLook.z, 3.2, dt);
      outPos.copy(pos);
      outLook.copy(look);
    },
  };
}

function makeFollowAirshipDirector(sim) {
  const ap = new THREE.Vector3();

  function airshipPos(a, out) {
    if (!a) return null;
    if (a.pos) return out.copy(a.pos);
    if (a.group && a.group.position) return out.copy(a.group.position);
    if (a.position) return out.copy(a.position);
    return null;
  }

  return {
    reset() {},
    pose(outPos, outLook, t) {
      const list = sim.systems?.airships?.list;
      const a = list && list.length ? list[0] : null;
      const hasShip = a ? airshipPos(a, ap) : null;
      if (hasShip) {
        // orbiting side cam around the lead airship
        const ang = t * 0.22;
        outPos.set(
          ap.x + Math.cos(ang) * 26,
          ap.y + 7 + Math.sin(t * 0.3) * 2.5,
          ap.z + Math.sin(ang) * 26
        );
        outLook.copy(ap);
      } else {
        // fallback: drift around the first dock until airships exist
        const dock = sim.city?.docks?.[0];
        const c = dock ? dock.hover : null;
        const ang = t * 0.1;
        if (c) outPos.set(c.x + Math.cos(ang) * 34, c.y + 12, c.z + Math.sin(ang) * 34);
        else outPos.set(Math.sin(ang) * 60, 40, Math.cos(ang) * 60);
        if (c) outLook.copy(c);
        else outLook.set(0, 8, 0);
      }
    },
  };
}

function makeTopDirector() {
  return {
    reset() {},
    pose(outPos, outLook, t) {
      const a = t * 0.04;
      outPos.set(Math.sin(a) * 135, 185, Math.cos(a) * 135);
      outLook.set(0, 0, 0);
    },
  };
}

// ---------------------------------------------------------------- minimap
const MM_SIZE = 210;
const MM_WORLD = 150; // world spans +/-150 -> canvas

function makeMinimap(sim) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const canvas = document.createElement('canvas');
  canvas.width = MM_SIZE * dpr;
  canvas.height = MM_SIZE * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const k = MM_SIZE / (MM_WORLD * 2);
  const X = x => (x + MM_WORLD) * k;
  const Y = z => (z + MM_WORLD) * k;

  // pre-sample static rail paths once
  function samplePath(path, step) {
    const pts = [];
    if (!path) return pts;
    for (let s = 0; s <= path.length; s += step) {
      const p = path.pointAt(s);
      pts.push([p.x, p.z]);
    }
    return pts;
  }
  const R = sim.rails;
  const ringPoly = samplePath(R?.ringPath, 2.5);
  const bridgePoly = samplePath(R?.bridgePath, 2);
  const freightPoly = samplePath(R?.freightPath, 2);

  const islands = (sim.city?.islands ?? []).map(i => ({ x: X(i.cx), y: Y(i.cz), r: i.r * k }));
  const docks = (sim.city?.docks ?? []).map(d => ({ x: X(d.platform.x), y: Y(d.platform.z) }));

  const _dir = new THREE.Vector3();

  function draw() {
    ctx.clearRect(0, 0, MM_SIZE, MM_SIZE);
    // backdrop
    ctx.fillStyle = 'rgba(12,10,6,0.55)';
    ctx.fillRect(0, 0, MM_SIZE, MM_SIZE);

    // islands as filled blobs
    for (const isl of islands) {
      ctx.beginPath();
      ctx.arc(isl.x, isl.y, Math.max(2, isl.r), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(96,78,46,0.5)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(216,180,106,0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // rail lines: bridge + freight first (dimmer), ring on top
    function poly(pts, style, width) {
      if (pts.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(X(pts[0][0]), Y(pts[0][1]));
      for (let i = 1; i < pts.length; i++) ctx.lineTo(X(pts[i][0]), Y(pts[i][1]));
      ctx.strokeStyle = style;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    poly(bridgePoly, 'rgba(190,158,96,0.55)', 1);
    poly(freightPoly, 'rgba(190,158,96,0.55)', 1);
    poly(ringPoly, 'rgba(224,190,120,0.8)', 1.4);

    // docks: small squares
    ctx.fillStyle = '#c9a24a';
    for (const d of docks) ctx.fillRect(d.x - 2, d.y - 2, 4, 4);

    // trains: amber dots
    const trains = sim.trains ?? [];
    ctx.fillStyle = '#ffb84a';
    for (const tr of trains) {
      if (!tr.pos) continue;
      ctx.beginPath();
      ctx.arc(X(tr.pos.x), Y(tr.pos.z), 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // airships: white dots
    const list = sim.systems?.airships?.list ?? [];
    ctx.fillStyle = 'rgba(240,244,250,0.9)';
    for (const a of list) {
      const p = a?.pos ?? a?.group?.position ?? a?.position;
      if (!p) continue;
      ctx.beginPath();
      ctx.arc(X(p.x), Y(p.z), 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // camera position + view-direction wedge
    const cam = sim.engine.camera;
    cam.getWorldDirection(_dir);
    const cx = X(cam.position.x), cy = Y(cam.position.z);
    const ang = Math.atan2(_dir.z, _dir.x);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 15, ang - 0.34, ang + 0.34);
    ctx.closePath();
    ctx.fillStyle = 'rgba(216,180,106,0.3)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = '#f2e3b8';
    ctx.fill();

    // north indicator (world -z is up on the chart)
    ctx.fillStyle = 'rgba(216,180,106,0.85)';
    ctx.font = '10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('N', MM_SIZE / 2, 11);
    ctx.beginPath();
    ctx.moveTo(MM_SIZE / 2, 13);
    ctx.lineTo(MM_SIZE / 2 - 3, 19);
    ctx.lineTo(MM_SIZE / 2 + 3, 19);
    ctx.closePath();
    ctx.strokeStyle = 'rgba(216,180,106,0.6)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  return { canvas, draw };
}

// ---------------------------------------------------------------- factory
export function createHUD(sim) {
  injectStyle();

  // vignette
  el('div', null, document.body).id = 'hud-vignette';

  const root = el('div', null, document.body);
  root.id = 'hud-root';

  // ---- title + stats ----
  const title = el('div', 'hud-panel', root);
  title.id = 'hud-title';
  const h1 = document.createElement('h1');
  h1.textContent = 'AETHERHOLD';
  title.appendChild(h1);
  el('div', 'hud-sub', title).textContent = 'steampunk voxel sky-city';
  const statsBox = el('div', null, title);
  statsBox.id = 'hud-stats';
  const statVals = {};
  for (const [key, label] of [
    ['fps', 'FPS'],
    ['time', 'Hour'],
    ['weather', 'Weather'],
    ['wind', 'Wind'],
    ['cargo', 'Cargo moved'],
    ['unloaded', 'Cargo landed'],
    ['pax', 'Passengers'],
    ['trains', 'Trains'],
    ['airships', 'Airships'],
  ]) {
    el('div', 'k', statsBox).textContent = label;
    statVals[key] = el('div', 'v', statsBox);
    statVals[key].textContent = '–';
  }

  // ---- minimap ----
  const mmPanel = el('div', 'hud-panel', root);
  mmPanel.id = 'hud-minimap';
  const minimap = makeMinimap(sim);
  mmPanel.appendChild(minimap.canvas);
  el('div', 'hud-cap', mmPanel).textContent = 'Chart of the Reaches';

  // ---- event ticker ----
  const ticker = el('div', null, root);
  ticker.id = 'hud-ticker';
  const tickLines = [el('div', 'tick-line', ticker), el('div', 'tick-line', ticker), el('div', 'tick-line', ticker)];

  // ---- control bar ----
  const controls = el('div', 'hud-panel', root);
  controls.id = 'hud-controls';

  const CAMERA_MODES = [
    ['orbit', 'Orbit'],
    ['cinematic', 'Cinematic'],
    ['train', 'Follow Train'],
    ['airship', 'Follow Airship'],
    ['top', 'Top'],
  ];
  const TIME_STEPS = [
    [0, 'Pause'],
    [1, '1×'],
    [4, '4×'],
    [16, '16×'],
  ];
  const WEATHER_STEPS = [
    ['auto', 'Auto'],
    ['clear', 'Clear'],
    ['rain', 'Rain'],
    ['storm', 'Storm'],
  ];

  function makeGroup(labelText) {
    const g = el('div', 'hud-group', controls);
    el('span', 'hud-lab', g).textContent = labelText;
    return g;
  }
  function makeBtn(group, text, onClick) {
    const b = el('button', 'hud-btn', group);
    b.textContent = text;
    b.addEventListener('click', onClick);
    return b;
  }

  const camGroup = makeGroup('View');
  const camButtons = CAMERA_MODES.map(([mode, label]) =>
    makeBtn(camGroup, label, () => setMode(mode)));
  el('div', 'hud-sep', controls);
  const timeGroup = makeGroup('Chronometer');
  const timeButtons = TIME_STEPS.map(([scale, label]) =>
    makeBtn(timeGroup, label, () => setTimeScale(scale)));
  el('div', 'hud-sep', controls);
  const weatherGroup = makeGroup('Weather');
  const weatherButtons = WEATHER_STEPS.map(([w, label]) =>
    makeBtn(weatherGroup, label, () => setWeather(w)));

  function refreshButtons() {
    CAMERA_MODES.forEach(([mode], i) => camButtons[i].classList.toggle('hud-on', mode === modeName));
    TIME_STEPS.forEach(([scale], i) => timeButtons[i].classList.toggle('hud-on', sim.state.timeScale === scale));
    WEATHER_STEPS.forEach(([w], i) => weatherButtons[i].classList.toggle('hud-on', (sim.state.weather ?? 'auto') === w));
  }

  function setTimeScale(scale) {
    sim.state.timeScale = scale;
    refreshButtons();
  }
  function setWeather(w) {
    sim.state.weather = w;
    refreshButtons();
  }

  // ---- camera director manager ----
  const engine = sim.engine;
  const cam = engine.camera;
  let modeName = 'orbit';
  let activeDirector = null;   // {reset(), pose(outPos, outLook, t, dt)}
  let blend = null;            // {t, dur, fromPos, fromLook, toDirector}
  const BLEND_DUR = 0.6;

  const _poseP = new THREE.Vector3();
  const _poseL = new THREE.Vector3();
  const _look = new THREE.Vector3();
  const _dir = new THREE.Vector3();

  const directors = {
    cinematic: makeCinematicDirector(),
    train: makeFollowTrainDirector(sim),
    airship: makeFollowAirshipDirector(sim),
    top: makeTopDirector(),
  };

  function orbitPose(outPos, outLook) {
    const o = engine.orbit;
    const sp = Math.sin(o.phi), cp = Math.cos(o.phi);
    outPos.set(
      o.target.x + o.dist * sp * Math.sin(o.theta),
      o.target.y + o.dist * cp,
      o.target.z + o.dist * sp * Math.cos(o.theta)
    );
    outLook.copy(o.target);
  }

  function setMode(mode) {
    if (mode === modeName && !blend) return;
    // capture current view for blending
    const fromPos = cam.position.clone();
    cam.getWorldDirection(_dir);
    const fromLook = fromPos.clone().addScaledVector(_dir, 80);

    modeName = mode;
    if (mode === 'orbit') {
      activeDirector = null;
      blend = { t: 0, dur: BLEND_DUR, fromPos, fromLook, toDirector: null };
    } else {
      activeDirector = directors[mode];
      activeDirector.reset();
      blend = { t: 0, dur: BLEND_DUR, fromPos, fromLook, toDirector: activeDirector };
    }
    engine.cameraController = controller;
    refreshButtons();
  }

  const controller = {
    update(dt, t) {
      if (blend) {
        blend.t += dt;
        const kk = smoothstep(0, 1, clamp(blend.t / blend.dur, 0, 1));
        if (blend.toDirector) {
          blend.toDirector.pose(_poseP, _poseL, t, dt);
        } else {
          orbitPose(_poseP, _poseL);
        }
        cam.position.lerpVectors(blend.fromPos, _poseP, kk);
        _look.lerpVectors(blend.fromLook, _poseL, kk);
        cam.lookAt(_look);
        if (blend.t >= blend.dur) {
          const backToOrbit = !blend.toDirector;
          blend = null;
          if (backToOrbit) {
            activeDirector = null;
            modeName = 'orbit';
            engine.cameraController = null; // hand back to orbit controls
            refreshButtons();
          }
        }
        return;
      }
      if (activeDirector) {
        activeDirector.pose(_poseP, _poseL, t, dt);
        cam.position.copy(_poseP);
        cam.lookAt(_poseL);
      }
    },
  };

  // ---- keyboard shortcuts ----
  window.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const idx = '12345'.indexOf(e.key);
    if (idx >= 0) {
      setMode(CAMERA_MODES[idx][0]);
      return;
    }
    if (e.key === 't' || e.key === 'T') {
      const cur = sim.state.timeScale;
      let i = TIME_STEPS.findIndex(([s]) => s === cur);
      const next = TIME_STEPS[(i + 1) % TIME_STEPS.length][0];
      setTimeScale(next);
    }
  });

  refreshButtons();

  // ---- per-frame HUD refresh ----
  let statAcc = 0;
  const cityName = v => String(v).padStart(2, '0');

  function updateStats() {
    const st = sim.state;
    statVals.fps.textContent = String(engine.fps || 0);
    const hours = st.timeOfDay * 24;
    const hh = Math.floor(hours) % 24;
    const mm = Math.floor((hours - Math.floor(hours)) * 60);
    statVals.time.textContent = `${cityName(hh)}:${cityName(mm)}`;
    statVals.weather.textContent = st.weather ?? '–';
    statVals.wind.textContent = `${(st.windSpeed ?? 0).toFixed(1)} kn`;
    statVals.cargo.textContent = String(Math.round(sim.counters?.cargoMoved ?? 0));
    statVals.unloaded.textContent = String(Math.round(sim.counters?.cargoUnloaded ?? 0));
    statVals.pax.textContent = String(Math.round(sim.counters?.passengers ?? 0));
    statVals.trains.textContent = String(sim.trains?.length ?? sim.counters?.trains ?? 0);
    statVals.airships.textContent = String(sim.systems?.airships?.list?.length ?? sim.counters?.airships ?? 0);
  }

  function updateTicker() {
    const events = sim.events ?? [];
    const now = performance.now();
    for (let i = 0; i < 3; i++) {
      const ev = events[events.length - 3 + i];
      const line = tickLines[i];
      if (!ev) {
        line.style.opacity = '0';
        continue;
      }
      if (line.textContent !== ev.text) line.textContent = ev.text;
      const age = (now - ev.t) / 1000;
      const op = age < 5 ? 1 : clamp(1 - (age - 5) / 8, 0.12, 1);
      line.style.opacity = String(op);
    }
  }

  return {
    name: 'hud',
    update(dt, t) {
      statAcc += dt;
      if (statAcc >= 0.2) {
        statAcc = 0;
        updateStats();
      }
      updateTicker();
      minimap.draw();
    },
  };
}