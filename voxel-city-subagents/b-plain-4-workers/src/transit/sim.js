// Pure block-signal transit simulation for one closed rail circuit, plus a
// multi-line owner. No DOM, no THREE objects, no per-frame allocation.
//
// Guarantees:
//  - At most two blocks (tail block + head block) are owned per train because
//    Ltrain < blockLength for every shipped line.
//  - A head can never cross into a block owned by another train; it is clamped
//    short of that block boundary.
//  - A second safety envelope clamps head movement so the open arc gap between
//    one train's head and the tail ahead never drops below HARD_SAFE_GAP.
//  - Station targets are strictly ahead; a head never overshoots the stop mark.
//  - Every update is split into substeps <= MAX_SUBSTEP, so a large dt spike
//    cannot tunnel through a stop, a block boundary, or another train.

import { mod } from '../core/utils.js';

export const SAFE_GAP = 2.5;
export const HARD_SAFE_GAP = 2.55;
export const MAX_SUBSTEP = 1 / 30;
export const ARRIVAL_EPS = 0.01;
const BLOCK_MARGIN = 0.08;
const STOP_AHEAD_EPS = 1e-4;

export class LineSimulation {
  constructor(line, path) {
    this.line = line;
    this.path = path;
    this.id = line.id;

    this.length = path.length;
    this.blockCount = line.blockCount;
    this.blockLength = this.length / this.blockCount;
    this.Ltrain =
      line.carCount * line.carLength + (line.carCount - 1) * line.carGap;
    this.cruiseSpeed = line.cruiseSpeed;
    this.accel = line.accel;
    this.brake = line.brake;
    this.dwell = line.dwell;

    this.stops = path.stops;
    this.trains = [];
    this.collisionCount = 0;
    this.minGap = Infinity;
    this.signalDirty = true;
    this._owners = new Int8Array(this.blockCount);

    for (let i = 0; i < line.trainCount; i++) {
      const baseFrac = line.startOffsets[i % line.startOffsets.length] ?? i / line.trainCount;
      const baseS = mod(baseFrac * this.length, this.length);
      let chosen = baseS;
      let found = false;
      for (let k = 0; k < this.blockCount; k++) {
        const cand = mod(baseS + k * this.blockLength, this.length);
        if (this._canPlace(cand)) {
          chosen = cand;
          found = true;
          break;
        }
      }
      if (!found) {
        chosen = mod(baseS + (i * this.length) / line.trainCount, this.length);
      }
      const train = {
        id: `${line.id}-${i + 1}`,
        index: i,
        s: chosen,
        v: this.cruiseSpeed,
        state: 'moving',
        targetStopIndex: this._nextStopIndex(chosen, null),
        currentStop: null,
        dwellRemaining: 0,
        lapCount: 0,
        blockIndex: 0,
      };
      train.blockIndex = this.blockOf(train.s);
      this.trains.push(train);
    }

    this.signals = Array.from({ length: this.blockCount }, (_, blockIndex) => ({
      blockIndex,
      state: 'green',
    }));

    this.minGap = this._measureMinGap();
    this._recordCollisions();
    this._updateSignals();
  }

  blockOf(s) {
    const sm = mod(s, this.length);
    const ratio = sm / this.blockLength;
    let idx = Math.ceil(ratio - 1e-9) - 1;
    if (idx < 0) idx += this.blockCount;
    return idx;
  }

  /** Blocks whose intervals are touched by [s - Ltrain, s]; at most 2. */
  _ownsBlock(train, block) {
    return (
      block === this.blockOf(train.s) || block === this.blockOf(train.s - this.Ltrain)
    );
  }

  _blockOwnedByOther(self, selfIndex, block) {
    for (let j = 0; j < this.trains.length; j++) {
      if (j === selfIndex) continue;
      if (this._ownsBlock(this.trains[j], block)) return true;
    }
    return false;
  }

  _canPlace(cand) {
    for (let j = 0; j < this.trains.length; j++) {
      const other = this.trains[j];
      if (this._ownsBlock(other, this.blockOf(cand))) return false;
      if (this._ownsBlock(other, this.blockOf(cand - this.Ltrain))) return false;
      const ahead = mod(cand - other.s, this.length);
      const behind = mod(other.s - cand, this.length);
      if (ahead < this.Ltrain + 1 || behind < this.Ltrain + 1) return false;
    }
    return true;
  }

  _nextStopIndex(s, currentIndex) {
    let bestIndex = -1;
    let bestDist = Infinity;
    for (let i = 0; i < this.stops.length; i++) {
      if (i === currentIndex) continue;
      const d = mod(this.stops[i].s - s, this.length);
      if (d > STOP_AHEAD_EPS && d < bestDist) {
        bestDist = d;
        bestIndex = i;
      }
    }
    if (bestIndex < 0) bestIndex = (currentIndex ?? 0) % this.stops.length;
    return bestIndex;
  }

  _dwellFor(train) {
    return this.dwell + (this.line.dwellOffsets?.[train.index] ?? 0);
  }

  update(dt) {
    if (!(dt > 0)) return;
    const total = Math.min(dt, 5);
    const steps = Math.max(1, Math.ceil(total / MAX_SUBSTEP - 1e-9));
    const h = total / steps;
    for (let i = 0; i < steps; i++) this._step(h);
    this._updateSignals();
  }

  _step(h) {
    for (let i = 0; i < this.trains.length; i++) {
      this._stepTrain(this.trains[i], i, h);
    }
    this._recordGapsAndCollisions();
  }

  _stepTrain(train, trainIndex, h) {
    const L = this.length;

    if (train.dwellRemaining > 0) {
      train.dwellRemaining -= h;
      if (train.dwellRemaining <= 0) {
        train.dwellRemaining = 0;
        train.currentStop = null;
        train.targetStopIndex =
          this._nextStopIndex(train.s, train.targetStopIndex);
        train.state = 'moving';
      } else {
        train.state = 'dwelling';
      }
      train.blockIndex = this.blockOf(train.s);
      return;
    }

    const stop = this.stops[train.targetStopIndex];
    const dStop = mod(stop.s - train.s, L);

    if (dStop <= ARRIVAL_EPS) {
      const oldS = train.s;
      train.s = mod(stop.s, L);
      if (train.s < oldS - L * 0.5) train.lapCount++;
      train.v = 0;
      train.state = 'dwelling';
      train.currentStop = stop.name;
      train.dwellRemaining = this._dwellFor(train);
      train.blockIndex = this.blockOf(train.s);
      return;
    }

    // --- Block boundary constraint (block ahead owned by another train) ---
    const headBlock = this.blockOf(train.s);
    const nextBlock = (headBlock + 1) % this.blockCount;
    const nextBlocked = this._blockOwnedByOther(train, trainIndex, nextBlock);
    let blockAllow = Infinity;
    let vBlock = Infinity;
    if (nextBlocked) {
      const boundary = (headBlock + 1) * this.blockLength;
      const dEnd = mod(boundary - train.s, L);
      blockAllow = Math.max(0, dEnd - BLOCK_MARGIN);
      vBlock = Math.sqrt(2 * this.brake * blockAllow);
    }

    // --- Car-following safety envelope ---
    let leadDist = Infinity;
    for (let j = 0; j < this.trains.length; j++) {
      if (j === trainIndex) continue;
      const d = mod(this.trains[j].s - train.s, L);
      if (d > 1e-6 && d < leadDist) leadDist = d;
    }
    let gapAllow = Infinity;
    let vGap = Infinity;
    if (Number.isFinite(leadDist)) {
      const tailGap = leadDist - this.Ltrain;
      gapAllow = Math.max(0, tailGap - HARD_SAFE_GAP);
      vGap = Math.sqrt(2 * this.brake * Math.max(0, tailGap - (SAFE_GAP + 0.3)));
    }

    // --- Station stop braking curve ---
    const vStation = Math.sqrt(2 * this.brake * Math.max(0, dStop - 0.004));

    let vTarget = this.cruiseSpeed;
    if (vStation < vTarget) vTarget = vStation;
    if (vBlock < vTarget) vTarget = vBlock;
    if (vGap < vTarget) vTarget = vGap;
    if (vTarget < 0) vTarget = 0;

    let v = train.v;
    if (v < vTarget - 1e-6) {
      v = Math.min(vTarget, v + this.accel * h);
    } else if (v > vTarget + 1e-6) {
      v = Math.max(vTarget, v - this.brake * h);
    }
    if (v < 0) v = 0;

    let allow = dStop;
    if (blockAllow < allow) allow = blockAllow;
    if (gapAllow < allow) allow = gapAllow;
    if (allow < 0) allow = 0;

    let move = v * h;
    if (move > allow) {
      move = allow;
      v = h > 0 ? move / h : 0;
    }

    const reachingStation = dStop <= allow + 1e-7 && move >= dStop - 1e-7;

    if (reachingStation) {
      const oldS = train.s;
      train.s = mod(stop.s, L);
      if (train.s < oldS - L * 0.5) train.lapCount++;
      train.v = 0;
      train.state = 'dwelling';
      train.currentStop = stop.name;
      train.dwellRemaining = this._dwellFor(train);
      train.blockIndex = this.blockOf(train.s);
      return;
    }

    const oldS = train.s;
    const newS = mod(oldS + move, L);
    if (move > 0 && newS < oldS - L * 0.5) train.lapCount++;
    train.s = newS;
    train.v = v;
    train.blockIndex = this.blockOf(train.s);

    if (v <= 0.02 && allow <= 0.05 && move <= 1e-4) {
      train.state = 'held';
    } else if (vTarget < this.cruiseSpeed - 0.05) {
      train.state = 'braking';
    } else {
      train.state = 'moving';
    }
  }

  _measureMinGap() {
    let min = Infinity;
    const n = this.trains.length;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const d = mod(this.trains[j].s - this.trains[i].s, this.length);
        if (d > 1e-9) {
          const gap = d - this.Ltrain;
          if (gap < min) min = gap;
        }
      }
    }
    return min;
  }

  _recordCollisions() {
    const n = this.trains.length;
    for (let i = 0; i < n; i++) {
      const tailB = this.blockOf(this.trains[i].s - this.Ltrain);
      const headB = this.blockOf(this.trains[i].s);
      for (let j = i + 1; j < n; j++) {
        if (
          this._ownsBlock(this.trains[j], headB) ||
          this._ownsBlock(this.trains[j], tailB)
        ) {
          this.collisionCount++;
        }
      }
    }
  }

  _recordGapsAndCollisions() {
    const n = this.trains.length;
    let minNow = Infinity;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const d = mod(this.trains[j].s - this.trains[i].s, this.length);
        if (d > 1e-9) {
          const gap = d - this.Ltrain;
          if (gap < minNow) minNow = gap;
          if (gap < -1e-6) this.collisionCount++;
        }
      }
    }
    if (minNow < this.minGap) this.minGap = minNow;
  }

  _updateSignals() {
    const owners = this._owners;
    owners.fill(-1);
    for (let i = 0; i < this.trains.length; i++) {
      const tr = this.trains[i];
      owners[this.blockOf(tr.s)] = i;
      const tailB = this.blockOf(tr.s - this.Ltrain);
      if (tailB !== this.blockOf(tr.s)) owners[tailB] = i;
    }
    for (let k = 0; k < this.blockCount; k++) {
      let state;
      if (owners[k] >= 0) state = 'red';
      else if (owners[(k + 1) % this.blockCount] >= 0) state = 'amber';
      else state = 'green';
      if (this.signals[k].state !== state) {
        this.signals[k].state = state;
        this.signalDirty = true;
      }
    }
  }

  getLineState() {
    const L = this.length;
    const trains = this.trains.map((tr) => ({
      id: tr.id,
      speed: tr.v,
      state: tr.state,
      nextStop: this.stops[tr.targetStopIndex].name,
      currentStop: tr.currentStop,
      dwellRemaining: tr.dwellRemaining,
      progress: mod(tr.s, L) / L,
      blockIndex: this.blockOf(tr.s),
      leadS: mod(tr.s, L),
    }));
    return {
      id: this.line.id,
      name: this.line.name,
      color: this.line.color,
      trains,
      signals: this.signals.map((sig) => ({
        blockIndex: sig.blockIndex,
        state: sig.state,
      })),
      collisionCount: this.collisionCount,
      minGap: this.minGap,
    };
  }
}

export class TransitSimulation {
  constructor(lineSims) {
    this.lineSims = lineSims;
    this.byId = new Map(lineSims.map((sim) => [sim.id, sim]));
  }

  update(dt) {
    if (!(dt > 0)) return;
    for (let i = 0; i < this.lineSims.length; i++) this.lineSims[i].update(dt);
  }

  resetSignalDirty() {
    for (let i = 0; i < this.lineSims.length; i++) this.lineSims[i].signalDirty = false;
  }

  getState() {
    let collisionCount = 0;
    let totalLaps = 0;
    const lines = this.lineSims.map((sim) => {
      collisionCount += sim.collisionCount;
      for (let i = 0; i < sim.trains.length; i++) totalLaps += sim.trains[i].lapCount;
      return sim.getLineState();
    });
    return { lines, collisionCount, totalLaps };
  }
}
