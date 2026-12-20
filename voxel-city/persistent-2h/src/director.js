import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const smooth = (t) => t * t * (3 - 2 * t);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Deterministic camera choreography. Each shot is a smooth dolly between
 * hand-placed poses with a gentle arc, plus optional handheld drift.
 */
export const SHOTS = [
  {
    id: 'arrival',
    title: 'Arrival',
    sub: 'Golden hour over the archipelago',
    duration: 24,
    fov0: 44.5,
    fov1: 44.5,
    pos0: V(115, 65, 141),
    pos1: V(99, 57, 131),
    target0: V(0, 35.5, -1),
    target1: V(-1, 37.5, 2),
    arc: V(0, 2.6, 0),
  },
  {
    id: 'express',
    title: 'Cloudline Express',
    sub: 'Three trains, one endless loop above the clouds',
    duration: 21,
    fov0: 46,
    fov1: 45,
    pos0: V(63, 27, 49),
    pos1: V(54, 22, 16),
    target0: V(42, 15.5, 14),
    target1: V(41, 19.5, -6),
    arc: V(2.5, 1.0, 0),
  },
  {
    id: 'spire',
    title: 'The Aurelia Spire',
    sub: 'Clocks, lanterns and a halo of light',
    duration: 20,
    fov0: 55,
    fov1: 52,
    pos0: V(-36, 18, 55),
    pos1: V(25, 24, 61),
    target0: V(0, 49, -4),
    target1: V(0, 55.5, -4),
    arc: V(0, 1.2, -3.2),
  },
  {
    id: 'gardens',
    title: 'The Hanging Gardens',
    sub: 'Blossoms, glasshouses and a waterfall into the clouds',
    duration: 21,
    fov0: 46,
    fov1: 44,
    pos0: V(-62, 28, 72),
    pos1: V(-43, 30, 71),
    target0: V(-37, 2, 38),
    target1: V(-33, 6, 32),
    arc: V(-2.5, 1.0, 1.0),
  },
  {
    id: 'horizon',
    title: 'Above the Horizon',
    sub: 'Aurelia at the edge of evening',
    duration: 26,
    fov0: 47,
    fov1: 46.5,
    pos0: V(-38, 66, 156),
    pos1: V(60, 63, 160),
    target0: V(0, 45, 0),
    target1: V(0, 44, -1),
    arc: V(0, 0.8, 0),
  },
];

export function createDirector({ camera, canvas, dom, onShotChange, onModeChange, totalShots = SHOTS.length }) {
  const state = {
    shot: 0,
    shotTime: 0,
    mode: 'director', // 'director' | 'free'
    transitioning: false,
    paused: false,
    free: null,
    override: null,
    idle: 0,
  };
  const _pos = new THREE.Vector3();
  const _target = new THREE.Vector3();
  const _shake = new THREE.Vector3();
  let currentFov = SHOTS[0].fov0;

  function notifyShot() {
    if (onShotChange) onShotChange(state.shot, SHOTS[state.shot]);
  }
  function notifyMode() {
    if (onModeChange) onModeChange(state.mode);
  }

  function currentPoseAt(t) {
    const sh = SHOTS[state.shot];
    const u = clamp(t / sh.duration, 0, 0.9999);
    const e = smooth(u);
    _pos.lerpVectors(sh.pos0, sh.pos1, e);
    if (sh.arc) _pos.addScaledVector(sh.arc, Math.sin(Math.PI * e));
    // slow, subtle handheld bob
    _pos.x += Math.sin(t * 0.31 + 0.4) * 0.35;
    _pos.y += Math.sin(t * 0.43 + 1.2) * 0.28;
    _pos.z += Math.cos(t * 0.27 + 0.2) * 0.3;
    _target.lerpVectors(sh.target0, sh.target1, smooth(u));
    _target.x += Math.sin(t * 0.23 + 2.0) * 0.3;
    _target.y += Math.cos(t * 0.29 + 0.5) * 0.25;
    currentFov = lerp(sh.fov0, sh.fov1, e);
  }

  function applyFreePose() {
    const f = state.free;
    if (!f) return;
    const cp = Math.cos(f.pitch);
    _target.copy(f.target);
    _pos.set(
      f.target.x + Math.sin(f.yaw) * cp * f.radius,
      f.target.y + Math.sin(f.pitch) * f.radius,
      f.target.z + Math.cos(f.yaw) * cp * f.radius
    );
    currentFov = f.fov;
  }

  function applyCamera() {
    if (state.override) {
      camera.position.copy(state.override.pos);
      camera.lookAt(state.override.target);
      if (Math.abs(camera.fov - state.override.fov) > 0.001) {
        camera.fov = state.override.fov;
        camera.updateProjectionMatrix();
      }
      return;
    }
    if (state.mode === 'free') applyFreePose();
    else currentPoseAt(state.shotTime);
    camera.position.copy(_pos);
    camera.lookAt(_target);
    if (Math.abs(camera.fov - currentFov) > 0.001) {
      camera.fov = currentFov;
      camera.updateProjectionMatrix();
    }
    void _shake;
  }

  function enterFreeFromCurrent() {
    let target;
    if (state.mode === 'director') {
      // Orbit around the subject the director was just framing, not a point
      // floating right in front of the lens.
      target = _target.clone();
    } else {
      const fwd = new THREE.Vector3();
      camera.getWorldDirection(fwd);
      target = camera.position.clone().addScaledVector(fwd, 58);
    }
    const off = camera.position.clone().sub(target);
    const radius = off.length();
    state.free = {
      target,
      radius,
      yaw: Math.atan2(off.x, off.z),
      pitch: clamp(Math.asin(clamp(off.y / radius, -1, 1)), -0.08, 1.25),
      fov: camera.fov,
    };
    state.mode = 'free';
    notifyMode();
  }

  function fadeTransition(fn) {
    if (!dom.fade) {
      fn();
      return;
    }
    if (state.transitioning) return;
    state.transitioning = true;
    dom.fade.classList.add('on');
    window.setTimeout(() => {
      fn();
      window.setTimeout(() => {
        dom.fade.classList.remove('on');
        window.setTimeout(() => {
          state.transitioning = false;
        }, 240);
      }, 50);
    }, 230);
  }

  function goToShot(index, { instant = false, time = 0 } = {}) {
    const i = ((index % SHOTS.length) + SHOTS.length) % SHOTS.length;
    if (instant) {
      state.transitioning = false;
      if (dom.fade) dom.fade.classList.remove('on');
      state.mode = 'director';
      state.free = null;
      state.shot = i;
      state.shotTime = time;
      notifyShot();
      notifyMode();
      applyCamera();
      return;
    }
    fadeTransition(() => {
      state.mode = 'director';
      state.free = null;
      state.shot = i;
      state.shotTime = 0;
      notifyShot();
      notifyMode();
      applyCamera();
    });
  }

  function setOverride(pos, target, fov = 46) {
    state.override = { pos: pos.clone(), target: target.clone(), fov };
    state.mode = 'free';
    notifyMode();
    applyCamera();
  }
  function clearOverride() {
    state.override = null;
  }

  // --- Pointer / wheel orbit controls --------------------------------------
  // One pointer orbits, two pointers pinch-zoom, wheel zooms, double-click resets.
  const pointers = new Map();
  let pinch = null;
  const pinchDistance = () => {
    const pts = [...pointers.values()];
    return Math.max(1, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));
  };
  const beginPinch = () => {
    if (pointers.size < 2) return;
    if (state.mode !== 'free' || !state.free) enterFreeFromCurrent();
    pinch = { dist: pinchDistance(), radius: state.free.radius };
  };
  const endPointer = (e) => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
    if (pointers.size === 0) {
      canvas.classList.remove('dragging');
    } else if (pointers.size === 1) {
      const only = [...pointers.values()][0];
      only.lastX = only.x;
      only.lastY = only.y;
    }
  };

  canvas.addEventListener('pointerdown', (e) => {
    if (state.override) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY });
    if (pointers.size === 1) canvas.classList.add('dragging');
    else if (pointers.size === 2) beginPinch();
    try { canvas.setPointerCapture(e.pointerId); } catch {}
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    p.x = e.clientX;
    p.y = e.clientY;
    if (pointers.size >= 2) {
      if (!pinch) beginPinch();
      if (pinch && state.free) {
        state.free.radius = clamp((pinch.radius * pinch.dist) / pinchDistance(), 22, 340);
        applyCamera();
      }
      return;
    }
    const dx = p.x - p.lastX;
    const dy = p.y - p.lastY;
    if (state.mode !== 'free' || !state.free) {
      if (Math.abs(dx) + Math.abs(dy) < 2) return;
      enterFreeFromCurrent();
    }
    p.lastX = p.x;
    p.lastY = p.y;
    const f = state.free;
    f.yaw -= dx * 0.0048;
    f.pitch = clamp(f.pitch + dy * 0.0038, -0.08, 1.25);
    applyCamera();
  });
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('lostpointercapture', (e) => {
    if (pointers.has(e.pointerId)) endPointer(e);
  });
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (state.override) return;
      e.preventDefault();
      if (state.mode !== 'free' || !state.free) enterFreeFromCurrent();
      const f = state.free;
      f.radius = clamp(f.radius * Math.exp(e.deltaY * 0.0011), 22, 340);
      applyCamera();
    },
    { passive: false }
  );
  canvas.addEventListener('dblclick', () => {
    if (state.override) return;
    goToShot(state.shot, { instant: false });
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  notifyShot();
  notifyMode();

  return {
    state,
    shots: SHOTS,
    goToShot,
    setOverride,
    clearOverride,
    applyCamera,
    enterFree: () => { if (state.mode !== 'free') enterFreeFromCurrent(); },
    update(dt) {
      if (state.mode !== 'director' || state.transitioning) {
        if (state.mode === 'free') applyCamera();
        return;
      }
      state.shotTime += dt;
      const sh = SHOTS[state.shot];
      if (state.shotTime >= sh.duration) {
        const next = (state.shot + 1) % SHOTS.length;
        state.shotTime = sh.duration;
        fadeTransition(() => {
          state.shot = next;
          state.shotTime = 0;
          notifyShot();
          applyCamera();
        });
      }
      applyCamera();
    },
  };
}
