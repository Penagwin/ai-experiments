// Camera rig: auto-directed cinematic tour, free orbit, train chase cameras and
// a low cloud-sea vista. All cinematic/chase positions are kept clear of city
// colliders; orbit distances are bounded outside the city's tall building band.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { clamp, lerp, smoothstep, damp } from './shared/utils.js';

export const CAMERA_MODES = [
  { id: 'cinematic', label: 'Cinematic', hint: 'Auto-directed tour', key: '1' },
  { id: 'orbit', label: 'Free Orbit', hint: 'Drag to orbit · scroll to zoom', key: '2' },
  { id: 'chase-orbital', label: 'Orbital Line', hint: 'Following the golden loop', key: '3' },
  { id: 'chase-meridian', label: 'Skyway', hint: 'Following the cyan skyway', key: '4' },
  { id: 'vista', label: 'Cloud Sea', hint: 'Low view above the cloud deck', key: '5' },
];

const DEG = Math.PI / 180;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const easeInOut = (t) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(t, 0, 1));

// ---------------------------------------------------------------------------
// Cinematic shot list. Each function receives normalized time t [0,1], the
// rig (for transient shot state) and fills reusable vectors out.pos/out.target.
// ---------------------------------------------------------------------------
const SHOTS = [
  {
    id: 'arrival',
    title: 'Arrival at Aurelia',
    subtitle: 'A city adrift above the cloud sea',
    duration: 12.5,
    fov: 44,
    compute(t, rig, out) {
      const e = easeInOut(t);
      // Aim slightly right of the city center (screen-left) so the right-hand
      // HUD rail has breathing room and Aerie Heights stays in frame.
      out.pos.lerpVectors(V(160, 72, 150), V(86, 53, 174), e);
      out.pos.x += Math.sin(e * Math.PI) * 8;
      out.pos.y += Math.sin(e * Math.PI) * 5;
      out.target.lerpVectors(V(14, 23, -10), V(12, 26, -8), e);
      return 44;
    },
  },
  {
    id: 'spire',
    title: 'The Aether Spire',
    subtitle: 'Heart of the vertical city',
    duration: 10.5,
    fov: 46,
    compute(t, rig, out) {
      const e = easeInOut(t);
      const angle = lerp(38, -28, e) * DEG;
      const radius = lerp(89, 83, e);
      out.pos.set(Math.cos(angle) * radius, lerp(45, 54, e), Math.sin(angle) * radius);
      out.target.set(lerp(-3, 2, e), lerp(34, 39, e), 0);
      return 46;
    },
  },
  {
    id: 'skyway',
    title: 'Skyway Express',
    subtitle: 'Gliding across the cloud bridges',
    duration: 12,
    fov: 52,
    dynamic: 'meridian',
    compute(t, rig, out) {
      const train = rig.pickShotTrain('meridian', 'skyway');
      if (!train) return rig.fallbackOrbit(t, out);
      const p = train.position;
      const fx = Math.sin(train.heading), fz = Math.cos(train.heading);
      const rx = fz, rz = -fx; // right-hand side of forward
      const side = 0.8 + Math.sin(t * Math.PI * 2.0) * 0.9;
      const back = lerp(17.0, 14.6, easeInOut(t));
      const up = lerp(12.9, 11.6, easeInOut(t));
      out.pos.set(p.x - fx * back + rx * side, 13 + up, p.z - fz * back + rz * side);
      out.target.set(p.x + fx * 7.5, 13 + 3.2, p.z + fz * 7.5);
      return 52;
    },
  },
  {
    id: 'cloudsea',
    title: 'Above the Cloud Sea',
    subtitle: 'Waterfalls spill into the vapor below',
    duration: 11,
    fov: 42,
    compute(t, rig, out) {
      const e = easeInOut(t);
      // Low and far enough back to show the island underside, waterfalls and
      // the cloud-sea foreground with the skyline rising above them.
      out.pos.lerpVectors(V(126, 4.5, 164), V(74, 12, 180), e);
      out.pos.y += Math.sin(e * Math.PI) * 1.6;
      out.target.lerpVectors(V(4, 17, 0), V(-3, 21, 0), e);
      return 40;
    },
  },
  {
    id: 'aerie',
    title: 'Aerie Heights',
    subtitle: 'Harbor lights and high bridges',
    duration: 10.5,
    fov: 44,
    compute(t, rig, out) {
      const e = easeInOut(t);
      const a = lerp(38, -50, e) * DEG;
      const r = lerp(49, 46, e);
      out.pos.set(120 + Math.cos(a) * r, lerp(36, 26, e), 0 + Math.sin(a) * r);
      out.target.set(120, lerp(10, 13, e), 0);
      return 44;
    },
  },
  {
    id: 'blossom',
    title: 'Blossom Isle',
    subtitle: 'Lanterns, petals and quiet shrines',
    duration: 10.5,
    fov: 44,
    compute(t, rig, out) {
      const e = easeInOut(t);
      const a = lerp(198, 126, e) * DEG;
      const r = lerp(49, 46, e);
      out.pos.set(-120 + Math.cos(a) * r, lerp(37, 25.5, e), Math.sin(a) * r);
      out.target.set(-120, lerp(10, 13, e), 0);
      return 44;
    },
  },
  {
    id: 'orbital',
    title: 'The Orbital Line',
    subtitle: 'Three golden trains circling the heart',
    duration: 11,
    fov: 52,
    dynamic: 'orbital',
    compute(t, rig, out) {
      const train = rig.pickShotTrain('orbital', 'orbital');
      if (!train) return rig.fallbackOrbit(t, out);
      const p = train.position;
      const fx = Math.sin(train.heading), fz = Math.cos(train.heading);
      const rx = fz, rz = -fx;
      const e = easeInOut(t);
      const side = 0.85 + Math.sin(t * Math.PI * 2.0 + 0.8) * 0.85;
      const back = lerp(16.2, 14.3, e);
      const up = lerp(12.7, 11.3, e);
      out.pos.set(p.x - fx * back + rx * side, 13 + up, p.z - fz * back + rz * side);
      out.target.set(p.x + fx * 7, 13 + 3.2, p.z + fz * 7);
      return 52;
    },
  },
];

const SHOT_INDEX = new Map(SHOTS.map((s, i) => [s.id, i]));

export function createCameraRig({ camera, domElement, colliders = [], trains = null, initialMode = 'cinematic' }) {
  camera.fov = 44;
  camera.near = 0.5;
  camera.far = 950;
  camera.updateProjectionMatrix();

  // Free orbit controls. Orbit radius is deliberately kept outside the city's
  // outer building ring so the camera cannot enter a tower from orbit mode.
  const ORBIT_TARGET = new THREE.Vector3(7, 18, -4);
  const controls = new OrbitControls(camera, domElement);
  controls.target.copy(ORBIT_TARGET);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.enablePan = false;
  controls.rotateSpeed = 0.55;
  controls.zoomSpeed = 0.72;
  controls.minDistance = 78;
  controls.maxDistance = 300;
  controls.minPolarAngle = 0.2;
  controls.maxPolarAngle = 1.36;
  controls.autoRotate = false;
  controls.autoRotateSpeed = 0.3;
  controls.enabled = false;

  const rig = {
    camera,
    domElement,
    controls,
    colliders,
    trains,
    mode: 'cinematic',
    modeDef: CAMERA_MODES[0],
    onChange: null,
    autoRotate: true,
    // cinematic state
    shotIndex: 0,
    shotElapsed: 0,
    shotTrainIds: {},
    // scratch
    _pos: new THREE.Vector3(),
    _target: new THREE.Vector3(),
    _prevShotIndex: -1,
    vistaTime: 0,
    elapsed: 0,
    _collisionLifts: 0,
    _tmp: new THREE.Vector3(),
  };
  // Shot compute functions receive the rig as their output scratch object.
  rig.pos = rig._pos;
  rig.target = rig._target;

  function getTrains() {
    return trains && typeof trains.getTrains === 'function' ? trains.getTrains() : [];
  }

  rig.pickShotTrain = function pickShotTrain(routeId, shotKey) {
    const key = `${shotKey}:${routeId}`;
    let id = rig.shotTrainIds[key];
    const list = getTrains().filter((t) => t.routeId === routeId);
    if (!list.length) {
      rig.shotTrainIds[key] = null;
      return null;
    }
    let train = id ? list.find((t) => t.id === id) : null;
    if (!train) {
      // Prefer a moving train; otherwise the first one on the route.
      train = list.find((t) => t.speed > 2) || list[0];
      rig.shotTrainIds[key] = train.id;
    }
    return train;
  };

  rig.fallbackOrbit = function fallbackOrbit(t, out) {
    const a = (30 + t * 25) * DEG;
    out.pos.set(Math.cos(a) * 168, 58, Math.sin(a) * 168);
    out.target.set(0, 22, 0);
    return 46;
  };

  function syncControlsFromCamera(keepAutoRotate = true) {
    // Keep the current position so entering orbit mode does not jump.
    const offset = rig._tmp.copy(camera.position).sub(controls.target);
    let dist = offset.length();
    if (dist < controls.minDistance || dist > controls.maxDistance) {
      dist = clamp(dist, controls.minDistance, controls.maxDistance);
      offset.setLength(dist);
      camera.position.copy(controls.target).add(offset);
    }
    const polar = Math.acos(clamp(offset.y / Math.max(offset.length(), 1e-5), -1, 1));
    if (polar > controls.maxPolarAngle || polar < controls.minPolarAngle) {
      // If we arrived from below/above, let OrbitControls clamp on next update.
      // (No direct spherical setter exposed; controls.update handles clamping.)
    }
    camera.lookAt(controls.target);
    controls.autoRotate = keepAutoRotate;
    rig.autoRotate = keepAutoRotate;
  }

  function applyCamera(pos, target, fov) {
    camera.position.copy(pos);
    camera.lookAt(target);
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  }

  function pushOutOfColliders(pos) {
    // Conservative sphere-vs-AABB push-out; prefers lifting the camera up.
    const pad = 1.7;
    for (let i = 0; i < colliders.length; i++) {
      const b = colliders[i];
      if (
        pos.x > b.minX - pad && pos.x < b.maxX + pad &&
        pos.y > b.minY - pad && pos.y < b.maxY + pad &&
        pos.z > b.minZ - pad && pos.z < b.maxZ + pad
      ) {
        const up = b.maxY + pad - pos.y;
        const dx1 = pos.x - (b.minX - pad);
        const dx2 = b.maxX + pad - pos.x;
        const dz1 = pos.z - (b.minZ - pad);
        const dz2 = b.maxZ + pad - pos.z;
        const minH = Math.min(dx1, dx2, dz1, dz2);
        if (up <= minH + 2.5) {
          pos.y = b.maxY + pad;
        } else if (minH === dx1) pos.x = b.minX - pad;
        else if (minH === dx2) pos.x = b.maxX + pad;
        else if (minH === dz1) pos.z = b.minZ - pad;
        else pos.z = b.maxZ + pad;
        rig._collisionLifts++;
      }
    }
  }

  function selectShotTrain(shot) {
    if (!shot.dynamic) return;
    const key = `${shot.id}:${shot.dynamic}`;
    rig.shotTrainIds[key] = null;
    rig.pickShotTrain(shot.dynamic, shot.id);
  }

  function setMode(mode, options = {}) {
    const def = CAMERA_MODES.find((m) => m.id === mode);
    if (!def) return false;
    const prev = rig.mode;
    rig.mode = mode;
    rig.modeDef = def;

    if (mode === 'orbit') {
      controls.enabled = true;
      syncControlsFromCamera(options.autoRotate !== false);
      camera.fov = 46;
      camera.updateProjectionMatrix();
      // OrbitControls will clamp on next update; nudge once.
      controls.update();
    } else if (mode === 'cinematic') {
      controls.enabled = false;
      rig.shotElapsed = 0;
      if (typeof options.shot === 'number') {
        rig.shotIndex = ((options.shot % SHOTS.length) + SHOTS.length) % SHOTS.length;
      } else if (typeof options.shotId === 'string' && SHOT_INDEX.has(options.shotId)) {
        rig.shotIndex = SHOT_INDEX.get(options.shotId);
      } else if (prev !== 'cinematic') {
        // Resume at the first non-train establishing shot.
        rig.shotIndex = 0;
      }
      rig.shotTrainIds = {};
      selectShotTrain(SHOTS[rig.shotIndex]);
      rig._prevShotIndex = -1;
      // Apply immediately so there is no one-frame lag at the cut.
      stepCinematic(0);
    } else if (mode === 'vista') {
      controls.enabled = false;
      rig.vistaTime = 0;
      stepVista(0);
    } else if (mode === 'chase-orbital' || mode === 'chase-meridian') {
      controls.enabled = false;
      stepChase(0, true);
    }

    if (prev !== mode && typeof rig.onChange === 'function') {
      rig.onChange(rig.getState());
    } else if (typeof rig.onChange === 'function') {
      rig.onChange(rig.getState());
    }
    return true;
  }

  function currentShot() {
    return SHOTS[rig.shotIndex];
  }

  function stepCinematic(dt) {
    const shot = currentShot();
    rig.shotElapsed += dt;
    if (rig.shotElapsed >= shot.duration) {
      rig.shotElapsed %= shot.duration;
      rig.shotIndex = (rig.shotIndex + 1) % SHOTS.length;
      rig._prevShotIndex = -1;
      selectShotTrain(currentShot());
    }
    const active = currentShot();
    const t = clamp(rig.shotElapsed / active.duration, 0, 1);
    const fov = active.compute(t, rig, rig);
    pushOutOfColliders(rig._pos);
    applyCamera(rig._pos, rig._target, fov || active.fov || 46);
  }

  rig.skipShot = function skipShot(dir = 1) {
    if (rig.mode !== 'cinematic') return;
    rig.shotIndex = (rig.shotIndex + dir + SHOTS.length) % SHOTS.length;
    rig.shotElapsed = 0;
    selectShotTrain(currentShot());
    rig._prevShotIndex = -1;
    stepCinematic(0);
    if (typeof rig.onChange === 'function') rig.onChange(rig.getState());
  };

  function stepChase(dt, immediate = false) {
    const routeId = rig.mode === 'chase-orbital' ? 'orbital' : 'meridian';
    const list = getTrains().filter((t) => t.routeId === routeId);
    let train = rig.shotTrainIds.chase ? list.find((t) => t.id === rig.shotTrainIds.chase) : null;
    if (!train) {
      train = list.find((t) => t.speed > 1) || list[0];
      rig.shotTrainIds.chase = train ? train.id : null;
    }
    if (!train) {
      rig.fallbackOrbit(rig.elapsed * 0.05, rig);
      applyCamera(rig._pos, rig._target, 46);
      return;
    }
    const p = train.position;
    const fx = Math.sin(train.heading), fz = Math.cos(train.heading);
    const rx = fz, rz = -fx;
    const sway = Math.sin(rig.elapsed * 0.35) * 0.5;
    const side = 0.9 + sway;
    const desiredPos = rig._pos.set(p.x - fx * 15.2 + rx * side, 13 + 11.8, p.z - fz * 15.2 + rz * side);
    const desiredTarget = rig._target.set(p.x + fx * 6.5, 13 + 3.4, p.z + fz * 6.5);
    pushOutOfColliders(desiredPos);
    if (immediate) {
      applyCamera(desiredPos, desiredTarget, 51);
    } else {
      // Damped follow adds suspension-like smoothness without clipping the train.
      camera.position.x = damp(camera.position.x, desiredPos.x, 7, dt);
      camera.position.y = damp(camera.position.y, desiredPos.y, 6, dt);
      camera.position.z = damp(camera.position.z, desiredPos.z, 7, dt);
      applyCamera(camera.position, desiredTarget, 51);
    }
  }

  function stepVista(dt) {
    rig.vistaTime += dt;
    const t = rig.vistaTime;
    rig._pos.set(
      88 + Math.sin(t * 0.055) * 17,
      11.5 + Math.sin(t * 0.13) * 2.2,
      124 + Math.cos(t * 0.045) * 12,
    );
    rig._target.set(4, 26, 0);
    pushOutOfColliders(rig._pos);
    applyCamera(rig._pos, rig._target, 42);
  }

  // Capture-phase listener: the first drag/click on the canvas while in a
  // non-orbit mode hands control to OrbitControls before it sees the event.
  function onPointerDownCapture(event) {
    if (event.button !== undefined && event.button !== 0) return;
    if (rig.mode !== 'orbit') {
      setMode('orbit', { autoRotate: false });
    }
  }
  domElement.addEventListener('pointerdown', onPointerDownCapture, { capture: true });
  const onControlsStart = () => {
    controls.autoRotate = false;
    rig.autoRotate = false;
    if (typeof rig.onChange === 'function') rig.onChange(rig.getState());
  };
  controls.addEventListener('start', onControlsStart);

  rig.setMode = setMode;
  rig.getMode = () => rig.mode;
  rig.getModes = () => CAMERA_MODES;
  rig.getShots = () => SHOTS.map((s) => ({ id: s.id, title: s.title, subtitle: s.subtitle, duration: s.duration }));

  rig.getState = function getState() {
    const shot = currentShot();
    const chasing = rig.mode === 'chase-orbital' || rig.mode === 'chase-meridian'
      ? getTrains().find((t) => t.id === rig.shotTrainIds.chase) || null
      : null;
    return {
      mode: rig.mode,
      modeLabel: rig.modeDef.label,
      hint: rig.modeDef.hint,
      shotIndex: rig.shotIndex,
      shotCount: SHOTS.length,
      shotTitle: rig.mode === 'cinematic' ? shot.title : (chasing ? `Following ${chasing.name}` : rig.modeDef.label),
      shotSubtitle: rig.mode === 'cinematic' ? shot.subtitle : rig.modeDef.hint,
      shotProgress: rig.mode === 'cinematic' ? clamp(rig.shotElapsed / shot.duration, 0, 1) : 0,
      autoRotate: controls.autoRotate,
      chasingTrain: chasing ? chasing.id : null,
    };
  };

  rig.setChaseTrain = function setChaseTrain(trainId) {
    rig.shotTrainIds.chase = trainId;
    stepChase(0, true);
  };

  rig.toggleAutoRotate = function toggleAutoRotate() {
    if (rig.mode !== 'orbit') return false;
    controls.autoRotate = !controls.autoRotate;
    rig.autoRotate = controls.autoRotate;
    if (typeof rig.onChange === 'function') rig.onChange(rig.getState());
    return controls.autoRotate;
  };

  /** Directly frame a free-orbit view (used by QA and keyboard shortcuts). */
  rig.setOrbitView = function setOrbitView({ azimuth = 35, polar = 64, distance = 185, fov = 46, autoRotate = false } = {}) {
    rig.mode = 'orbit';
    rig.modeDef = CAMERA_MODES.find((m) => m.id === 'orbit');
    controls.enabled = true;
    controls.target.copy(ORBIT_TARGET);
    const a = azimuth * DEG;
    const p = polar * DEG;
    const r = clamp(distance, controls.minDistance, controls.maxDistance);
    camera.position.set(
      controls.target.x + r * Math.sin(p) * Math.cos(a),
      controls.target.y + r * Math.cos(p),
      controls.target.z + r * Math.sin(p) * Math.sin(a),
    );
    camera.fov = fov;
    camera.updateProjectionMatrix();
    controls.autoRotate = !!autoRotate;
    rig.autoRotate = !!autoRotate;
    controls.update();
    if (typeof rig.onChange === 'function') rig.onChange(rig.getState());
  };

  rig.jumpToShot = function jumpToShot(index) {
    rig.mode = 'cinematic';
    rig.modeDef = CAMERA_MODES[0];
    controls.enabled = false;
    rig.shotIndex = ((index % SHOTS.length) + SHOTS.length) % SHOTS.length;
    rig.shotElapsed = 0;
    rig.shotTrainIds = {};
    selectShotTrain(currentShot());
    rig._prevShotIndex = -1;
    stepCinematic(0);
    if (typeof rig.onChange === 'function') rig.onChange(rig.getState());
  };

  rig.update = function update(dt, elapsed) {
    const step = clamp(dt || 0, 0, 0.1);
    rig.elapsed += step;
    if (rig.mode === 'orbit') {
      controls.update();
    } else if (rig.mode === 'cinematic') {
      stepCinematic(step);
    } else if (rig.mode === 'vista') {
      stepVista(step);
    } else {
      stepChase(step, false);
    }
  };

  rig.dispose = function dispose() {
    domElement.removeEventListener('pointerdown', onPointerDownCapture, { capture: true });
    controls.removeEventListener('start', onControlsStart);
    controls.dispose();
  };

  // Apply the initial mode without firing callbacks.
  rig.mode = 'cinematic';
  rig.modeDef = CAMERA_MODES[0];
  selectShotTrain(SHOTS[0]);
  stepCinematic(0);
  if (initialMode && initialMode !== 'cinematic') {
    setMode(initialMode);
  }

  return rig;
}
