// Shared math, deterministic randomness, and formatting helpers.
// This module is dependency-free so every scene module can import it cheaply.

export const TAU = Math.PI * 2;
export const DEG2RAD = Math.PI / 180;

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export const saturate = (v) => clamp(v, 0, 1);
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, v) => (b === a ? 0 : (v - a) / (b - a));
export const smoothstep = (edge0, edge1, x) => {
  const t = saturate(invLerp(edge0, edge1, x));
  return t * t * (3 - 2 * t);
};
export const smootherstep = (edge0, edge1, x) => {
  const t = saturate(invLerp(edge0, edge1, x));
  return t * t * t * (t * (t * 6 - 15) + 10);
};
export const mod = (n, m) => ((n % m) + m) % m;

/** Frame-rate independent exponential smoothing. */
export const damp = (current, target, lambda, dt) =>
  lerp(current, target, 1 - Math.exp(-lambda * dt));

export const modAngle = (a) => mod(a + Math.PI, TAU) - Math.PI;
export const angleDelta = (from, to) => modAngle(to - from);
export const dampAngle = (current, target, lambda, dt) =>
  current + angleDelta(current, target) * (1 - Math.exp(-lambda * dt));

/** Smooth 0..1 ramp that loops: 0 before `inStart`, 1 on the plateau, 0 after `outEnd`. */
export function pulse(time, cycle, inStart, inEnd, outStart, outEnd) {
  const t = mod(time, cycle);
  const rise = smoothstep(inStart, inEnd, t);
  const fall = 1 - smoothstep(outStart, outEnd, t);
  return Math.min(rise, fall);
}

/** Deterministic scalar hash in [0, 1). */
export function hash(value, seed = 0) {
  let x = (Math.imul((value | 0) ^ 0x9e3779b9, 0x85ebca6b) + Math.imul(seed | 0, 0xc2b2ae35)) | 0;
  x ^= x >>> 15;
  x = Math.imul(x, 0x2c1b3c6d);
  x ^= x >>> 12;
  x = Math.imul(x, 0x297a2d39);
  x ^= x >>> 15;
  return (x >>> 0) / 4294967296;
}

export function hash2(x, z, seed = 0) {
  return hash((Math.imul(x | 0, 73856093) ^ Math.imul(z | 0, 19349663)) | 0, seed);
}

export function hash3(x, y, z, seed = 0) {
  return hash(
    (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 83492791) ^ Math.imul(z | 0, 19349663)) | 0,
    seed,
  );
}

/** Small seeded PRNG (mulberry32). */
export class RNG {
  constructor(seed = 1) {
    this.state = (typeof seed === 'string' ? RNG.hashString(seed) : seed) >>> 0 || 0x1234abcd;
    this._next = this.next.bind(this);
  }

  static hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  next() {
    this.state = (this.state + 0x6d2b79f5) | 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  range(min, max) {
    return min + (max - min) * this.next();
  }

  /** Inclusive integer range. */
  int(min, max) {
    return Math.floor(this.range(min, max + 1));
  }

  pick(array) {
    return array[Math.floor(this.next() * array.length) % array.length];
  }

  chance(probability) {
    return this.next() < probability;
  }

  sign() {
    return this.next() < 0.5 ? -1 : 1;
  }

  fork(salt = 0) {
    return new RNG((this.state ^ Math.imul((salt | 0) + 1, 0x9e3779b1)) >>> 0);
  }
}

/** Formats minutes-after-midnight as a 24h clock, e.g. 1122 -> "18:42". */
export function formatClock(totalMinutes) {
  const day = 24 * 60;
  const m = Math.floor(mod(totalMinutes, day));
  const hh = String(Math.floor(m / 60)).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function formatSignedSpeed(speed, factor = 3.6) {
  return Math.round(Math.abs(speed) * factor);
}

/** Distance between two angles in degrees, normalized to [-180, 180). */
export function degreeDelta(a, b) {
  return ((b - a + 540) % 360) - 180;
}
