// Aurelia rail — pure traffic simulation (no THREE rendering, no DOM).
// Fixed-substep arc-length model with station stops, leader following and
// mutually exclusive diamond junctions. Imported by trains.js and by the
// Node stress test.

import * as LAYOUT from '../../layout.js';
import { loopDelta } from '../../shared/utils.js';
import {
  TRAFFIC, TRAIN_SPEC, TRAIN_DEFS, INITIAL_POSITIONS, ROUTE_STYLE,
} from './config.js';
import { mod, signedOffset, routeLength, routeFrame, offsetPoint } from './routeMath.js';

const HALF = TRAIN_SPEC.halfLength;
const TWO_HALF = HALF * 2;
const ROUTE_IDS = ['orbital', 'meridian'];

export class TrafficController {
  constructor() {
    this.simTime = 0;
    this.substeps = 0;
    this.routes = {};
    this.trains = [];
    this.junctions = [];
    this.signals = [];
    this.stations = [];
    this._buildRoutes();
    this._buildJunctions();
    this._buildTrains();
    this._buildStations();
    this._buildSignals();
    this.stats = {
      minGap: Infinity,
      minBodyGap: Infinity,
      junctionWaits: 0,
      maxHoldSeconds: 0,
      holdEpisodes: 0,
      junctionAcquisitions: 0,
      totalLaps: 0,
      totalStationVisits: 0,
      overlapViolations: 0,
      junctionConflicts: 0,
      stationVisits: {},
      lapsByTrain: {},
      furthestGap: 0,
    };
    for (const def of TRAIN_DEFS) {
      this.stats.stationVisits[def.id] = 0;
      this.stats.lapsByTrain[def.id] = 0;
    }
    for (const t of this.trains) {
      t.planStop = 0;
      t.holdStart = null;
      t.wasHolding = false;
    }
    this._updateLeaders();
    this._computePlanStops();
    this._updateSignals();
    this.syncViews();
    // Record the initial gap so stats are meaningful before the first step.
    this._trackStats(0, true);
  }

  // ------------------------------------------------------------------ setup
  _buildRoutes() {
    for (const routeId of ROUTE_IDS) {
      const L = routeLength(routeId);
      const def = LAYOUT.ROUTE_DEFS[routeId];
      const stations = LAYOUT.stationsForRoute(routeId).map((st) => ({
        ...st,
        routeId,
        s: st.u * L,
      }));
      const route = {
        id: routeId,
        name: def.name,
        short: def.short,
        length: L,
        params: TRAFFIC.routes[routeId],
        style: ROUTE_STYLE[routeId],
        stations,
        trains: [],
        junctionList: [],
      };
      this.routes[routeId] = route;
    }
  }

  _buildJunctions() {
    for (const c of LAYOUT.CROSSINGS) {
      const pad = c.zonePad;
      const Z = pad + HALF;
      const junction = {
        id: c.id,
        x: c.x,
        z: c.z,
        y: c.y,
        zonePad: pad,
        Z,
        routes: {},
        owner: null,
        ownerRouteId: null,
        ownerId: null,
        ownerSince: 0,
      };
      for (const routeId of ROUTE_IDS) {
        const route = this.routes[routeId];
        const L = route.length;
        const u = c[`${routeId}U`];
        const s = u * L;
        const signalArc = mod(s - pad - TRAFFIC.signalOffset, L);
        const jr = {
          junction,
          routeId,
          s,
          u,
          z0: mod(s - Z, L),
          z1: mod(s + Z, L),
          signalArc,
          signalU: mod(signalArc / L, 1),
        };
        junction.routes[routeId] = jr;
        route.junctionList.push(jr);
      }
      for (const routeId of ROUTE_IDS) {
        this.routes[routeId].junctionList.sort((a, b) => a.s - b.s);
      }
      this.junctions.push(junction);
    }
    this.junctions.sort((a, b) => a.id.localeCompare(b.id));
  }

  _buildStations() {
    this.stations = LAYOUT.STATIONS.map((st) => {
      const p = LAYOUT.stationPosition(st.id);
      return {
        id: st.id,
        name: st.name,
        routeId: st.routeId,
        u: st.u,
        x: p.x,
        z: p.z,
        accent: st.accent,
      };
    });
  }

  _buildSignals() {
    this.signals = [];
    for (const j of this.junctions) {
      for (const routeId of ROUTE_IDS) {
        const jr = j.routes[routeId];
        const f = routeFrame(routeId, jr.signalArc);
        const p = offsetPoint(f, TRAFFIC.signalLateral);
        const view = {
          id: `${j.id}-${routeId}`,
          junctionId: j.id,
          routeId,
          u: jr.signalU,
          x: p.x,
          y: TRAFFIC.signalY ?? 15.4,
          z: p.z,
          clear: true,
          ownerId: null,
        };
        this.signals.push({ id: view.id, junction: j, routeId, view });
      }
    }
  }

  _buildTrains() {
    for (const routeId of ROUTE_IDS) {
      const route = this.routes[routeId];
      const starts = INITIAL_POSITIONS[routeId];
      const defs = TRAIN_DEFS.filter((d) => d.routeId === routeId);
      defs.forEach((def, idx) => {
        const s0 = mod(starts[idx], route.length);
        // first station strictly ahead
        let bestIdx = 0;
        let bestDist = Infinity;
        route.stations.forEach((st, i) => {
          const d = loopDelta(s0, st.s, route.length);
          if (d > 1e-4 && d < bestDist) { bestDist = d; bestIdx = i; }
        });
        const train = {
          id: def.id,
          name: def.name,
          routeId,
          routeName: route.name,
          route,
          def,
          livery: def.livery,
          color: def.color,
          s: s0,
          speed: 0,
          state: 'cruising',
          boarding: false,
          dwellRemaining: 0,
          dwellSeq: idx,
          nextStationIndex: bestIdx,
          ownedJunction: null,
          leader: null,
          planStop: 0,
          laps: 0,
          stationVisits: 0,
          holdStart: null,
          wasHolding: false,
          holdTimeTotal: 0,
          view: null,
        };
        train.view = {
          id: train.id,
          name: train.name,
          routeId: train.routeId,
          routeName: train.routeName,
          color: train.color,
          s: train.s,
          u: 0,
          speed: 0,
          state: 'cruising',
          length: TRAIN_SPEC.carCount * TRAIN_SPEC.carLength + (TRAIN_SPEC.carCount - 1) * TRAIN_SPEC.carGap,
          carCount: TRAIN_SPEC.carCount,
          dwellRemaining: 0,
          nextStation: { id: '', name: '', u: 0, eta: 0 },
          distanceToNextStation: 0,
          junctionsOwned: [],
          position: { x: 0, y: TRAIN_SPEC.centerY, z: 0 },
          heading: 0,
        };
        route.trains.push(train);
        this.trains.push(train);
      });
    }
  }

  // --------------------------------------------------------------- queries
  getTrains() {
    this.syncViews();
    return this.trains.map((t) => t.view);
  }

  getSignals() {
    return this.signals.map((s) => s.view);
  }

  getStations() {
    return this.stations;
  }

  getStats() {
    const st = this.stats;
    let holding = 0;
    let boarding = 0;
    let speedSum = 0;
    for (const t of this.trains) {
      if (t.state === 'holding') holding++;
      if (t.state === 'boarding') boarding++;
      speedSum += t.speed;
    }
    let currentMaxHold = 0;
    for (const t of this.trains) {
      if (t.wasHolding && t.holdStart !== null) {
        currentMaxHold = Math.max(currentMaxHold, this.simTime - t.holdStart);
      }
    }
    return {
      trains: this.trains.length,
      stations: this.stations.length,
      junctions: this.junctions.length,
      minGap: Number.isFinite(st.minGap) ? st.minGap : 0,
      minBodyGap: Number.isFinite(st.minBodyGap) ? st.minBodyGap : 0,
      junctionWaits: st.junctionWaits,
      maxHoldSeconds: Math.max(st.maxHoldSeconds, currentMaxHold),
      junctionAcquisitions: st.junctionAcquisitions,
      totalLaps: st.totalLaps,
      totalStationVisits: st.totalStationVisits,
      trainsHolding: holding,
      trainsBoarding: boarding,
      averageSpeed: speedSum / Math.max(1, this.trains.length),
      simTime: this.simTime,
      substeps: this.substeps,
      overlapViolations: st.overlapViolations,
      junctionConflicts: st.junctionConflicts,
      stationVisits: { ...st.stationVisits },
      lapsByTrain: { ...st.lapsByTrain },
    };
  }

  // ----------------------------------------------------------- view syncing
  syncViews() {
    for (const t of this.trains) {
      const v = t.view;
      const route = t.route;
      const L = route.length;
      const f = routeFrame(t.routeId, t.s);
      const st = route.stations[t.nextStationIndex];
      const dist = t.boarding ? 0 : loopDelta(t.s, st.s, L);
      v.s = t.s;
      v.u = mod(t.s / L, 1);
      v.speed = t.speed;
      v.state = t.state;
      v.dwellRemaining = t.dwellRemaining;
      v.distanceToNextStation = dist;
      v.nextStation.id = st.id;
      v.nextStation.name = st.name;
      v.nextStation.u = st.u;
      v.nextStation.eta = t.boarding ? t.dwellRemaining : dist / Math.max(t.speed, 2.5);
      v.junctionsOwned.length = 0;
      if (t.ownedJunction) v.junctionsOwned.push(t.ownedJunction.id);
      v.position.x = f.x;
      v.position.y = TRAIN_SPEC.centerY;
      v.position.z = f.z;
      v.heading = Math.atan2(f.tx, f.tz);
    }
  }

  // ---------------------------------------------------------------- stepping
  step(dt) {
    if (!(dt > 0)) return;
    this.simTime += dt;
    this.substeps++;

    this._releaseJunctions();
    this._updateLeaders();
    this._computePlanStops();
    this._acquireJunctions();
    for (const t of this.trains) this._advanceTrain(t, dt);
    this._releaseJunctions();
    this._updateSignals();
    this._trackStats(dt, false);
  }

  _releaseJunctions() {
    for (const j of this.junctions) {
      const t = j.owner;
      if (!t) continue;
      const jr = j.routes[t.routeId];
      const signed = signedOffset(t.routeId, t.s, jr.s);
      if (signed > j.Z) {
        j.owner = null;
        j.ownerRouteId = null;
        j.ownerId = null;
        t.ownedJunction = null;
      }
    }
  }

  _updateLeaders() {
    for (const routeId of ROUTE_IDS) {
      const trains = this.routes[routeId].trains;
      const sorted = trains.slice().sort((a, b) => a.s - b.s);
      for (let i = 0; i < sorted.length; i++) {
        sorted[i].leader = sorted.length > 1 ? sorted[(i + 1) % sorted.length] : null;
      }
    }
  }

  _stopDistance(t, excludeJunction) {
    const L = t.route.length;
    if (t.boarding) return 0;
    let d = loopDelta(t.s, t.route.stations[t.nextStationIndex].s, L);
    for (const jr of t.route.junctionList) {
      const J = jr.junction;
      if (J === excludeJunction) continue;
      if (t.ownedJunction === J) continue;
      const dd = loopDelta(t.s, jr.z0, L);
      if (dd < d) d = dd;
    }
    return d;
  }

  _computePlanStops() {
    for (const t of this.trains) t.planStop = this._stopDistance(t, null);
    for (let pass = 0; pass < 3; pass++) {
      for (const t of this.trains) {
        const lead = t.leader;
        if (!lead || lead === t) continue;
        const gap = loopDelta(t.s, lead.s, t.route.length);
        const via = gap + lead.planStop - (TWO_HALF + TRAFFIC.followGap);
        if (via < t.planStop) t.planStop = Math.max(0, via);
      }
    }
  }

  _roomStopDistance(t, junction) {
    let d = this._stopDistance(t, junction);
    const L = t.route.length;
    let cur = t;
    for (let i = 0; i < 3; i++) {
      const lead = cur.leader;
      if (!lead || lead === t) break;
      const gap = loopDelta(t.s, lead.s, L);
      const via = gap + lead.planStop - (TWO_HALF + TRAFFIC.followGap);
      if (via < d) d = via;
      cur = lead;
    }
    return d;
  }

  _acquireJunctions() {
    for (const j of this.junctions) {
      if (j.owner) continue;
      const candidates = [];
      for (const routeId of ROUTE_IDS) {
        const route = this.routes[routeId];
        const jr = j.routes[routeId];
        const L = route.length;
        const Z = j.Z;
        // Closest train that is still before the entry boundary of this zone.
        let best = null;
        let bestSigned = -Infinity;
        for (const t of route.trains) {
          const signed = signedOffset(routeId, t.s, jr.s);
          if (signed < -Z - 1e-9 && signed > bestSigned) {
            bestSigned = signed;
            best = t;
          }
        }
        if (!best) continue;
        if (best.boarding || best.ownedJunction) continue;
        const dEntry = -bestSigned - Z;
        if (dEntry > TRAFFIC.requestAhead) continue;
        // Do not acquire while a station stop still lies before the hold line.
        const stS = route.stations[best.nextStationIndex].s;
        const dSt = loopDelta(best.s, stS, L);
        if (dSt < dEntry + 1e-6) continue;
        // Do not block the box: only enter when there is room to fully clear.
        const needed = dEntry + 2 * Z + TRAFFIC.roomMargin;
        const room = this._roomStopDistance(best, j);
        if (room < needed) continue;
        candidates.push({ t: best, dEntry });
      }
      if (candidates.length === 0) continue;
      candidates.sort((a, b) => {
        if (Math.abs(a.dEntry - b.dEntry) > 1e-9) return a.dEntry - b.dEntry;
        return a.t.id < b.t.id ? -1 : a.t.id > b.t.id ? 1 : 0;
      });
      const winner = candidates[0].t;
      j.owner = winner;
      j.ownerRouteId = winner.routeId;
      j.ownerId = winner.id;
      j.ownerSince = this.simTime;
      winner.ownedJunction = j;
      this.stats.junctionAcquisitions++;
    }
  }

  _advanceTrain(t, dt) {
    const route = t.route;
    const L = route.length;
    const p = route.params;

    if (t.boarding) {
      t.speed = 0;
      t.dwellRemaining -= dt;
      if (t.dwellRemaining <= 0) {
        t.dwellRemaining = 0;
        t.boarding = false;
        t.nextStationIndex = (t.nextStationIndex + 1) % route.stations.length;
        t.state = 'cruising';
      } else {
        t.state = 'boarding';
      }
      return;
    }

    const stS = route.stations[t.nextStationIndex].s;
    const distSt = loopDelta(t.s, stS, L);
    const vmax = p.vmax;
    const accel = p.accel;
    const brake = p.brake;

    let vLim = vmax;
    let binding = 'none';

    const vSt = Math.sqrt(2 * brake * Math.max(0, distSt - TRAFFIC.arriveEps)) * 0.97;
    if (vSt < vLim) { vLim = vSt; binding = 'station'; }

    if (t.leader && t.leader !== t) {
      const dAhead = loopDelta(t.s, t.leader.s, L);
      const dStop = dAhead - (TWO_HALF + TRAFFIC.followGap);
      let vLead;
      if (dStop <= 0) vLead = 0;
      else {
        const leadSpeed = t.leader.speed;
        vLead = Math.sqrt(Math.max(0, leadSpeed * leadSpeed + 2 * brake * Math.max(0, dStop - 0.05))) * 0.985;
      }
      if (vLead < vLim) { vLim = vLead; binding = 'leader'; }
    }

    let holdJ = null;
    let holdDist = Infinity;
    for (const jr of route.junctionList) {
      const J = jr.junction;
      if (t.ownedJunction === J) continue;
      const d = loopDelta(t.s, jr.z0, L);
      if (d < holdDist) { holdDist = d; holdJ = J; }
    }
    let vHold = Infinity;
    if (holdJ) {
      vHold = Math.sqrt(2 * brake * Math.max(0, holdDist - TRAFFIC.holdEps)) * 0.97;
      if (vHold < vLim) { vLim = vHold; binding = 'junction'; }
    }
    if (vLim < 0) vLim = 0;

    const speedBefore = t.speed;
    if (vLim > t.speed) t.speed = Math.min(t.speed + accel * dt, vLim);
    else t.speed = Math.max(t.speed - brake * dt, vLim);
    if (t.speed < 1e-5 && vLim <= 1e-5) t.speed = 0;

    const advance = t.speed * dt;

    // Arrival at the station stop (center exactly on the platform center).
    if (
      (distSt <= advance + 0.002 && t.speed <= 1.5) ||
      (t.speed <= 0.35 && distSt <= 0.12)
    ) {
      // Reaching a station that lies across the loop origin (e.g. u = 0) is a lap.
      if (t.s > stS + 1e-6 && t.s - stS > L / 2) this._countLap(t);
      t.s = stS;
      t.speed = 0;
      t.boarding = true;
      t.state = 'boarding';
      t.dwellRemaining = TRAFFIC.dwell[t.dwellSeq % TRAFFIC.dwell.length];
      t.dwellSeq++;
      t.stationVisits++;
      this.stats.totalStationVisits++;
      this.stats.stationVisits[t.id] = (this.stats.stationVisits[t.id] || 0) + 1;
      return;
    }

    const sRaw = t.s + advance;
    if (sRaw >= L) this._countLap(t);
    t.s = mod(sRaw, L);

    if (binding === 'junction' && holdDist <= 0.65 && t.speed <= 0.45) {
      t.state = 'holding';
    } else if (t.speed < speedBefore - 1e-5) {
      t.state = 'braking';
    } else if (t.speed <= 0.05 && binding === 'leader') {
      t.state = 'braking';
    } else {
      t.state = 'cruising';
    }
  }

  _countLap(t) {
    t.laps++;
    this.stats.totalLaps++;
    this.stats.lapsByTrain[t.id] = t.laps;
  }

  _updateSignals() {
    for (const s of this.signals) {
      const j = s.junction;
      const clear = !j.owner || j.ownerRouteId === s.routeId;
      s.view.clear = clear;
      s.view.ownerId = j.ownerId;
    }
  }

  _trackStats(dt, initial) {
    const st = this.stats;

    // Same-route bumper gaps (traffic envelope) and body gaps.
    for (const routeId of ROUTE_IDS) {
      const route = this.routes[routeId];
      const L = route.length;
      const sorted = route.trains.slice().sort((a, b) => a.s - b.s);
      const n = sorted.length;
      if (n < 2) continue;
      for (let i = 0; i < n; i++) {
        const a = sorted[i];
        const b = sorted[(i + 1) % n];
        const d = loopDelta(a.s, b.s, L);
        const gap = d - TWO_HALF;
        if (gap < st.minGap) st.minGap = gap;
        const bodyGap = gap + 2 * (HALF - TRAIN_SPEC.bodyHalfLength);
        if (bodyGap < st.minBodyGap) st.minBodyGap = bodyGap;
        if (gap < TRAFFIC.minGap - 1e-6) st.overlapViolations++;
      }
    }

    // Junction occupancy: at most one train body may overlap a zone, and only
    // the owner may be inside it.
    for (const j of this.junctions) {
      let occupants = 0;
      let ownedOccupant = false;
      for (const t of this.trains) {
        const jr = j.routes[t.routeId];
        const signed = signedOffset(t.routeId, t.s, jr.s);
        const overlap = Math.abs(signed) < j.Z - 1e-6;
        if (overlap) {
          occupants++;
          if (j.owner === t) ownedOccupant = true;
        }
      }
      if (occupants > 1) st.junctionConflicts++;
      if (occupants === 1 && !ownedOccupant) st.junctionConflicts++;
    }

    if (initial) return;

    // Holding episodes and durations.
    for (const t of this.trains) {
      const holding = t.state === 'holding';
      if (holding && !t.wasHolding) {
        t.holdStart = this.simTime;
        st.junctionWaits++;
        st.holdEpisodes++;
      } else if (!holding && t.wasHolding) {
        if (t.holdStart !== null) {
          const dur = this.simTime - t.holdStart;
          t.holdTimeTotal += dur;
          if (dur > st.maxHoldSeconds) st.maxHoldSeconds = dur;
        }
        t.holdStart = null;
      }
      t.wasHolding = holding;
    }
  }
}

export default TrafficController;
