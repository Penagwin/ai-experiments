// HDR drone garland orbiting the upper spire. Fourteen tiny dark drones with bright
// lamps that cycle cyan -> pink -> amber -> lime, staggered in phase and altitude.
// All paths stay strictly inside radius 16.8..19.4 and y 52..66.

import * as THREE from 'three';
import { ATTRACTIONS } from '../core/layout.js';
import { TAU, RNG } from '../core/utils.js';
import { glow } from '../core/voxel.js';
import { InstancedVoxels } from './instancer.js';
import { DRONE_SEED } from './fleet.js';

const Y_AXIS = new THREE.Vector3(0, 1, 0);
const Z_AXIS = new THREE.Vector3(0, 0, 1);
const ONE_SCALE = new THREE.Vector3(1, 1, 1);
const _pos = new THREE.Vector3();
const _qa = new THREE.Quaternion();
const _qb = new THREE.Quaternion();
const _color = new THREE.Color();
const _world = new THREE.Matrix4();

const PALETTE = [
  glow('#5fe6ff', 3.0),
  glow('#ff5fa2', 3.0),
  glow('#ffb347', 3.0),
  glow('#8dffb0', 3.0),
];

const LAMP_TOP = new THREE.Matrix4().compose(
  new THREE.Vector3(0, 0.25, 0),
  new THREE.Quaternion(),
  new THREE.Vector3(0.34, 0.34, 0.34),
);
const LAMP_BOTTOM = new THREE.Matrix4().compose(
  new THREE.Vector3(0, -0.21, 0),
  new THREE.Quaternion(),
  new THREE.Vector3(0.28, 0.28, 0.28),
);

export function buildDrones() {
  const orbit = ATTRACTIONS.droneOrbit;
  const count = orbit.count;
  const rng = new RNG(DRONE_SEED);
  const drones = [];

  for (let i = 0; i < count; i++) {
    const rank = (i * 5) % count;
    const frac = count > 1 ? rank / (count - 1) : 0.5;
    const yFrac = count > 1 ? i / (count - 1) : 0.5;
    const yCenter = 54.3 + yFrac * 9.4;
    const yAmp = Math.min(1.7, yCenter - 52.6, 65.4 - yCenter);
    drones.push({
      index: i,
      omega: 0.35 + frac * 0.45,
      theta0: (i / count) * TAU + (rng.next() - 0.5) * 0.35,
      rBase: 17.7 + rng.next() * 0.8,
      rAmp: 0.28,
      rOmega: 0.35 + rng.next() * 0.4,
      rPhase: rng.next() * TAU,
      yCenter,
      yAmp,
      yOmega: 0.5 + rng.next() * 0.4,
      yPhase: rng.next() * TAU,
    });
  }

  const field = new InstancedVoxels('drone-fleet');
  for (let i = 0; i < count; i++) {
    const owner = field.addOwner();
    // Tiny dark quadcopter body.
    field.addCenterBox(owner, 0, 0, 0, 0.56, 0.22, 0.56, '#1c2032');
    field.addCenterBox(owner, 0, 0.14, 0, 0.34, 0.1, 0.34, '#3a4166');
    field.addCenterBox(owner, 0, 0.02, 0, 0.88, 0.06, 0.1, '#262b44');
    field.addCenterBox(owner, 0, 0.02, 0, 0.1, 0.06, 0.88, '#262b44');
    field.addCenterBox(owner, -0.41, 0.06, 0, 0.12, 0.06, 0.12, '#3fc7c2');
    field.addCenterBox(owner, 0.41, 0.06, 0, 0.12, 0.06, 0.12, '#3fc7c2');
    field.addCenterBox(owner, 0, 0.06, -0.41, 0.12, 0.06, 0.12, '#3fc7c2');
    field.addCenterBox(owner, 0, 0.06, 0.41, 0.12, 0.06, 0.12, '#3fc7c2');
  }
  field.build({ roughness: 0.7, metalness: 0.12, castShadow: false, receiveShadow: false });
  field.group.name = 'life-drones';

  // Shared lamp field: two instances per drone (top + underglow).
  const lampGeo = new THREE.BoxGeometry(1, 1, 1);
  const lampMat = new THREE.MeshBasicMaterial({ toneMapped: false, fog: true });
  const lamps = new THREE.InstancedMesh(lampGeo, lampMat, count * 2);
  lamps.name = 'drone-lamps';
  lamps.frustumCulled = false;
  lamps.castShadow = false;
  lamps.receiveShadow = false;
  lamps.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  field.group.add(lamps);

  const _update = (time) => {
    for (let i = 0; i < count; i++) {
      const d = drones[i];
      const theta = d.theta0 + d.omega * time;
      const r = d.rBase + d.rAmp * Math.sin(d.rOmega * time + d.rPhase);
      const cs = Math.cos(theta);
      const sn = Math.sin(theta);
      const y = d.yCenter + d.yAmp * Math.sin(d.yOmega * time + d.yPhase);
      const yaw = -theta;
      const bank = 0.16 + 0.06 * Math.sin(time * 0.9 + i * 1.7);
      _qa.setFromAxisAngle(Y_AXIS, yaw);
      _qb.setFromAxisAngle(Z_AXIS, bank);
      _qa.multiply(_qb);
      _pos.set(r * cs, y, r * sn);
      const owner = field.owner(i);
      owner.compose(_pos, _qa, ONE_SCALE);

      // Lamp colours: cycle through cyan / pink / amber / lime with staggered timing.
      const cycle = ((Math.floor(time * 0.5 + i * 0.37) + i) % 4 + 4) % 4;
      const base = PALETTE[cycle];
      const pulse = 0.78 + 0.22 * Math.sin(time * 3.6 + i * 1.37);
      _color.setRGB(base[0] * pulse, base[1] * pulse, base[2] * pulse);
      lamps.setColorAt(i * 2, _color);
      lamps.setColorAt(i * 2 + 1, _color);

      _world.multiplyMatrices(owner, LAMP_TOP);
      lamps.setMatrixAt(i * 2, _world);
      _world.multiplyMatrices(owner, LAMP_BOTTOM);
      lamps.setMatrixAt(i * 2 + 1, _world);
    }
    field.update();
    lamps.instanceMatrix.needsUpdate = true;
    if (lamps.instanceColor) lamps.instanceColor.needsUpdate = true;
  };

  _update(0);

  return {
    group: field.group,
    field,
    lamps,
    count,
    update: _update,
    params: drones,
  };
}
