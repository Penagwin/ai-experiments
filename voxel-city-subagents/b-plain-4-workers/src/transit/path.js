// Arc-length parameterised lookup for a closed rail circuit.
// Precomputes dense samples + tangents once; sampleFrame() is allocation-free.

import * as THREE from 'three';
import { mod } from '../core/utils.js';

export const DEFAULT_TRACK_SAMPLES = 2048;

const WORLD_UP = new THREE.Vector3(0, 1, 0);
const _right = new THREE.Vector3();
const _up = new THREE.Vector3();
const _tan = new THREE.Vector3();
const _basis = new THREE.Matrix4();

export class TrackPath {
  constructor(line, sampleCount = DEFAULT_TRACK_SAMPLES) {
    this.line = line;
    this.sampleCount = sampleCount;

    const points = line.points.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
    const curve = new THREE.CatmullRomCurve3(points, true, 'centripetal');
    curve.arcLengthDivisions = Math.max(2048, sampleCount * 2);
    this.curve = curve;
    this.length = curve.getLength();
    this.ds = this.length / sampleCount;

    const spaced = curve.getSpacedPoints(sampleCount);
    this.positions = new Float32Array(sampleCount * 3);
    for (let i = 0; i < sampleCount; i++) {
      const p = spaced[i];
      this.positions[i * 3] = p.x;
      this.positions[i * 3 + 1] = p.y;
      this.positions[i * 3 + 2] = p.z;
    }

    // Central-difference tangents keep the frame smooth across sample joins.
    this.tangents = new Float32Array(sampleCount * 3);
    for (let i = 0; i < sampleCount; i++) {
      const prev = ((i - 1 + sampleCount) % sampleCount) * 3;
      const next = ((i + 1) % sampleCount) * 3;
      let tx = this.positions[next] - this.positions[prev];
      let ty = this.positions[next + 1] - this.positions[prev + 1];
      let tz = this.positions[next + 2] - this.positions[prev + 2];
      const inv = 1 / (Math.hypot(tx, ty, tz) || 1);
      tx *= inv;
      ty *= inv;
      tz *= inv;
      this.tangents[i * 3] = tx;
      this.tangents[i * 3 + 1] = ty;
      this.tangents[i * 3 + 2] = tz;
    }

    // Station arc positions (nearest sample to the exact stop position).
    const stops = line.stops.map((stop) => {
      let best = 0;
      let bestDist = Infinity;
      for (let i = 0; i < sampleCount; i++) {
        const dx = this.positions[i * 3] - stop.position[0];
        const dy = this.positions[i * 3 + 1] - stop.position[1];
        const dz = this.positions[i * 3 + 2] - stop.position[2];
        const d = dx * dx + dy * dy + dz * dz;
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      }
      return {
        id: stop.id,
        name: stop.name,
        s: best * this.ds,
        sampleIndex: best,
        pointIndex: stop.pointIndex,
        position: stop.position,
      };
    });
    stops.sort((a, b) => a.s - b.s);
    this.stops = stops;
  }

  /** Interpolate position and unit tangent at arc distance s (wrapped). */
  sampleInto(s, outPos, outTan) {
    const L = this.length;
    const u = mod(s, L) / this.ds;
    let i0 = Math.floor(u);
    const f = u - i0;
    i0 %= this.sampleCount;
    const i1 = (i0 + 1) % this.sampleCount;
    const i0x = i0 * 3;
    const i1x = i1 * 3;

    const p0 = this.positions;
    outPos.set(
      p0[i0x] + (p0[i1x] - p0[i0x]) * f,
      p0[i0x + 1] + (p0[i1x + 1] - p0[i0x + 1]) * f,
      p0[i0x + 2] + (p0[i1x + 2] - p0[i0x + 2]) * f,
    );

    const t = this.tangents;
    outTan.set(
      t[i0x] + (t[i1x] - t[i0x]) * f,
      t[i0x + 1] + (t[i1x + 1] - t[i0x + 1]) * f,
      t[i0x + 2] + (t[i1x + 2] - t[i0x + 2]) * f,
    );
    const inv = 1 / (outTan.length() || 1);
    outTan.multiplyScalar(inv);
  }

  /** Position + roll-free orientation (local +Z forward, +Y up) at arc distance s. */
  sampleFrame(s, outPos, outQuat) {
    this.sampleInto(s, outPos, _tan);
    _right.crossVectors(WORLD_UP, _tan);
    if (_right.lengthSq() < 1e-8) _right.set(1, 0, 0);
    _right.normalize();
    _up.crossVectors(_tan, _right).normalize();
    _basis.makeBasis(_right, _up, _tan);
    outQuat.setFromRotationMatrix(_basis);
  }
}

