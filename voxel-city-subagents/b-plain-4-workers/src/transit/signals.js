// Signal masts at every block boundary plus one dynamic InstancedMesh of lamps.

import * as THREE from 'three';
import { glow } from '../core/voxel.js';
import { addPathBox, _pos, _quat, _right } from './buildUtils.js';

const STATION_SIDE = {
  northgate: -1,
  verdant: -1,
  harbor: -1,
  solstice: 1,
  meridian: 1,
  harborview: 1,
  aurora: 1,
  highgarden: 1,
};

export const SIGNAL_LAMP_RGB = {
  red: glow('#ff3450', 2.8),
  amber: glow('#ffb347', 2.5),
  green: glow('#5cffab', 2.25),
};
export const SIGNAL_LAMP_OFF = [0.055, 0.06, 0.09];

function signalSideFor(line, s, path) {
  if (line.kind !== 'sky') return -1; // metro signals sit on the inward side
  // Sky signals sit camera-side except when a station platform occupies that side.
  let bestDist = Infinity;
  let side = 1;
  for (const stop of path.stops) {
    const raw = modShort(stop.s - s, path.length);
    const dist = Math.abs(raw);
    if (dist < bestDist) {
      bestDist = dist;
      side = -(STATION_SIDE[stop.id] ?? 1);
    }
  }
  return bestDist < 13.5 ? side : 1;
}

function modShort(v, L) {
  let x = v % L;
  if (x > L * 0.5) x -= L;
  if (x < -L * 0.5) x += L;
  return x;
}

export function buildSignalMasts(lines, pathsByLine, litByLine) {
  const lamps = [];
  const bases = {};

  for (const line of lines) {
    const path = pathsByLine.get(line.id);
    const lit = litByLine.get(line.id);
    const blockCount = line.blockCount;
    const blockLen = path.length / blockCount;
    const baseIndex = lamps.length;
    bases[line.id] = { base: baseIndex, count: blockCount };

    for (let k = 0; k < blockCount; k++) {
      const s = k * blockLen;
      const side = signalSideFor(line, s, path);
      const lateral = side * 1.92;

      // bracket arm from the deck + post
      addPathBox(lit, path, s, side * 1.63, -0.4, 0.68, 0.13, 0.2, '#272c47', {
        topColor: '#49527a',
        jitter: 0.03,
        seed: k * 31 + 1,
      });
      addPathBox(lit, path, s, lateral, 1.28, 0.16, 3.7, 0.16, '#242944', {
        topColor: '#454e76',
        jitter: 0.02,
        seed: k * 37 + 2,
      });
      addPathBox(lit, path, s, lateral, -0.63, 0.26, 0.16, 0.26, '#1d2138', {
        jitter: 0.02,
        seed: k * 41 + 3,
      });
      // head housing + hood cap + finial
      addPathBox(lit, path, s, lateral, 2.6, 0.38, 1.04, 0.28, '#1c2138', {
        topColor: line.color,
        jitter: 0.02,
        seed: k * 43 + 4,
      });
      addPathBox(lit, path, s, lateral, 3.16, 0.46, 0.1, 0.36, line.color, {
        topColor: line.glowColor,
        jitter: 0.02,
        seed: k * 47 + 5,
      });
      addPathBox(lit, path, s, lateral, 3.25, 0.16, 0.1, 0.16, '#f1e0c8', {
        jitter: 0.02,
        seed: k * 53 + 6,
      });
      // dark bezels for the three aspects (red top, amber middle, green bottom)
      for (let aspect = 0; aspect < 3; aspect++) {
        const yOff = 2.92 - aspect * 0.32;
        addPathBox(lit, path, s, lateral, yOff, 0.28, 0.28, 0.31, '#0e1222', {
          jitter: 0.01,
          seed: k * 59 + aspect,
        });
      }
      // dynamic lamp cubes (matrices fixed; colours updated by simulation state)
      path.sampleFrame(s, _pos, _quat);
      _right.set(1, 0, 0).applyQuaternion(_quat);
      const px = _pos.x + _right.x * lateral;
      const pz = _pos.z + _right.z * lateral;
      for (let aspect = 0; aspect < 3; aspect++) {
        const yOff = 2.92 - aspect * 0.32;
        lamps.push({
          x: px,
          y: _pos.y + yOff,
          z: pz,
          qx: _quat.x,
          qy: _quat.y,
          qz: _quat.z,
          qw: _quat.w,
        });
      }
    }
  }
  return { lamps, bases, signalCount: lamps.length / 3 };
}

export function createSignalLampMesh(lamps) {
  const geometry = new THREE.BoxGeometry(0.2, 0.2, 0.34);
  const material = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    toneMapped: false,
  });
  const mesh = new THREE.InstancedMesh(geometry, material, lamps.length);
  mesh.name = 'signal-lamps';
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.frustumCulled = false;

  const dummy = new THREE.Object3D();
  for (let i = 0; i < lamps.length; i++) {
    const l = lamps[i];
    dummy.position.set(l.x, l.y, l.z);
    dummy.quaternion.set(l.qx, l.qy, l.qz, l.qw);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;

  for (let i = 0; i < lamps.length; i++) {
    mesh.setColorAt(i, new THREE.Color(SIGNAL_LAMP_OFF[0], SIGNAL_LAMP_OFF[1], SIGNAL_LAMP_OFF[2]));
  }
  mesh.instanceColor.needsUpdate = true;
  return mesh;
}

const ASPECT_ORDER = ['red', 'amber', 'green'];

export function applySignalColors(mesh, base, signals) {
  const arr = mesh.instanceColor.array;
  let any = false;
  for (let k = 0; k < signals.length; k++) {
    const active = ASPECT_ORDER.indexOf(signals[k].state);
    for (let aspect = 0; aspect < 3; aspect++) {
      const rgb = aspect === active ? SIGNAL_LAMP_RGB[ASPECT_ORDER[aspect]] : SIGNAL_LAMP_OFF;
      const idx = (base + k * 3 + aspect) * 3;
      if (arr[idx] !== rgb[0] || arr[idx + 1] !== rgb[1] || arr[idx + 2] !== rgb[2]) {
        arr[idx] = rgb[0];
        arr[idx + 1] = rgb[1];
        arr[idx + 2] = rgb[2];
        any = true;
      }
    }
  }
  if (any) mesh.instanceColor.needsUpdate = true;
}
