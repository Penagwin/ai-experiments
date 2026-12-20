// Arc-length helpers for the Aurelia rail loops. All route geometry derives
// from layout.js curve functions; nothing here samples outside the contract.

import * as THREE from 'three';
import * as LAYOUT from '../../layout.js';

const _p = new THREE.Vector3();
const _t = new THREE.Vector3();

export function mod(a, n) {
  const r = a % n;
  return r < 0 ? r + n : r;
}

export function routeLength(routeId) {
  return LAYOUT.getRouteCurve(routeId).getLength();
}

/** Signed arc offset from refS to s in (-L/2, L/2]. */
export function signedOffset(routeId, s, refS) {
  const L = routeLength(routeId);
  let d = mod(s - refS, L);
  if (d > L / 2) d -= L;
  return d;
}

/**
 * Frame on the route at arc position s (world units from u = 0).
 * Returns { x, y, z, tx, tz, sx, sz, u } where (tx,tz) is the unit forward
 * tangent and (sx,sz) is the unit right-hand lateral (local +X for a model
 * whose forward is +Z rotated by heading = atan2(tx, tz)).
 */
export function routeFrame(routeId, s) {
  const L = routeLength(routeId);
  const u = mod(s / L, 1);
  LAYOUT.routePoint(routeId, u, _p);
  LAYOUT.routeTangent(routeId, u, _t);
  const tl = Math.hypot(_t.x, _t.z) || 1;
  const tx = _t.x / tl;
  const tz = _t.z / tl;
  return {
    x: _p.x, y: _p.y, z: _p.z,
    tx, tz, sx: tz, sz: -tx, u,
  };
}

/** Lateral offset from the centerline in world XZ at a frame. */
export function offsetPoint(f, lateral, along = 0) {
  return {
    x: f.x + f.tx * along + f.sx * lateral,
    z: f.z + f.tz * along + f.sz * lateral,
  };
}
