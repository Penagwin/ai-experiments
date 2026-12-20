// Camera director: a continuous golden-hour establishing orbit, free OrbitControls,
// and a smooth train-chase camera. Handles mode blends without hard jumps.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CAMERA, RAIL_LINES } from './core/layout.js';
import { clamp, lerp, mod, smootherstep, TAU, damp } from './core/utils.js';

const UP = new THREE.Vector3(0, 1, 0);
const _desiredPos = new THREE.Vector3();
const _desiredLook = new THREE.Vector3();
const _desiredQuat = new THREE.Quaternion();
const _lookMat = new THREE.Matrix4();
const _fwd = new THREE.Vector3();
const _side = new THREE.Vector3();
const _out = new THREE.Vector3();

const TRAIN_LABELS = {};
for (const line of RAIL_LINES) {
  for (let i = 1; i <= line.trainCount; i++) {
    TRAIN_LABELS[`${line.id}-${i}`] = `${line.name} ${String(i).padStart(2, '0')}`;
  }
}
const TRAIN_IDS = Object.keys(TRAIN_LABELS);

const MODE_DETAILS = {
  cinematic: 'One slow revolution over Aurelia',
  orbit: 'Drag to orbit · scroll to zoom · release to drift',
};

export function createCameraDirector({ camera, domElement, transit, onChange = null, onOrbitStart = null }) {
  const CINE = CAMERA.cinematics;

  camera.fov = CAMERA.fov;
  camera.near = CAMERA.near;
  camera.far = CAMERA.far;
  camera.position.set(...CAMERA.heroPosition);
  camera.up.set(0, 1, 0);
  camera.lookAt(new THREE.Vector3(...CAMERA.heroTarget));
  camera.updateProjectionMatrix();

  const controls = new OrbitControls(camera, domElement);
  controls.enabled = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.enablePan = false;
  controls.rotateSpeed = 0.55;
  controls.zoomSpeed = 0.8;
  controls.minDistance = 30;
  controls.maxDistance = 260;
  controls.minPolarAngle = 0.16;
  controls.maxPolarAngle = 1.7;
  controls.target.set(...CAMERA.orbitTarget);
  controls.update();

  controls.addEventListener('start', () => {
    if (mode === 'orbit') onOrbitStart?.();
  });

  let mode = 'cinematic';
  let cineTime = 0;
  let chaseIndex = 0;

  const lastLookTarget = new THREE.Vector3(...CAMERA.heroTarget);
  const chasePos = new THREE.Vector3();
  const chaseLook = new THREE.Vector3();
  let chaseInitialized = false;

  const blend = {
    active: false,
    t: 0,
    dur: 1.25,
    fromPos: new THREE.Vector3(),
    fromQuat: new THREE.Quaternion(),
    fromFov: CAMERA.fov,
  };

  let viewAspect = camera.aspect;

  // Portrait screens keep the same vertical FOV, which would crop most of the diorama
  // horizontally. Widen the lens slightly and pull the camera back a little instead.
  function fovBoost() {
    return viewAspect < 1.15 ? Math.min(13, (1.15 - viewAspect) * 18) : 0;
  }

  function framingScale() {
    return viewAspect < 1.15 ? 1 + Math.min(0.34, (1.15 - viewAspect) * 0.48) : 1;
  }

  function setViewportAspect(aspect) {
    if (!Number.isFinite(aspect) || aspect <= 0) return;
    viewAspect = aspect;
    if (mode === 'orbit') {
      camera.fov = CAMERA.fov + fovBoost();
      camera.updateProjectionMatrix();
    }
  }

  function trainLabel(id = TRAIN_IDS[chaseIndex]) {
    return TRAIN_LABELS[id] ?? id;
  }

  function currentTrainId() {
    return TRAIN_IDS[chaseIndex] ?? 'cloudline-1';
  }

  /** Continuous closed orbit. At time 0 this is exactly the hero composition. */
  function cinematicPose(time, outPos, outLook) {
    const delta = (mod(time, CINE.period) / CINE.period) * TAU;
    const angle = CINE.startAngle + delta;
    // Radius stays in ~194..204 and height in ~78..84 so the whole sky loop and all
    // three satellites stay framed with a band of sunset sky above, while the camera
    // stays well clear of the airship lanes (ships cruise beyond r 225, y 59..83).
    const frame = framingScale();
    const radius = (198 + 4.0 * Math.sin(delta) + 2.2 * Math.sin(2 * delta) - 1.2 * (1 - Math.cos(delta))) * frame;
    const baseHeight = 78 + 3.8 * (1 - Math.cos(delta)) + 1.6 * Math.sin(2 * delta);
    const height = 13 + (baseHeight - 13) * frame;

    // Look-at drifts gently but is exactly CAMERA.heroTarget at t = 0.
    const lx = -6 + 4.2 * (Math.sin(delta - 0.3) - Math.sin(-0.3));
    const lz = 14 + 3.6 * (Math.sin(delta + 0.45) - Math.sin(0.45));
    const ly = 13 + 1.2 * (1 - Math.cos(delta)) + 0.45 * Math.sin(2 * delta);

    outPos.set(Math.cos(angle) * radius, height, Math.sin(angle) * radius);
    outLook.set(lx, ly, lz);
    return 45 + 1.3 * Math.sin(delta) + fovBoost();
  }

  function rotationFor(pos, look, outQuat) {
    _lookMat.lookAt(pos, look, UP);
    outQuat.setFromRotationMatrix(_lookMat);
  }

  /** Compute the chase camera's desired pose for the active train. */
  function updateChaseDesired(dtFrame, snap = false) {
    const id = currentTrainId();
    let target = null;
    try {
      target = transit.getChaseTarget?.(id);
    } catch {
      target = null;
    }

    if (!target) {
      // Fallback: keep the camera near the city if a train lookup is unavailable.
      _desiredPos.set(100, 65, 138);
      _desiredLook.set(0, 16, 2);
      chasePos.copy(_desiredPos);
      chaseLook.copy(_desiredLook);
      return;
    }

    const pos = target.position;
    const forward = target.forward;
    _fwd.set(forward.x, 0, forward.z);
    if (_fwd.lengthSq() < 1e-5) _fwd.set(0, 0, 1);
    _fwd.normalize();

    // Move to the outside of the city so the skyline sits behind the train.
    _side.crossVectors(UP, _fwd);
    if (_side.lengthSq() < 1e-5) _side.set(1, 0, 0);
    _side.normalize();
    _out.set(pos.x, 0, pos.z);
    const sideSign = _out.dot(_side) >= 0 ? 1 : -1;

    const isMetro = id.startsWith('meridian');
    const reach = 1 + (framingScale() - 1) * 0.8;
    if (isMetro) {
      // A side-on aerial dolly outside the central plateau. The sightline clears the
      // outer corner towers (max top 23.87) and station gantries, while the spire and
      // inner skyline sit directly behind the train.
      _out.set(pos.x, 0, pos.z);
      if (_out.lengthSq() < 1e-5) _out.copy(_side);
      else _out.normalize();
      _desiredPos.copy(pos).addScaledVector(_out, 16.0 * reach).addScaledVector(_fwd, -2.8 * reach);
      _desiredPos.y = pos.y + 22.5 * reach;
      _desiredLook.copy(pos).addScaledVector(_fwd, 2.0);
      _desiredLook.y = pos.y + 1.2;
    } else {
      // Aerial chase that clears station canopies and side-mounted name boards
      // (roof ~track+3.2, sign top ~track+5.7) and keeps the train large in frame.
      const behind = 20.0 * reach;
      const lateral = 11.5 * reach;
      const lift = 12.0 * reach;
      const lookAhead = 6.5;

      _desiredPos
        .copy(pos)
        .addScaledVector(_fwd, -behind)
        .addScaledVector(_side, lateral * sideSign);
      _desiredPos.y = pos.y + lift;

      _desiredLook.copy(pos).addScaledVector(_fwd, lookAhead);
      _desiredLook.y = pos.y + 1.5;
    }

    if (snap || !chaseInitialized) {
      chasePos.copy(_desiredPos);
      chaseLook.copy(_desiredLook);
      chaseInitialized = true;
    } else {
      const posLambda = 4.2;
      const lookLambda = 7.0;
      chasePos.x = damp(chasePos.x, _desiredPos.x, posLambda, dtFrame);
      chasePos.y = damp(chasePos.y, _desiredPos.y, 6.0, dtFrame);
      chasePos.z = damp(chasePos.z, _desiredPos.z, posLambda, dtFrame);
      chaseLook.x = damp(chaseLook.x, _desiredLook.x, lookLambda, dtFrame);
      chaseLook.y = damp(chaseLook.y, _desiredLook.y, lookLambda, dtFrame);
      chaseLook.z = damp(chaseLook.z, _desiredLook.z, lookLambda, dtFrame);
    }
  }

  function notify() {
    onChange?.(getInfo());
  }

  function getInfo() {
    const id = currentTrainId();
    const isChase = mode === 'chase';
    const chaseVerb = id.startsWith('meridian') ? 'Riding alongside' : 'Riding behind';
    return {
      mode,
      modeName: mode === 'cinematic' ? 'Cinematic tour' : mode === 'orbit' ? 'Free orbit' : 'Train chase',
      detail: isChase ? `${chaseVerb} ${trainLabel(id)} · press T to switch train` : MODE_DETAILS[mode],
      trainId: isChase ? id : null,
      trainLabel: isChase ? trainLabel(id) : null,
    };
  }

  function applyBodyMode() {
    document.body.classList.remove('mode-cinematic', 'mode-orbit', 'mode-chase');
    document.body.classList.add(`mode-${mode}`);
  }

  function syncOrbitFromCurrent() {
    // Aim the orbit pivot along the camera's *actual* view direction so enabling
    // OrbitControls never snaps the view, even if a mode blend was still in flight.
    camera.getWorldDirection(_fwd);
    const dist = clamp(camera.position.distanceTo(lastLookTarget), 34, 240);
    controls.target.copy(camera.position).addScaledVector(_fwd, dist);
    controls.enabled = true;
    controls.update();
  }

  function setMode(nextMode) {
    if (nextMode !== 'cinematic' && nextMode !== 'orbit' && nextMode !== 'chase') return;
    if (nextMode === mode) {
      if (nextMode === 'chase') cycleTrain();
      return;
    }

    if (mode === 'orbit') controls.enabled = false;

    blend.fromPos.copy(camera.position);
    blend.fromQuat.copy(camera.quaternion);
    blend.fromFov = camera.fov;
    blend.t = 0;

    const previousMode = mode;
    mode = nextMode;

    if (nextMode === 'orbit') {
      blend.active = false;
      camera.fov = CAMERA.fov + fovBoost();
      camera.updateProjectionMatrix();
      syncOrbitFromCurrent();
    } else if (nextMode === 'chase') {
      blend.active = true;
      blend.dur = 1.35;
      if (previousMode === 'chase') {
        blend.active = false;
      } else {
        // Snap the internal chase spring to its ideal pose so the blend flies to a stable shot.
        updateChaseDesired(0, true);
      }
    } else {
      blend.active = true;
      blend.dur = previousMode === 'orbit' ? 1.45 : 1.3;
    }

    applyBodyMode();
    notify();
  }

  function cycleTrain(direction = 1) {
    if (TRAIN_IDS.length === 0) return;
    chaseIndex = mod(chaseIndex + direction, TRAIN_IDS.length);
    chaseInitialized = false;
    if (mode === 'chase') {
      // Smoothly swing across to the next train instead of cutting.
      blend.fromPos.copy(camera.position);
      blend.fromQuat.copy(camera.quaternion);
      blend.fromFov = camera.fov;
      blend.t = 0;
      blend.dur = 1.2;
      blend.active = true;
      updateChaseDesired(0, true);
    }
    notify();
  }

  function update(dtSim, dtFrame) {
    const frameDt = clamp(dtFrame, 0, 0.25);

    if (mode === 'orbit') {
      controls.update();
      lastLookTarget.copy(controls.target);
      return;
    }

    let targetFov = CAMERA.fov;

    if (mode === 'cinematic') {
      cineTime += dtSim;
      targetFov = cinematicPose(cineTime, _desiredPos, _desiredLook);
      lastLookTarget.copy(_desiredLook);
    } else {
      updateChaseDesired(frameDt, false);
      _desiredPos.copy(chasePos);
      _desiredLook.copy(chaseLook);
      lastLookTarget.copy(_desiredLook);
      targetFov = 46.5 + fovBoost() * 0.8;
    }

    rotationFor(_desiredPos, _desiredLook, _desiredQuat);

    if (blend.active) {
      blend.t += frameDt;
      const k = smootherstep(0, 1, blend.t / blend.dur);
      camera.position.lerpVectors(blend.fromPos, _desiredPos, k);
      camera.quaternion.slerpQuaternions(blend.fromQuat, _desiredQuat, k);
      targetFov = lerp(blend.fromFov, targetFov, k);
      if (blend.t >= blend.dur) blend.active = false;
    } else {
      camera.position.copy(_desiredPos);
      camera.quaternion.copy(_desiredQuat);
    }

    if (Math.abs(camera.fov - targetFov) > 0.002) {
      camera.fov = targetFov;
      camera.updateProjectionMatrix();
    }
  }

  /** Optional: snap orbit target to a train for a cinematic free look. */
  function focusOrbitOnOrigin() {
    if (mode !== 'orbit') return;
    controls.target.set(...CAMERA.orbitTarget);
  }

  return {
    controls,
    update,
    setMode,
    setViewportAspect,
    cycleTrain,
    getInfo,
    focusOrbitOnOrigin,
    getMode: () => mode,
    getCurrentTrainId: currentTrainId,
  };
}
