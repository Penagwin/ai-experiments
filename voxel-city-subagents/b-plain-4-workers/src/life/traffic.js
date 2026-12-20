// Pure circular-lane traffic simulation for ground cars and sky taxis.
// No THREE imports and no per-frame allocations: the renderer reads s/v directly.
//
// Motion is parameterised by arc distance s increasing in the lane's travel direction.
// A vehicle at s sits at angle theta = phase + dir * s / radius and heading dir * tangent.

import { TAU, mod, RNG } from '../core/utils.js';

const MAX_STEP = 0.05;
const MAX_SUBSTEPS = 16;
const MAX_DT = 0.5;
const SAFE_MARGIN = 0.08;

export class LaneTraffic {
  constructor(lanes, options = {}) {
    this.seed = options.seed ?? 1;
    this.initialJitter = options.initialJitter ?? 0.24;
    this.lanes = [];
    this.count = 0;
    this.collisions = 0;
    this.minGap = Infinity;
    this.minGapEver = Infinity;

    const rng = new RNG(this.seed);
    for (let li = 0; li < lanes.length; li++) {
      const cfg = lanes[li];
      const radius = cfg.radius;
      const circumference = TAU * radius;
      const count = cfg.vehicles.length;
      const spacing = circumference / count;
      const vehicles = [];
      for (let i = 0; i < count; i++) {
        const spec = cfg.vehicles[i];
        const jitter = (rng.next() * 2 - 1) * this.initialJitter * spacing;
        const desiredSpeed = cfg.speedMin + rng.next() * (cfg.speedMax - cfg.speedMin);
        vehicles.push({
          index: i,
          owner: i,
          length: spec.length,
          s: mod(i * spacing + jitter, circumference),
          v: desiredSpeed,
          desiredSpeed,
          accel: cfg.accel,
          brake: cfg.brake,
          laps: 0,
          _adv: 0,
          _s: 0,
        });
      }
      this.lanes.push({
        id: cfg.id,
        radius,
        dir: cfg.dir,
        phase: cfg.phase ?? 0,
        y: cfg.y ?? 0,
        circumference,
        minGapLimit: cfg.minGap ?? 2,
        tau: cfg.tau ?? 0.55,
        minGap: Infinity,
        vehicles,
      });
      this.count += count;
    }
    this._measure();
  }

  /** Advance the whole simulation. dt = 0 is a no-op (paused frames stay frozen). */
  update(dt) {
    if (!(dt > 0) || !Number.isFinite(dt)) return;
    const total = Math.min(dt, MAX_DT);
    const steps = Math.max(1, Math.min(MAX_SUBSTEPS, Math.ceil(total / MAX_STEP)));
    const h = total / steps;
    for (let k = 0; k < steps; k++) {
      for (let li = 0; li < this.lanes.length; li++) this._stepLane(this.lanes[li], h);
    }
    this._measure();
  }

  _stepLane(lane, h) {
    const vs = lane.vehicles;
    const n = vs.length;
    if (n === 0) return;
    const C = lane.circumference;
    const limit = lane.minGapLimit;
    const tau = lane.tau;

    // 1) Gipps-style safe speed from the current gap, then integrate speeds.
    for (let i = 0; i < n; i++) {
      const vi = vs[i];
      let target = vi.desiredSpeed;
      if (n > 1) {
        let leader = -1;
        let bestD = Infinity;
        for (let j = 0; j < n; j++) {
          if (j === i) continue;
          let d = vs[j].s - vi.s;
          if (d <= 0) d += C;
          if (d < bestD) {
            bestD = d;
            leader = j;
          }
        }
        const vj = vs[leader];
        const gap = bestD - (vi.length + vj.length) * 0.5;
        if (gap <= limit) {
          target = 0;
        } else {
          const b = vi.brake;
          const bt = b * tau;
          const avail = Math.max(0, gap - limit - SAFE_MARGIN);
          const safe = Math.max(0, -bt + Math.sqrt(bt * bt + vj.v * vj.v + 2 * b * avail));
          if (safe < target) target = safe;
        }
      }
      if (vi.v < target) {
        vi.v = Math.min(target, vi.v + vi.accel * h);
      } else {
        vi.v = Math.max(target, vi.v - vi.brake * h);
      }
      if (!(vi.v > 0)) vi.v = 0;
      vi._adv = vi.v * h;
      let ns = vi.s + vi._adv;
      if (ns >= C) ns -= C;
      vi._s = ns;
    }

    // 2) Hard safety envelope: never let a bumper gap fall below the lane minimum.
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < n; i++) {
        if (n <= 1) break;
        const vi = vs[i];
        let leader = -1;
        let bestD = Infinity;
        for (let j = 0; j < n; j++) {
          if (j === i) continue;
          let d = vs[j]._s - vi._s;
          if (d <= 0) d += C;
          if (d < bestD) {
            bestD = d;
            leader = j;
          }
        }
        if (leader < 0) continue;
        const vj = vs[leader];
        const required = (vi.length + vj.length) * 0.5 + limit;
        if (bestD < required) {
          const candidate = mod(vj._s - required, C);
          let allowed = candidate - vi.s;
          if (allowed < 0) allowed += C;
          if (allowed < vi._adv) {
            vi._adv = Math.max(0, allowed);
            vi._s = mod(vi.s + vi._adv, C);
            const cappedV = vi._adv / h;
            if (cappedV < vi.v) vi.v = cappedV;
          }
        }
      }
    }

    // 3) Commit positions, count wraps.
    for (let i = 0; i < n; i++) {
      const vi = vs[i];
      let ns = vi.s + vi._adv;
      let wraps = 0;
      while (ns >= C) {
        ns -= C;
        wraps++;
      }
      vi.s = ns;
      vi.laps += wraps;
    }
  }

  _measure() {
    let globalMin = Infinity;
    let newCollisions = 0;
    for (let li = 0; li < this.lanes.length; li++) {
      const lane = this.lanes[li];
      const vs = lane.vehicles;
      const n = vs.length;
      const C = lane.circumference;
      let laneMin = Infinity;
      for (let i = 0; i < n; i++) {
        let leader = -1;
        let bestD = Infinity;
        for (let j = 0; j < n; j++) {
          if (j === i) continue;
          let d = vs[j].s - vs[i].s;
          if (d <= 0) d += C;
          if (d < bestD) {
            bestD = d;
            leader = j;
          }
        }
        if (leader < 0) continue;
        const gap = bestD - (vs[i].length + vs[leader].length) * 0.5;
        if (gap < laneMin) laneMin = gap;
        if (gap < -1e-6) newCollisions++;
      }
      lane.minGap = laneMin;
      if (laneMin < globalMin) globalMin = laneMin;
    }
    this.minGap = globalMin;
    if (globalMin < this.minGapEver) this.minGapEver = globalMin;
    this.collisions += newCollisions;
  }
}

/** Minimum completed laps across all lanes, useful for progress assertions. */
export function minimumLaps(traffic) {
  let min = Infinity;
  for (const lane of traffic.lanes) {
    for (const vehicle of lane.vehicles) {
      if (vehicle.laps < min) min = vehicle.laps;
    }
  }
  return min === Infinity ? 0 : min;
}

/** Position/yaw helper shared by checks and renderers. */
export function sampleLanePose(lane, s, out = {}) {
  const theta = lane.phase + lane.dir * (s / lane.radius);
  const cs = Math.cos(theta);
  const sn = Math.sin(theta);
  out.theta = theta;
  out.x = lane.radius * cs;
  out.z = lane.radius * sn;
  out.yaw = Math.atan2(lane.dir * -sn, lane.dir * cs);
  return out;
}
