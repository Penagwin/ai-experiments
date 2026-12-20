// Shared allocation-free construction helpers for transit geometry.

import * as THREE from 'three';

export const _pos = new THREE.Vector3();
export const _quat = new THREE.Quaternion();
export const _right = new THREE.Vector3();

/** Add an oriented box at arc distance s in the track frame. yOffset is the box centre relative to track y. */
export function addPathBox(batch, path, s, lateral, yOffset, w, h, d, color, opts) {
  path.sampleFrame(s, _pos, _quat);
  _right.set(1, 0, 0).applyQuaternion(_quat);
  _pos.x += _right.x * lateral;
  _pos.z += _right.z * lateral;
  _pos.y += yOffset;
  batch.addOrientedBox([_pos.x, _pos.y, _pos.z], [w, h, d], color, _quat, opts);
}

/** Add a box at arc distance s with an absolute world centre Y (used for ground piers and columns). */
export function addPathBoxWorldY(batch, path, s, lateral, worldCenterY, w, h, d, color, opts) {
  path.sampleFrame(s, _pos, _quat);
  _right.set(1, 0, 0).applyQuaternion(_quat);
  _pos.x += _right.x * lateral;
  _pos.z += _right.z * lateral;
  _pos.y = worldCenterY;
  batch.addOrientedBox([_pos.x, _pos.y, _pos.z], [w, h, d], color, _quat, opts);
}
