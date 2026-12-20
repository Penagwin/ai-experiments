// Camera direction: auto cinematic tour, free orbit, and train-chase rides.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { clamp, mod, TAU } from './noise.js';

const DEG = Math.PI / 180;

// [radius, azimuth°, height, targetX, targetY, targetZ]
const CINE_KEYS = [
  [126, 52, 37.0, 0, 24, 0],
  [112, 73, 33.5, 0, 24, 0],
  [100, 101, 28.0, -2, 23, 0],
  [88, 131, 25.0, -4, 21.5, 2],
  [94, 160, 30.0, -4, 22, 0],
  [110, 204, 53.0, 0, 22.5, 0],
  [104, 252, 46.0, 2, 22, 0],
  [108, 300, 38.0, 4, 23, 0],
  [89, 338, 28.0, 7, 21.5, 2],
  [98, 12, 27.0, 2, 22.5, 0],
  [114, 34, 34.0, 0, 23.5, 0],
];

const UP = new THREE.Vector3(0, 1, 0);
const RIDE_OFF_INNER = new THREE.Vector3(1.05, 4.05, -2.35);
const RIDE_OFF_OUTER = new THREE.Vector3(1.05, 3.5, -2.35);
const RIDE_FWD = new THREE.Vector3();

export class CameraDirector {
  constructor(camera, canvas, loops, trains, opts = {}) {
    this.camera = camera;
    this.canvas = canvas;
    this.loops = loops;
    this.trains = trains;
    this.mode = 'cinematic';
    this.onModeChange = opts.onModeChange || (() => {});
    this.cineDuration = 96;
    this.cineT = 0;
    this.lookTarget = new THREE.Vector3(0, 24, 0);
    this.curTarget = new THREE.Vector3(0, 24, 0);
    this.blend = 1;
    this.fromPos = new THREE.Vector3();
    this.fromQuat = new THREE.Quaternion();
    this.tmpObj = new THREE.Object3D();
    this.lookMat = new THREE.Matrix4();
    this.desiredQuat = new THREE.Quaternion();
    this.desiredPos = new THREE.Vector3();
    this.desiredTarget = new THREE.Vector3();
    this.rideTrain = null;
    this.ridePos = new THREE.Vector3();
    this.rideTarget = new THREE.Vector3();
    this.rideInit = false;

    const posCurvePts = [], tgtCurvePts = [];
    for (const k of CINE_KEYS) {
      const a = k[1] * DEG;
      posCurvePts.push(new THREE.Vector3(Math.cos(a) * k[0], k[2], Math.sin(a) * k[0]));
      tgtCurvePts.push(new THREE.Vector3(k[3], k[4], k[5]));
    }
    this.posCurve = new THREE.CatmullRomCurve3(posCurvePts, true, 'centripetal', 0.5);
    this.tgtCurve = new THREE.CatmullRomCurve3(tgtCurvePts, true, 'centripetal', 0.5);
    this.posCurve.arcLengthDivisions = 900;
    this.tgtCurve.arcLengthDivisions = 400;

    // Free-orbit controls
    this.controls = new OrbitControls(camera, canvas);
    this.controls.enabled = false;
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.rotateSpeed = 0.55;
    this.controls.zoomSpeed = 0.75;
    this.controls.enablePan = false;
    this.controls.minDistance = 26;
    this.controls.maxDistance = 235;
    this.controls.minPolarAngle = 0.12;
    this.controls.maxPolarAngle = 1.56;
    this.controls.target.set(0, 23, 0);

    // Any pointer interaction on the canvas while in a directed mode hands control to free orbit.
    const handoff = (e) => {
      if (e.target !== canvas) return;
      if (this.mode !== 'orbit') {
        this._switchTo('orbit', true);
        this.onModeChange('orbit');
      }
    };
    window.addEventListener('pointerdown', handoff, { capture: true, passive: true });
    window.addEventListener('wheel', handoff, { capture: true, passive: true });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    // start exactly on the opening frame of the tour
    this._evalCinematic(0, this.desiredPos, this.desiredTarget);
    camera.position.copy(this.desiredPos);
    this.curTarget.copy(this.desiredTarget);
    this.lookTarget.copy(this.desiredTarget);
    camera.lookAt(this.curTarget);
  }

  setMode(mode) {
    if (mode === this.mode) {
      if (mode === 'cinematic') { this.cineT = 0; }
      return;
    }
    this._switchTo(mode, false);
    this.onModeChange(mode);
  }

  _switchTo(mode, fromHandoff) {
    const prev = this.mode;
    if (mode === 'orbit') {
      this.controls.enabled = true;
      // start orbiting around whatever the directed camera was framing
      this.controls.target.copy(this.curTarget);
      this.controls.update();
      this.mode = 'orbit';
      return;
    }
    this.controls.enabled = false;
    this.mode = mode;
    this.blend = 0;
    this.fromPos.copy(this.camera.position);
    this.fromQuat.copy(this.camera.quaternion);
    this.rideInit = false;
    if (mode === 'cinematic') {
      this.cineT = 0;
    } else if (mode === 'ride-red' || mode === 'ride-teal') {
      this.rideTrain = this._pickRideTrain(mode === 'ride-red' ? 'red' : 'teal');
    }
  }

  /** Choose the train on a loop that is farthest from the station, so a ride starts on the open line. */
  _pickRideTrain(livery) {
    const list = this.trains.trains.filter((t) => t.livery === livery);
    let best = list[0] || null, bestScore = -Infinity;
    for (const t of list) {
      const L = t.loop.length;
      const d = mod(t.s - t.loop.stationS, L);
      const fromStation = Math.min(d, L - d);
      const score = fromStation + (t.dwell > 0 ? -1e6 : 0);
      if (score > bestScore) { bestScore = score; best = t; }
    }
    return best;
  }

  _evalCinematic(t, pos, target) {
    const u = ((t % this.cineDuration) + this.cineDuration) % this.cineDuration / this.cineDuration;
    this.posCurve.getPointAt(u, pos);
    this.tgtCurve.getPointAt(u, target);
    // subtle organic drift
    target.y += Math.sin(t * 0.21) * 0.35;
    pos.y += Math.sin(t * 0.17 + 0.8) * 0.45;
  }

  _evalRide(dt, time) {
    const tr = this.rideTrain;
    if (!tr) return;
    // Rear-coach travelling shot: camera rides just above the last car and always aims at the locomotive,
    // so even on the inner loop's tight bends the whole train stays in frame.
    const car = tr.cars[tr.nCars - 1];
    const lead = tr.cars[0];
    const offPos = tr.loop.name === 'inner' ? RIDE_OFF_INNER : RIDE_OFF_OUTER;
    this.ridePos.copy(offPos).applyQuaternion(car.quaternion).add(car.position);
    RIDE_FWD.set(0, 0, 1).applyQuaternion(lead.quaternion);
    this.rideTarget.copy(lead.position).addScaledVector(RIDE_FWD, 1.1);
    this.rideTarget.y += 1.55;
    this.desiredPos.copy(this.ridePos);
    this.desiredTarget.copy(this.rideTarget);
  }

  update(dt, time) {
    if (this.mode === 'orbit') {
      this.controls.update();
      this.curTarget.copy(this.controls.target);
      this.lookTarget.copy(this.curTarget);
      return;
    }
    if (this.mode === 'cinematic') {
      this.cineT += dt;
      this._evalCinematic(this.cineT, this.desiredPos, this.desiredTarget);
    } else {
      this._evalRide(dt, time);
    }
    // aim (camera convention: -Z toward the target)
    this.lookMat.lookAt(this.desiredPos, this.desiredTarget, UP);
    this.desiredQuat.setFromRotationMatrix(this.lookMat);

    if (this.blend < 1) {
      this.blend = Math.min(1, this.blend + dt / 1.6);
      const e = this.blend * this.blend * (3 - 2 * this.blend);
      this.camera.position.lerpVectors(this.fromPos, this.desiredPos, e);
      this.camera.quaternion.slerpQuaternions(this.fromQuat, this.desiredQuat, e);
      this.curTarget.lerp(this.desiredTarget, Math.min(1, e * 1.3));
      if (this.blend >= 1) {
        this.camera.position.copy(this.desiredPos);
        this.camera.quaternion.copy(this.desiredQuat);
        this.curTarget.copy(this.desiredTarget);
      }
    } else {
      this.camera.position.copy(this.desiredPos);
      this.camera.quaternion.copy(this.desiredQuat);
      this.curTarget.copy(this.desiredTarget);
    }
    this.lookTarget.copy(this.curTarget);
  }
}
