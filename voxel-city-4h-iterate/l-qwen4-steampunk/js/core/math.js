import * as THREE from 'three';

// ---------- deterministic RNG ----------
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = (h ^ (h >>> 13)) | 0;
  h = Math.imul(h, 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// ---------- basic helpers ----------
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
// frame-rate independent exponential approach
export const damp = (cur, target, lambda, dt) => lerp(cur, target, 1 - Math.exp(-lambda * dt));

// ---------- value noise ----------
function hash2i(x, y) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = (h ^ (h >>> 13)) | 0;
  h = Math.imul(h, 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function noise2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2i(xi, yi), b = hash2i(xi + 1, yi);
  const c = hash2i(xi, yi + 1), d = hash2i(xi + 1, yi + 1);
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
}

export function fbm2(x, y, octaves = 3) {
  let sum = 0, amp = 0.5, freq = 1, norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise2(x * freq, y * freq);
    norm += amp;
    amp *= 0.5; freq *= 2.1;
  }
  return sum / norm;
}

// ---------- Path3: arc-length parameterized 3D polyline with filleted corners ----------
// Used by trains, airship routes and the cinematic camera.
export class Path3 {
  /**
   * @param {THREE.Vector3[]} pts waypoints
   * @param {object} opts {closed, fillet (corner radius), step (sample spacing)}
   */
  constructor(pts, opts = {}) {
    this.closed = !!opts.closed;
    const fillet = opts.fillet ?? 0;
    const step = opts.step ?? 1.0;

    // build raw polyline (with fillets applied at corners)
    const raw = [];
    const P = pts.map(p => p.clone());
    const n = P.length;
    const last = this.closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const v = P[i];
      if (fillet > 0 && i > 0 || (this.closed && i > 0)) {
        // corner fillet: quadratic bezier from (v - dIn*r) through v to (v + dOut*r)
        const pPrev = P[(i - 1 + n) % n];
        const pNext = P[(i + 1) % n];
        const dIn = new THREE.Vector3().subVectors(v, pPrev).normalize();
        const dOut = new THREE.Vector3().subVectors(pNext, v).normalize();
        const r = Math.min(fillet, v.distanceTo(pPrev) * 0.45, v.distanceTo(pNext) * 0.45);
        const a = new THREE.Vector3().copy(v).addScaledVector(dIn, -r);
        const b = new THREE.Vector3().copy(v).addScaledVector(dOut, r);
        raw.push(a);
        const segs = Math.max(3, Math.ceil(r / 0.6));
        for (let s = 1; s < segs; s++) {
          const t = s / segs, it = 1 - t;
          raw.push(new THREE.Vector3(
            it * it * a.x + 2 * it * t * v.x + t * t * b.x,
            it * it * a.y + 2 * it * t * v.y + t * t * b.y,
            it * it * a.z + 2 * it * t * v.z + t * t * b.z
          ));
        }
        raw.push(b);
      } else {
        raw.push(new THREE.Vector3().copy(v));
      }
    }
    if (!this.closed) raw.push(new THREE.Vector3().copy(P[n - 1]));

    // resample to roughly uniform spacing
    const dense = [raw[0]];
    for (let i = 1; i < raw.length; i++) {
      const a = raw[i - 1], b = raw[i];
      const d = a.distanceTo(b);
      const k = Math.max(1, Math.round(d / step));
      for (let s = 1; s <= k; s++) {
        dense.push(new THREE.Vector3().lerpVectors(a, b, s / k));
      }
    }
    if (this.closed) {
      // ensure closure point
      const d0 = dense[0].distanceTo(dense[dense.length - 1]);
      if (d0 < 0.05) dense.pop();
    }

    // cumulative lengths
    this.points = dense;
    this.cum = [0];
    let total = 0;
    for (let i = 1; i < dense.length; i++) {
      total += dense[i].distanceTo(dense[i - 1]);
      this.cum.push(total);
    }
    if (this.closed) {
      total += dense[dense.length - 1].distanceTo(dense[0]);
      this.cum.push(total);
    }
    this.length = total;
    this._t = new THREE.Vector3();
  }

  wrap(s) {
    if (this.closed) {
      s = s % this.length;
      if (s < 0) s += this.length;
      return s;
    }
    return clamp(s, 0, this.length);
  }

  pointAt(s, out) {
    out = out || new THREE.Vector3();
    s = this.wrap(s);
    const cum = this.cum;
    // binary search
    let lo = 0, hi = cum.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] <= s) lo = mid; else hi = mid;
    }
    const segLen = cum[hi] - cum[lo] || 1e-6;
    const t = (s - cum[lo]) / segLen;
    const a = this.points[lo];
    let b;
    if (this.closed) {
      b = hi + 1 < this.points.length ? this.points[hi + 1] : this.points[0];
    } else {
      b = this.points[Math.min(hi + 1, this.points.length - 1)];
    }
    return out.lerpVectors(a, b, t);
  }

  tangentAt(s, out) {
    out = out || new THREE.Vector3();
    const d = 0.35;
    const a = this.pointAt(s - d, this._t);
    const b = this.pointAt(s + d, new THREE.Vector3());
    return out.subVectors(b, a).normalize();
  }
}

// orient a group along a path tangent (forward = +Z)
const _m = new THREE.Matrix4();
const _up = new THREE.Vector3(0, 1, 0);
export function orientAlong(group, pos, tangent, flip = false) {
  const target = new THREE.Vector3().copy(pos).add(tangent);
  _m.lookAt(flip ? pos : target, flip ? pos : pos, _up);
  // simpler: build basis directly
  const z = _t1.copy(tangent).normalize();
  if (flip) z.multiplyScalar(-1);
  const x = _t2.crossVectors(_up, z);
  if (x.lengthSq() < 1e-6) x.set(1, 0, 0);
  x.normalize();
  const y = _t3.crossVectors(z, x);
  _m.makeBasis(x, y, z);
  group.quaternion.setFromRotationMatrix(_m);
  group.position.copy(pos);
}
const _t1 = new THREE.Vector3(), _t2 = new THREE.Vector3(), _t3 = new THREE.Vector3();