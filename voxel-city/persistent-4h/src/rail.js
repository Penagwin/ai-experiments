// Elevated railway loops: curve sampling, track structure, piers and lamps.
import * as THREE from 'three';
import { CatmullRomCurve3 } from 'three';
import { PAL } from './palette.js';
import { surfaceAt, isInsideIsland } from './terrain.js';
import { TAU, mod, clamp, mulberry32 } from './noise.js';

export const RAIL_TOP = 0.40;
export const PLATFORM_OFFSET = 0.96;

function polar(r, deg, y) {
  const a = (deg * Math.PI) / 180;
  return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
}

// 12 around-the-city control points for the inner loop (counter-clockwise).
const INNER_DEF = [
  [16.2, 0, 17.2], [17.6, 30, 17.6], [17.2, 60, 18.2], [15.8, 90, 19.2],
  [17.0, 120, 20.8], [18.4, 150, 22.4], [17.6, 180, 23.4], [16.0, 210, 23.0],
  [16.8, 240, 21.8], [18.2, 270, 20.4], [17.8, 300, 19.0], [16.2, 330, 17.8],
];
const OUTER_DEF = [
  [47.4, 0, 12.2], [46.4, 26, 12.0], [46.9, 51, 12.6], [48.0, 77, 13.4],
  [48.8, 103, 14.2], [48.4, 129, 14.8], [47.3, 154, 15.4], [46.3, 180, 15.6],
  [47.1, 206, 15.0], [48.3, 231, 14.2], [48.7, 257, 13.4], [47.9, 283, 12.8],
  [46.9, 309, 12.4], [46.7, 334, 12.0],
];

const UP = new THREE.Vector3(0, 1, 0);
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3();

export class RailLoop {
  constructor(name, defs, opts = {}) {
    this.name = name;
    const pts = defs.map(([r, deg, y]) => polar(r, deg, y));
    this.curve = new CatmullRomCurve3(pts, true, 'centripetal', 0.5);
    this.curve.arcLengthDivisions = 1600;
    this.length = this.curve.getLength();
    this.speed = opts.speed ?? 9.0;
    this.dwell = opts.dwell ?? 2.2;
    this.trainCount = opts.trainCount ?? 2;
    this.livery = opts.livery ?? 'red';
    this.stationTheta = opts.stationTheta ?? 0.6;
    this.stationName = opts.stationName ?? 'Central';
    this.stationS = 0;
    this.tableN = Math.round(this.length * 3);
    this.pts = new Array(this.tableN);
    this.tans = new Array(this.tableN);
    for (let i = 0; i < this.tableN; i++) {
      const u = i / this.tableN;
      this.pts[i] = this.curve.getPointAt(u);
      this.tans[i] = this.curve.getTangentAt(u).normalize();
    }
    // locate station, nudging toward a locally level stretch of track
    const target = new THREE.Vector3(Math.cos(this.stationTheta), 0, Math.sin(this.stationTheta));
    let best = 0, bestDot = -Infinity;
    for (let i = 0; i < this.tableN; i++) {
      _a.copy(this.pts[i]); _a.y = 0; _a.normalize();
      const dot = _a.dot(target);
      if (dot > bestDot) { bestDot = dot; best = i; }
    }
    const span = Math.round(this.tableN * 0.09);
    let bestScore = Infinity, bestI = best;
    for (let d = -span; d <= span; d++) {
      const i = mod(best + d, this.tableN);
      const slope = Math.abs(this.tans[i].y);
      const score = slope + Math.abs(d) / this.tableN * 0.035;
      if (score < bestScore) { bestScore = score; bestI = i; }
    }
    this.stationS = (bestI / this.tableN) * this.length;
    this.stationPos = this.pointAt(this.stationS, new THREE.Vector3());
    this.stationFrame = this.sample(this.stationS, makeFrame());
    this.stationFrame = { pos: this.stationFrame.pos.clone(), tan: this.stationFrame.tan.clone(), side: this.stationFrame.side.clone(), up: this.stationFrame.up.clone() };
    // coarse XZ samples for placement queries
    this.coarse = [];
    for (let i = 0; i < 360; i++) {
      const p = this.pts[Math.floor((i / 360) * this.tableN)];
      this.coarse.push(p.x, p.z);
    }
  }

  /** Distance from an XZ point to the loop centerline. */
  distanceXZ(x, z) {
    let m = Infinity;
    const c = this.coarse;
    for (let i = 0; i < c.length; i += 2) {
      const dx = c[i] - x, dz = c[i + 1] - z;
      const d = dx * dx + dz * dz;
      if (d < m) m = d;
    }
    return Math.sqrt(m);
  }

  pointAt(s, out = new THREE.Vector3()) {
    const f = mod(s / this.length, 1) * this.tableN;
    const i0 = Math.floor(f) % this.tableN;
    const i1 = (i0 + 1) % this.tableN;
    const t = f - Math.floor(f);
    return out.copy(this.pts[i0]).lerp(this.pts[i1], t);
  }

  tangentAt(s, out = new THREE.Vector3()) {
    const f = mod(s / this.length, 1) * this.tableN;
    const i0 = Math.floor(f) % this.tableN;
    const i1 = (i0 + 1) % this.tableN;
    const t = f - Math.floor(f);
    return out.copy(this.tans[i0]).lerp(this.tans[i1], t).normalize();
  }

  /** Fill out = { pos, tan, side, up } with an orthonormal frame at arc length s. */
  sample(s, out) {
    this.pointAt(s, out.pos);
    this.tangentAt(s, out.tan);
    out.side.crossVectors(UP, out.tan).normalize();
    out.up.crossVectors(out.tan, out.side).normalize();
    return out;
  }

  frameMatrix(s, mat, lateral = 0, vertical = 0, along = 0) {
    const f = sampleLoop(this, s, _frame);
    mat.makeBasis(f.side, f.up, f.tan);
    _a.copy(f.pos).addScaledVector(f.side, lateral).addScaledVector(f.up, vertical).addScaledVector(f.tan, along);
    mat.setPosition(_a);
    return mat;
  }

  /** Curvature estimate (signed) for banking trains. */
  curvatureAt(s) {
    const t0 = this.tangentAt(s - 1.2, _b).clone();
    const t1 = this.tangentAt(s + 1.2, _c).clone();
    const cross = t0.x * t1.z - t0.z * t1.x;
    return cross;
  }
}

const _frame = { pos: new THREE.Vector3(), tan: new THREE.Vector3(), side: new THREE.Vector3(), up: new THREE.Vector3() };
export function makeFrame() {
  return { pos: new THREE.Vector3(), tan: new THREE.Vector3(), side: new THREE.Vector3(), up: new THREE.Vector3() };
}
export function sampleLoop(loop, s, out) { return loop.sample(s, out); }

export function createRailLoops() {
  const inner = new RailLoop('inner', INNER_DEF, { speed: 8.6, dwell: 2.6, trainCount: 2, livery: 'red', stationTheta: 0.15, stationName: 'Aurelia Central' });
  const outer = new RailLoop('outer', OUTER_DEF, { speed: 10.2, dwell: 1.9, trainCount: 2, livery: 'teal', stationTheta: -0.5, stationName: 'Cloudline Halt' });
  return [inner, outer];
}

/** Build all static railway geometry into the shared builders. */
export function buildTrack(loops, builders) {
  const { matte, metal, glass, emissive } = builders;
  const frameMat = new THREE.Matrix4();
  const rand = mulberry32(4242);

  for (const loop of loops) {
    const L = loop.length;
    // --- deck, track bed, rails — one short segment per ~1.05 units for clean curves ---
    const N = Math.ceil(L / 1.05);
    for (let i = 0; i < N; i++) {
      const s0 = (i / N) * L, s1 = ((i + 1) / N) * L;
      const p0 = loop.pointAt(s0, _a), p1 = loop.pointAt(s1, _b);
      const mid = new THREE.Vector3().addVectors(p0, p1).multiplyScalar(0.5);
      const dir = new THREE.Vector3().subVectors(p1, p0);
      const len = dir.length() + 0.05;
      dir.normalize();
      const side = new THREE.Vector3().crossVectors(UP, dir).normalize();
      const upAdj = new THREE.Vector3().crossVectors(dir, side).normalize();
      frameMat.makeBasis(side, upAdj, dir).setPosition(mid);
      matte.pushMatrix(frameMat);
      // main box girder
      matte.box(0, -0.22, 0, 2.9, 0.4, len, PAL.railDeck, { skipBottom: false });
      matte.box(0, -0.5, 0, 1.45, 0.36, len, PAL.ink, { skipBottom: false });
      // ballast / track bed
      matte.box(0, 0.07, 0, 2.15, 0.12, len, PAL.railTie, { skipTop: false, skipBottom: false });
      // fascia strips
      metal.box(1.47, -0.08, 0, 0.1, 0.2, len, PAL.railBrass);
      metal.box(-1.47, -0.08, 0, 0.1, 0.2, len, PAL.railBrass);
      // rails
      metal.box(0.52, 0.28, 0, 0.15, 0.22, len, 0xcaa772, { skipBottom: false });
      metal.box(-0.52, 0.28, 0, 0.15, 0.22, len, 0xcaa772, { skipBottom: false });
      matte.pop();
    }

    // --- sleepers ---
    const tieGap = loop.name === 'outer' ? 1.35 : 1.15;
    const tieN = Math.floor(L / tieGap);
    for (let i = 0; i < tieN; i++) {
      loop.frameMatrix((i / tieN) * L, frameMat, 0, 0.17, 0);
      matte.pushMatrix(frameMat);
      matte.box(0, 0, 0, 2.1, 0.11, 0.34, i % 3 === 0 ? 0x4a4450 : PAL.railTie);
      matte.pop();
    }

    // --- piers ---
    const pierGap = loop.name === 'outer' ? 6.4 : 6.0;
    const pierN = Math.floor(L / pierGap);
    const F = makeFrame();
    for (let i = 0; i < pierN; i++) {
      const s = (i / pierN) * L;
      const f = loop.sample(s, F);
      const gx = f.pos.x, gz = f.pos.z;
      const gy = surfaceAt(gx, gz);
      const groundY = gy === null ? 0 : gy;
      const deckUnder = f.pos.y - 0.6;
      const height = deckUnder - groundY;
      if (height < 1.4) continue;
      // horizontal tangent for the pier's yaw
      const htan = _c.set(f.tan.x, 0, f.tan.z).normalize();
      const hside = _d.crossVectors(UP, htan).normalize();
      const basis = new THREE.Matrix4().makeBasis(hside, UP, htan).setPosition(gx, 0, gz);
      matte.pushMatrix(basis);
      const pierCol = i % 2 === 0 ? 0xe6d1ad : 0xd9bf98;
      const capCol = i % 3 === 0 ? 0xd9a45c : PAL.teal;
      const baseH = 0.75;
      const capH = 0.42;
      // base plinth
      matte.box(0, groundY + baseH / 2, 0, 2.15, baseH, 1.85, 0xbfa985, { skipBottom: false });
      matte.box(0, groundY + baseH + 0.12, 0, 1.65, 0.24, 1.45, PAL.sandDark, { skipBottom: false });
      // shaft
      const shaftBottom = groundY + baseH + 0.22;
      const shaftTop = deckUnder - capH - 0.42;
      if (shaftTop > shaftBottom) {
        matte.box(0, (shaftBottom + shaftTop) / 2, 0, 1.2, shaftTop - shaftBottom, 0.98, pierCol, { skipBottom: false });
        // slim mid band & groove accents
        const midY = (shaftBottom + shaftTop) * 0.5;
        if (shaftTop - shaftBottom > 5) {
          matte.box(0, midY, 0, 1.48, 0.34, 1.22, capCol, { skipBottom: false });
          matte.box(0, midY + 1.7, 0, 1.34, 0.18, 1.1, PAL.sandDark, { skipBottom: false });
          matte.box(0, midY - 1.7, 0, 1.34, 0.18, 1.1, PAL.sandDark, { skipBottom: false });
        }
        // stepped bracket capital
        matte.box(0, deckUnder - 1.1, 0, 1.75, 0.4, 1.35, PAL.sandDark, { skipBottom: false });
        matte.box(0, deckUnder - 0.78, 0, 2.35, 0.34, 1.55, capCol, { skipBottom: false });
        metal.box(0, deckUnder - 0.52, 0, 2.6, 0.2, 1.3, PAL.gold, { skipBottom: false });
      }
      // cross-beam directly under the deck
      matte.box(0, deckUnder - 0.14, 0, 3.35, 0.34, 0.82, PAL.railDeck, { skipBottom: false });
      matte.pop();
      // ground contact shadow blob? handled by real shadows
    }

    // --- little lamp posts along the outer fascia ---
    const lampGap = 13;
    const lampN = Math.floor(L / lampGap);
    for (let i = 0; i < lampN; i++) {
      const s = (i / lampN) * L + 2.0;
      const f = loop.sample(s, F);
      // choose the side facing away from the city center
      const radial = _a.set(f.pos.x, 0, f.pos.z).normalize();
      const sideSign = f.side.dot(radial) >= 0 ? 1 : -1;
      const bx = sideSign * 1.62;
      // Use a basis aligned to the frame at the deck top so the lamp leans with slopes only mildly
      loop.frameMatrix(s, frameMat, bx, 0.05, 0);
      metal.pushMatrix(frameMat);
      metal.box(0, 1.05, 0, 0.14, 2.1, 0.14, PAL.railSteel, { skipBottom: false });
      metal.box(sideSign * 0.22, 2.1, 0, 0.52, 0.12, 0.12, PAL.railSteel);
      metal.box(sideSign * 0.44, 2.0, 0, 0.16, 0.32, 0.16, PAL.gold);
      metal.pop();
      emissive.pushMatrix(frameMat);
      const wc = i % 5 === 0 ? [1.9, 2.4, 1.5] : [2.6, 1.75, 0.75];
      emissive.box(sideSign * 0.44, 1.82, 0, 0.26, 0.34, 0.26, wc, { skipBottom: false });
      emissive.pop();
    }
  }
}
