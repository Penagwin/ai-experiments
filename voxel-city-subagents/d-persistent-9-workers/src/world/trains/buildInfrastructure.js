// Aurelia rail — static voxel infrastructure: viaducts, twin rails, sleepers,
// piers, diamond junctions, signals and nine distinct stations. Everything is
// merged into five draw calls (structure, rail metal, glow, name signs,
// dynamic signal lamps built by trains.js).

import * as THREE from 'three';
import * as LAYOUT from '../../layout.js';
import { TRACK, TRAFFIC, STATION_KITS, stationKit, ROUTE_STYLE } from './config.js';
import { routeFrame, routeLength, mod, offsetPoint } from './routeMath.js';
import { MeshBuilder, frameBasis } from './voxelBuilder.js';

const ST = {
  platformHalf: 12.2,
  roofSlotHalf: 2.7,      // open skylight slot over the track (non-terminals)
  terminalRoofInner: 2.5, // terminal roof stops here, clear of the track slot
  deckSuppressHalf: 5.5,
  hullHalf: 5.9,
  junctionParapetSuppress: 6.5,
  pierSkipStation: 13.8,
  pierSkipJunction: 8.0,
};

const ACCENT = {
  orbital: ROUTE_STYLE.orbital.accent,
  meridian: ROUTE_STYLE.meridian.accent,
};

// ---------------------------------------------------------------- intervals
function arcDist(a, b, L) {
  const d = Math.abs(a - b) % L;
  return d > L / 2 ? L - d : d;
}

function allowedIntervals(L, ranges) {
  const norm = [];
  for (const [a0, b0] of ranges) {
    const len = Math.min(Math.max(0, b0 - a0), L);
    if (len <= 0) continue;
    const a = mod(a0, L);
    const b = a + len;
    if (b <= L) norm.push([a, b]);
    else { norm.push([a, L]); norm.push([0, b - L]); }
  }
  norm.sort((p, q) => p[0] - q[0]);
  const out = [];
  let cur = 0;
  for (const [a, b] of norm) {
    if (a > cur + 1e-6) out.push([cur, Math.min(a, L)]);
    if (b > cur) cur = b;
    if (cur >= L - 1e-6) break;
  }
  if (cur < L - 1e-6) out.push([cur, L]);
  return out;
}

// ------------------------------------------------------------------- sweeps
/** Sweep a rectangular band along a route between arc positions s0..s1. */
export function sweepStrip(mb, routeId, s0, s1, lat0, lat1, y0, y1, colors, opts = {}) {
  const span = s1 - s0;
  if (span <= 1e-6) return;
  const step = opts.step || 1.5;
  const n = Math.max(1, Math.ceil(span / step));
  const frames = [];
  for (let i = 0; i <= n; i++) frames.push(routeFrame(routeId, s0 + (span * i) / n));
  const cTop = colors.top ?? colors.side ?? 0xffffff;
  const cSide = colors.side ?? cTop;
  const cBottom = colors.bottom ?? cSide;
  const cEnd = colors.end ?? cSide;
  const pts = (f, lat, y) => [f.x + f.sx * lat, y, f.z + f.sz * lat];
  for (let i = 0; i < n; i++) {
    const f0 = frames[i];
    const f1 = frames[i + 1];
    const topColor = opts.topColorFn ? opts.topColorFn(i, n) : cTop;
    // top (+Y)
    mb.addQuad(pts(f0, lat0, y1), pts(f1, lat0, y1), pts(f1, lat1, y1), pts(f0, lat1, y1), topColor);
    // bottom (-Y)
    mb.addQuad(pts(f0, lat0, y0), pts(f0, lat1, y0), pts(f1, lat1, y0), pts(f1, lat0, y0), cBottom);
    // +lat side
    mb.addQuad(pts(f0, lat1, y0), pts(f0, lat1, y1), pts(f1, lat1, y1), pts(f1, lat1, y0), opts.side1Color ?? cSide);
    // -lat side
    mb.addQuad(pts(f0, lat0, y0), pts(f1, lat0, y0), pts(f1, lat0, y1), pts(f0, lat0, y1), opts.side0Color ?? cSide);
  }
  if (opts.caps) {
    const fA = frames[0];
    const fB = frames[n];
    mb.addQuad(pts(fA, lat0, y0), pts(fA, lat0, y1), pts(fA, lat1, y1), pts(fA, lat1, y0), cEnd);
    mb.addQuad(pts(fB, lat0, y0), pts(fB, lat1, y0), pts(fB, lat1, y1), pts(fB, lat0, y1), cEnd);
  }
}

function latRange(a, b) {
  return a < b ? [a, b] : [b, a];
}

function sweepSide(mb, routeId, s0, s1, sign, a, b, y0, y1, colors, opts = {}) {
  const [la, lb] = latRange(sign * a, sign * b);
  sweepStrip(mb, routeId, s0, s1, la, lb, y0, y1, colors, opts);
}

// -------------------------------------------------------------- convex hull
function convexHull(points) {
  const pts = points.map((p) => [p[0], p[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 1e-9) lower.pop();
    lower.push(p);
  }
  const upper = [];
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 1e-9) upper.pop();
    upper.push(p);
  }
  lower.pop();
  upper.pop();
  return lower.concat(upper); // CCW in (x, z)
}

function buildHullSlab(mb, hull, y0, y1, colors) {
  let cx = 0;
  let cz = 0;
  for (const p of hull) { cx += p[0]; cz += p[1]; }
  cx /= hull.length;
  cz /= hull.length;
  const top = colors.top;
  const side = colors.side;
  const bottom = colors.bottom ?? side;
  for (let i = 0; i < hull.length; i++) {
    const a = hull[i];
    const b = hull[(i + 1) % hull.length];
    // top fan (CCW in x,z -> +Y normal)
    mb.addTri([cx, y1, cz], [a[0], y1, a[1]], [b[0], y1, b[1]], top);
    // bottom fan reversed
    mb.addTri([cx, y0, cz], [b[0], y0, b[1]], [a[0], y0, a[1]], bottom);
    // side
    mb.addQuad([a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]], [b[0], y0, b[1]], side);
  }
}

// ---------------------------------------------------------------- rail gaps
function railGapInfo(info, sideSign) {
  // Meridian rails are interrupted where they cross an Orbital rail (frog gap).
  const L = info.L;
  const ranges = [];
  const frogs = [];
  for (const c of LAYOUT.CROSSINGS) {
    const fA = routeFrame('orbital', c.orbitalU * routeLength('orbital'));
    const fB = routeFrame('meridian', c.meridianU * L);
    for (const la of [-1, 1]) {
      const ax = fA.tx, az = fA.tz, bx = -fB.tx, bz = -fB.tz;
      const cx = fB.sx * sideSign - fA.sx * la;
      const cz = fB.sz * sideSign - fA.sz * la;
      const det = ax * bz - az * bx;
      if (Math.abs(det) < 1e-6) continue;
      const tB = (ax * cz - az * cx) / det;
      if (Math.abs(tB) > ST.deckSuppressHalf) continue;
      const sHit = mod(fB.u * L + tB, L);
      ranges.push([sHit - 0.42, sHit + 0.42]);
      frogs.push({ s: sHit, fB, sideSign, la });
    }
  }
  return { intervals: allowedIntervals(L, ranges), frogs };
}

// -------------------------------------------------------------------- piers
function buildPier(mbS, info, s, accent) {
  const f = routeFrame(info.routeId, s);
  const basis = frameBasis(f);
  const chBottom = 10.28;
  const chTop = TRACK.girderBottom;
  // crosshead
  mbS.addBox([f.x, (chBottom + chTop) / 2, f.z], [5.3, chTop - chBottom, 0.96], 0x8d8477, {
    basis,
    faceColors: { top: 0x6a6258, bottom: 0x6a6258, right: 0x9b9183, left: 0x9b9183, front: 0x9b9183, back: 0x9b9183 },
  });
  // under-deck header
  mbS.addBox([f.x, 9.74, f.z], [4.5, 0.42, 0.62], 0x7f766c, { basis });
  for (const sgn of [-1, 1]) {
    const bp = offsetPoint(f, sgn * 1.8);
    mbS.addBox([bp.x, 10.14, bp.z], [1.05, 0.28, 0.82], 0x4d5564, { basis });
  }
  for (const sgn of [-1, 1]) {
    const p = offsetPoint(f, sgn * 2.1);
    const g = LAYOUT.groundAt(p.x, p.z);
    if (g !== null) {
      // grounded pier
      mbS.addBox([p.x, 1.15, p.z], [1.3, 1.3, 1.3], 0x8a8175, { basis, faceColors: { top: 0xa79d8d } });
      mbS.addBox([p.x, 1.98, p.z], [0.98, 0.32, 0.98], 0xa79d8d, { basis });
      const shaftTop = 9.95;
      mbS.addBox([p.x, (2.14 + shaftTop) / 2, p.z], [0.72, shaftTop - 2.14, 0.72], 0xc9bea9, {
        basis, faceColors: { top: 0x8a8175, bottom: 0x8a8175 },
      });
      for (const cy of [4.3, 7.7]) mbS.addBox([p.x, cy, p.z], [0.92, 0.36, 0.92], 0x9b9183, { basis });
      mbS.addBox([p.x, 6.0, p.z], [0.84, 0.28, 0.84], accent, { basis });
      mbS.addBox([p.x, 10.06, p.z], [1.02, 0.46, 1.02], 0x9b9183, { basis });
    } else {
      // sky pier dropping into the cloud sea
      const segs = [
        [TRACK.cloudBase, TRACK.cloudBase + 3.0, 1.35, 0x7f766c],
        [TRACK.cloudBase + 3.0, TRACK.cloudBase + 7.0, 1.02, 0xbfb5a2],
        [TRACK.cloudBase + 7.0, -10.5, 0.86, 0xc9bea9],
        [-10.5, 2.5, 0.74, 0xc9bea9],
        [2.5, 9.9, 0.68, 0xc9bea9],
        [9.9, 10.2, 1.02, 0x9b9183],
      ];
      for (const [y0, y1, w, col] of segs) {
        mbS.addBox([p.x, (y0 + y1) / 2, p.z], [w, y1 - y0, w], col, {
          basis, faceColors: { top: 0x8a8175, bottom: 0x6f665e },
        });
      }
      for (const cy of [-18.5, -6.0, 3.2, 7.0]) {
        mbS.addBox([p.x, cy, p.z], [0.98, 0.34, 0.98], 0x958b7d, { basis });
      }
      mbS.addBox([p.x, 6.0, p.z], [0.92, 0.3, 0.92], accent, { basis });
    }
  }
  // high cross tie between the two columns
  const pl = offsetPoint(f, -2.1);
  const pr = offsetPoint(f, 2.1);
  mbS.addBeam([pl.x, 8.1, pl.z], [pr.x, 8.1, pr.z], 0.34, 0.4, 0x8d8477);
}

// ----------------------------------------------------------------- viaducts
function buildViaduct(mbS, mbR, info) {
  const { routeId, L, stations, crossings } = info;
  const accent = ACCENT[routeId];

  // Deck + box girders, interrupted at the diamond junction aprons.
  const jRanges = crossings.map((c) => [c.s - ST.deckSuppressHalf, c.s + ST.deckSuppressHalf]);
  const deckIntervals = allowedIntervals(L, jRanges);
  for (const [a, b] of deckIntervals) {
    const full = a <= 1e-6 && b >= L - 1e-6;
    sweepStrip(mbS, routeId, a, b, -TRACK.deckHalfWidth, TRACK.deckHalfWidth, TRACK.deckBottom, TRACK.deckTop, {
      top: 0xb3a795, side: 0x94897b, bottom: 0x6c645c, end: 0x847a6d,
    }, { step: 1.4, caps: !full });
    for (const sgn of [-1, 1]) {
      const [la, lb] = latRange(sgn * 1.5, sgn * 2.1);
      sweepStrip(mbS, routeId, a, b, la, lb, TRACK.girderBottom, TRACK.deckBottom, {
        top: 0x4a5160, side: 0x46505f, bottom: 0x3a414e, end: 0x3a414e,
      }, { step: 2.1, caps: !full });
    }
  }

  // Parapets (not across junction aprons or station platforms).
  const paraRanges = [];
  for (const c of crossings) paraRanges.push([c.s - ST.junctionParapetSuppress, c.s + ST.junctionParapetSuppress]);
  for (const st of stations) paraRanges.push([st.s - ST.platformHalf - 0.35, st.s + ST.platformHalf + 0.35]);
  const paraIntervals = allowedIntervals(L, paraRanges);
  for (const [a, b] of paraIntervals) {
    const full = a <= 1e-6 && b >= L - 1e-6;
    for (const sgn of [-1, 1]) {
      sweepSide(mbS, routeId, a, b, sgn, 2.35, 2.7, TRACK.deckTop, 13.52, {
        top: 0xe3d9c6, side: 0xc9bea9, bottom: 0x94897b, end: 0xb0a591,
      }, { step: 1.6, caps: !full });
      sweepSide(mbS, routeId, a, b, sgn, 2.3, 2.75, 13.5, 13.68, {
        top: 0xf2eadb, side: 0xe3d9c6, bottom: 0xa89d8b, end: 0xd6ccba,
      }, { step: 1.6, caps: !full });
      sweepSide(mbS, routeId, a, b, sgn, 2.745, 2.8, 12.98, 13.18, {
        top: accent, side: accent, bottom: accent, end: accent,
      }, { step: 1.6, caps: !full });
    }
  }

  // Sleepers.
  let sleeperIdx = 0;
  for (let s = 0.62; s < L - 0.2; s += 1.25, sleeperIdx++) {
    if (crossings.some((c) => arcDist(s, c.s, L) < ST.deckSuppressHalf)) continue;
    const f = routeFrame(routeId, s);
    const basis = frameBasis(f);
    const shade = sleeperIdx % 3 === 0 ? 0x6e5947 : 0x77614d;
    mbS.addBox([f.x, (TRACK.deckTop + TRACK.sleeperTop) / 2, f.z], [3.3, TRACK.sleeperTop - TRACK.deckTop, 0.34], shade, {
      basis,
      faceColors: { top: 0x8f7359, right: 0x5e4c3e, left: 0x5e4c3e, front: 0x6b5545, back: 0x6b5545 },
    });
  }

  // Rails. Orbital rails are continuous; Meridian rails get frog gaps at each
  // rail-rail intersection so no coplanar top faces ever overlap.
  for (const sgn of [-1, 1]) {
    const railLat = sgn * TRACK.railGaugeHalf;
    let intervals = [[0, L]];
    if (routeId === 'meridian') {
      const gapInfo = railGapInfo(info, sgn);
      intervals = gapInfo.intervals;
      for (const fr of gapInfo.frogs) {
        const basis = frameBasis(fr.fB);
        const p = offsetPoint(fr.fB, sgn * TRACK.railGaugeHalf);
        mbR.addBox([p.x, 12.865, p.z], [0.74, 0.25, 0.92], 0x3a414e, { basis, faceColors: { top: 0x434b5a } });
      }
    }
    for (const [a, b] of intervals) {
      const full = a <= 1e-6 && b >= L - 1e-6;
      sweepStrip(mbR, routeId, a, b, railLat - 0.11, railLat + 0.11, TRACK.railBase, TRACK.railTop, {
        top: 0xb8c2d2, side: 0x586274, bottom: 0x3b4250, end: 0x7a8597,
      }, { step: 0.9, caps: !full });
    }
  }

  // Piers.
  for (let s = 6.4; s < L; s += 11.5) {
    if (stations.some((st) => arcDist(s, st.s, L) < ST.pierSkipStation)) continue;
    if (crossings.some((c) => arcDist(s, c.s, L) < ST.pierSkipJunction)) continue;
    buildPier(mbS, info, s, accent);
  }
}

// ---------------------------------------------------------------- junctions
function buildJunctions(mbS, mbG, lampSpecs) {
  const lenA = routeLength('orbital');
  const lenB = routeLength('meridian');
  for (const c of LAYOUT.CROSSINGS) {
    const sA = c.orbitalU * lenA;
    const sB = c.meridianU * lenB;
    const fA = routeFrame('orbital', sA);
    const fB = routeFrame('meridian', sB);
    const half = ST.hullHalf;
    const wid = TRACK.deckHalfWidth;
    const corners = [];
    for (const f of [fA, fB]) {
      for (const sf of [-1, 1]) {
        for (const sl of [-1, 1]) {
          corners.push([
            f.x + f.tx * half * sf + f.sx * wid * sl,
            f.z + f.tz * half * sf + f.sz * wid * sl,
          ]);
        }
      }
    }
    const hull = convexHull(corners);
    const topY = 12.46;
    buildHullSlab(mbS, hull, TRACK.deckBottom, topY, { top: 0xb6aa98, side: 0x857b6e, bottom: 0x6c645c });
    // inset tie plate (rails sit on this inside the apron)
    const inset = hull.map((p) => [c.x + (p[0] - c.x) * 0.82, c.z + (p[1] - c.z) * 0.82]);
    buildHullSlab(mbS, inset, topY - 0.004, TRACK.sleeperTop, { top: 0x6f5b49, side: 0x5b4b3d, bottom: 0x6f5b49 });
    // amber marker bollards at hull corners
    for (const p of hull) {
      const px = c.x + (p[0] - c.x) * 0.9;
      const pz = c.z + (p[1] - c.z) * 0.9;
      mbS.addBox([px, 13.02, pz], [0.3, 1.12, 0.3], 0x39404f);
      mbS.addBox([px, 13.62, pz], [0.42, 0.2, 0.42], 0xd9a53c);
      mbG.addBox([px, 13.84, pz], [0.26, 0.26, 0.26], 0xffb347);
    }

    for (const [routeId, jS] of [['orbital', sA], ['meridian', sB]]) {
      const accent = ACCENT[routeId];
      const sigArc = jS - c.zonePad - TRAFFIC.signalOffset;
      const fS = routeFrame(routeId, sigArc);
      const basisS = frameBasis(fS);
      const signalId = `${c.id}-${routeId}`;
      for (const sgn of [-1, 1]) {
        const p = offsetPoint(fS, sgn * TRAFFIC.signalLateral);
        // post + foot + accent collar
        mbS.addBox([p.x, (12.44 + 20.45) / 2, p.z], [0.26, 20.45 - 12.44, 0.26], 0x39404f, { basis: basisS });
        mbS.addBox([p.x, 12.72, p.z], [0.54, 0.56, 0.54], 0x2c3340, { basis: basisS });
        mbS.addBox([p.x, 17.35, p.z], [0.36, 0.34, 0.36], accent, { basis: basisS });
        // signal head housing
        const hp = offsetPoint(fS, sgn * TRAFFIC.signalLateral, -0.24);
        mbS.addBox([hp.x, 15.35, hp.z], [0.58, 1.2, 0.34], 0x242a36, {
          basis: basisS, faceColors: { back: 0x3a4252 },
        });
        // lamp visors
        for (const ly of [15.67, 15.03]) {
          const vp = offsetPoint(fS, sgn * TRAFFIC.signalLateral, -0.49);
          mbS.addBox([vp.x, ly + 0.2, vp.z], [0.44, 0.09, 0.36], 0x1b202b, { basis: basisS });
        }
        // dynamic lamp instances (red above, green below)
        for (const [kind, ly, hex] of [['red', 15.67, 0xff3b3b], ['green', 15.03, 0x39ff9a]]) {
          const lp = offsetPoint(fS, sgn * TRAFFIC.signalLateral, -0.44);
          lampSpecs.push({
            signalId, junctionId: c.id, routeId, kind, hex,
            position: [lp.x, ly, lp.z], basis: basisS, scale: [0.38, 0.42, 0.16],
          });
        }
      }
      // overhead gantry
      mbS.addBox([fS.x, 20.62, fS.z], [5.45, 0.36, 0.3], 0x39404f, {
        basis: basisS, faceColors: { top: 0x4a5366, bottom: 0x2b3240 },
      });
      const bp = offsetPoint(fS, 0, -0.17);
      mbS.addBox([bp.x, 20.62, bp.z], [3.2, 0.16, 0.06], accent, { basis: basisS });
      const gp = offsetPoint(fS, 0, -0.06);
      mbG.addBox([gp.x, 20.33, gp.z], [0.42, 0.26, 0.26], 0xffb347, { basis: basisS });
      // tiny amber side lamps on the gantry ends
      for (const sgn of [-1, 1]) {
        const ep = offsetPoint(fS, sgn * 2.35, -0.2);
        mbG.addBox([ep.x, 20.42, ep.z], [0.2, 0.2, 0.2], 0xffc46a, { basis: basisS });
      }
    }
  }
}

// -------------------------------------------------------------- station kit
function addLamp(mbS, mbG, routeId, s, lat, accent, scale = 1) {
  const f = routeFrame(routeId, s);
  const basis = frameBasis(f);
  const p = offsetPoint(f, lat);
  const baseY = TRACK.platformTop;
  mbS.addBox([p.x, baseY + 0.12, p.z], [0.32 * scale, 0.24, 0.32 * scale], 0x39404f, { basis });
  mbS.addBox([p.x, baseY + 1.32, p.z], [0.18 * scale, 2.42, 0.18 * scale], 0x39404f, { basis });
  mbS.addBox([p.x, baseY + 1.95, p.z], [0.26 * scale, 0.2, 0.26 * scale], accent, { basis });
  mbG.addBox([p.x, baseY + 2.68, p.z], [0.36 * scale, 0.36 * scale, 0.36 * scale], 0xffe0a0, { basis });
  mbS.addBox([p.x, baseY + 2.94, p.z], [0.46 * scale, 0.14, 0.46 * scale], 0x2c3340, { basis });
}

function addBench(mbS, routeId, s, lat, sgn) {
  const f = routeFrame(routeId, s);
  const basis = frameBasis(f);
  const p = offsetPoint(f, lat);
  mbS.addBox([p.x, 14.37, p.z], [0.58, 0.12, 1.8], 0xb07a52, {
    basis, faceColors: { top: 0xd29a6c, right: 0x8f6242, left: 0x8f6242 },
  });
  for (const a of [-0.7, 0.7]) {
    const lp = offsetPoint(f, lat, a);
    mbS.addBox([lp.x, 14.12, lp.z], [0.5, 0.44, 0.14], 0x39404f, { basis });
  }
  const bp = offsetPoint(f, lat + sgn * 0.25);
  mbS.addBox([bp.x, 14.72, bp.z], [0.1, 0.56, 1.8], 0x9a6a4a, { basis });
}

function addKiosk(mbS, mbG, routeId, s, latOuter, kit) {
  const f = routeFrame(routeId, s);
  const basis = frameBasis(f);
  const c = offsetPoint(f, latOuter);
  mbS.addBox([c.x, 14.05, c.z], [1.28, 0.3, 2.24], 0x9b9183, { basis });
  mbS.addBox([c.x, 15.05, c.z], [1.14, 1.7, 2.0], kit.body, { basis, faceColors: { top: 0x9b9183 } });
  mbS.addBox([c.x, 16.09, c.z], [1.48, 0.26, 2.34], kit.roof, { basis, faceColors: { top: kit.ridge } });
  // serving window facing the track
  const win = offsetPoint(f, latOuter - Math.sign(latOuter) * 0.59, -0.28);
  mbG.addBox([win.x, 15.3, win.z], [0.06, 0.74, 0.95], 0xffd27a, { basis });
  // door
  const door = offsetPoint(f, latOuter - Math.sign(latOuter) * 0.59, 0.66);
  mbS.addBox([door.x, 14.98, door.z], [0.05, 1.56, 0.56], 0x4a3527, { basis });
  // awning
  const aw = offsetPoint(f, latOuter - Math.sign(latOuter) * 0.78);
  mbS.addBox([aw.x, 16.34, aw.z], [0.52, 0.1, 1.9], kit.fascia, { basis });
}

function addStairs(mbS, routeId, sSt, outer, kit) {
  const steps = 26;
  const arcStart = -7.4;
  const arcEnd = 1.0;
  const latCenter = outer * 6.05;
  const groundY = 0.5;
  const topY = TRACK.platformTop;
  const postPts = [];
  for (let i = 0; i < steps; i++) {
    const arc = arcStart + ((arcEnd - arcStart) * (i + 0.5)) / steps;
    const top = groundY + ((topY - groundY) * (i + 1)) / steps;
    const f = routeFrame(routeId, sSt + arc);
    const basis = frameBasis(f);
    const c = offsetPoint(f, latCenter);
    const h = top - groundY + 0.02;
    mbS.addBox([c.x, groundY + h / 2, c.z], [1.8, h, 0.42], 0xb9a98f, {
      basis,
      faceColors: { top: 0xe4d3b2, right: 0x9b9183, left: 0x9b9183, front: 0xa89c8b, back: 0xa89c8b, bottom: 0x7d7469 },
    });
    if (i % 4 === 0 || i === steps - 1) {
      const fRail = routeFrame(routeId, sSt + arc);
      const pr = offsetPoint(fRail, outer * 6.94);
      const topRail = top + 0.92;
      mbS.addBox([pr.x, top + 0.46, pr.z], [0.12, 0.92, 0.12], 0x39404f, { basis });
      postPts.push([pr.x, topRail, pr.z]);
    }
  }
  // sloped handrail
  for (let i = 0; i < postPts.length - 1; i++) {
    mbS.addBeam(postPts[i], postPts[i + 1], 0.11, 0.11, ACCENT[routeId]);
  }
  // bottom landing
  const fb = routeFrame(routeId, sSt + arcStart - 0.55);
  const bb = frameBasis(fb);
  const cb = offsetPoint(fb, latCenter);
  mbS.addBox([cb.x, 0.56, cb.z], [2.0, 0.16, 1.05], 0xa89c8b, { basis: bb, faceColors: { top: 0xd9cdb8 } });
  // top landing bridging onto the platform
  const ft = routeFrame(routeId, sSt + arcEnd + 0.35);
  const bt = frameBasis(ft);
  const ct = offsetPoint(ft, outer * 5.9);
  mbS.addBox([ct.x, 13.6, ct.z], [2.2, 0.6, 1.2], 0xbfb3a0, {
    basis: bt, faceColors: { top: 0xd9cdb8, right: 0xa79c8b, left: 0xa79c8b, front: 0xa79c8b, back: 0xa79c8b },
  });
  // landing rails
  for (const a of [-0.52, 0.52]) {
    const rp = offsetPoint(ft, outer * 6.9, a);
    mbS.addBox([rp.x, 14.35, rp.z], [0.12, 0.9, 0.12], 0x39404f, { basis: bt });
  }
  const railP = offsetPoint(ft, outer * 6.9);
  mbS.addBox([railP.x, 14.85, railP.z], [0.12, 0.12, 1.16], ACCENT[routeId], { basis: bt });
}

function addLiftTower(mbS, mbG, routeId, sSt, outer, kit) {
  const dArc = 3.8;
  const f = routeFrame(routeId, sSt + dArc);
  const basis = frameBasis(f);
  const lat = outer * 6.65;
  const c = offsetPoint(f, lat);
  // pedestal and base
  mbS.addBox([c.x, 1.15, c.z], [3.0, 1.3, 3.0], 0xa89c8b, { basis, faceColors: { top: 0xcfc4b2 } });
  // core shaft
  mbS.addBox([c.x, (1.8 + 21.4) / 2, c.z], [2.3, 21.4 - 1.8, 2.3], 0x35425a, {
    basis, faceColors: { top: 0x2b3448 },
  });
  // corner posts
  for (const sl of [-1, 1]) {
    for (const sa of [-1, 1]) {
      const pp = offsetPoint(f, lat + sl * 1.24, sa * 1.24);
      mbS.addBox([pp.x, (1.7 + 21.4) / 2, pp.z], [0.28, 21.4 - 1.7, 0.28], kit.fascia, { basis });
    }
  }
  // accent bands
  for (const y of [7.0, 12.4, 17.8]) {
    mbS.addBox([c.x, y, c.z], [2.56, 0.34, 2.56], kit.roofEdge, { basis });
  }
  // roof cap + beacon
  mbS.addBox([c.x, 21.62, c.z], [3.0, 0.5, 3.0], kit.roof, { basis, faceColors: { top: kit.ridge } });
  mbS.addBox([c.x, 22.05, c.z], [1.9, 0.38, 1.9], kit.roofEdge, { basis });
  mbG.addBox([c.x, 22.48, c.z], [0.5, 0.48, 0.5], 0xffd27a, { basis });
  mbS.addBox([c.x, 22.85, c.z], [0.28, 0.3, 0.28], kit.roof, { basis });
  // lift glazing: cool vertical strips + warm cabin on the faces
  const faceIn = offsetPoint(f, lat - outer * 1.17);
  mbG.addBox([faceIn.x, 10.0, faceIn.z], [0.08, 14.4, 0.5], 0x9fe1ff, { basis });
  const faceOut = offsetPoint(f, lat + outer * 1.17);
  mbG.addBox([faceOut.x, 10.0, faceOut.z], [0.08, 14.4, 0.5], 0x9fe1ff, { basis });
  for (const sa of [-1, 1]) {
    const fp = offsetPoint(f, lat, sa * 1.17);
    mbG.addBox([fp.x, 10.0, fp.z], [0.44, 14.4, 0.07], 0x9fe1ff, { basis });
  }
  const cabin = offsetPoint(f, lat + outer * 1.18, 0);
  mbG.addBox([cabin.x, 14.5, cabin.z], [0.08, 2.0, 1.05], 0xffe4a0, { basis });
  const cabinG = offsetPoint(f, lat, 1.19);
  mbG.addBox([cabinG.x, 3.1, cabinG.z], [1.05, 1.9, 0.08], 0xffd27a, { basis });
  // bridge from tower to platform edge
  const bridgeCenter = offsetPoint(f, outer * 5.12);
  mbS.addBox([bridgeCenter.x, 13.58, bridgeCenter.z], [0.78, 0.62, 1.86], 0xbfb3a0, {
    basis, faceColors: { top: 0xd9cdb8, right: 0xa79c8b, left: 0xa79c8b, front: 0xa79c8b, back: 0xa79c8b },
  });
  for (const sa of [-0.88, 0.88]) {
    const rp = offsetPoint(f, outer * 5.12, sa);
    mbS.addBox([rp.x, 14.38, rp.z], [0.78, 0.9, 0.1], 0x39404f, { basis });
    mbS.addBox([rp.x, 14.86, rp.z], [0.82, 0.12, 0.14], kit.roofEdge, { basis });
  }
}

function addStationSign(mbS, mbSign, routeId, sSt, sgn, station, atlasIndex, kit) {
  const dSign = -2.3;
  const f = routeFrame(routeId, sSt + dSign);
  const basis = frameBasis(f);
  // posts
  for (const a of [-1.95, 1.95]) {
    const pp = offsetPoint(f, sgn * 4.84, a);
    mbS.addBox([pp.x, (TRACK.platformTop + 20.0) / 2, pp.z], [0.2, 20.0 - TRACK.platformTop, 0.2], 0x39404f, { basis });
    mbS.addBox([pp.x, 14.05, pp.z], [0.36, 0.3, 0.36], 0x2c3340, { basis });
  }
  // backing panel + accent cap
  const pc = offsetPoint(f, sgn * 4.65);
  mbS.addBox([pc.x, 19.25, pc.z], [0.16, 1.34, 4.66], 0x1d2a3f, { basis });
  const cap = offsetPoint(f, sgn * 4.65);
  mbS.addBox([cap.x, 19.99, cap.z], [0.24, 0.14, 4.74], kit.roofEdge, { basis });
  const cap2 = offsetPoint(f, sgn * 4.65);
  mbS.addBox([cap2.x, 18.51, cap2.z], [0.22, 0.1, 4.72], kit.roofEdge, { basis });

  const cols = 3;
  const rows = 3;
  const col = atlasIndex % cols;
  const row = Math.floor(atlasIndex / cols);
  const u0 = col / cols + 0.006;
  const u1 = (col + 1) / cols - 0.006;
  const v1 = 1 - row / rows - 0.012;
  const v0 = 1 - (row + 1) / rows + 0.012;
  const w = 4.38;
  const h = 1.12;
  const cy = 19.25;
  const addFace = (facing, latPos) => {
    // `facing` is the outward normal side (+1 = +lateral, -1 = -lateral).
    // A viewer in front of this face looks along -facing*side, so their
    // screen-right is H = viewDir x up = -facing * fwd.
    const c = offsetPoint(f, latPos);
    const hx = -facing * f.tx * (w / 2);
    const hz = -facing * f.tz * (w / 2);
    const BL = [c.x - hx, cy - h / 2, c.z - hz];
    const BR = [c.x + hx, cy - h / 2, c.z + hz];
    const TR = [c.x + hx, cy + h / 2, c.z + hz];
    const TL = [c.x - hx, cy + h / 2, c.z - hz];
    // Winding [BL, BR, TR, TL] has normal H x up = facing * side.
    mbSign.addQuad(BL, BR, TR, TL, 0xffffff, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
  };
  addFace(-sgn, sgn * (4.65 - 0.1)); // face toward the track
  addFace(sgn, sgn * (4.65 + 0.1));  // face toward the outside
}

function groundColumn(mbS, x, z, topY, w, col, accent) {
  const g = LAYOUT.groundAt(x, z);
  const bottom = g === null ? TRACK.cloudBase : g;
  if (g === null) {
    mbS.addBox([x, (bottom + topY) / 2, z], [w, topY - bottom, w], col, {
      faceColors: { top: 0x9b9183, bottom: 0x6f665e },
    });
    mbS.addBox([x, bottom + 1.4, z], [w + 0.4, 2.2, w + 0.4], 0x8a8175);
  } else {
    mbS.addBox([x, bottom + 0.65, z], [w + 0.45, 1.3, w + 0.45], 0x8a8175, { faceColors: { top: 0xa79d8d } });
    mbS.addBox([x, bottom + 1.48, z], [w + 0.2, 0.3, w + 0.2], 0xa79d8d);
    const shaftBottom = bottom + 1.62;
    mbS.addBox([x, (shaftBottom + topY - 0.5) / 2, z], [w, topY - 0.5 - shaftBottom, w], col, {
      faceColors: { top: 0x8a8175, bottom: 0x8a8175 },
    });
    mbS.addBox([x, topY - 0.28, z], [w + 0.34, 0.56, w + 0.34], 0x9b9183);
  }
  mbS.addBox([x, 4.7, z], [w + 0.16, 0.3, w + 0.16], accent);
  mbS.addBox([x, 8.6, z], [w + 0.16, 0.3, w + 0.16], 0x9b9183);
}

function addRoofExtras(mbS, mbG, routeId, sSt, kit, outer, inner, accent) {
  const halfArc = kit.canopyHalf;
  const slotHalf = ST.roofSlotHalf;

  if (kit.clock) {
    const f = routeFrame(routeId, sSt);
    const b = frameBasis(f);
    // cross girder carries the clock pavilion over the open skylight slot
    const gL = offsetPoint(f, -(slotHalf + 0.15));
    const gR = offsetPoint(f, slotHalf + 0.15);
    mbS.addBeam([gL.x, 22.37, gL.z], [gR.x, 22.37, gR.z], 0.62, 0.44, kit.ridge);
    // gilded clock pavilion on the ridge
    mbS.addBox([f.x, 22.85, f.z], [2.4, 0.9, 0.5], 0xf1e3c8, { basis: b, faceColors: { top: 0xffcf5a } });
    mbS.addBox([f.x, 23.4, f.z], [2.8, 0.24, 0.8], 0xffc857, { basis: b });
    for (const sa of [-0.27, 0.27]) {
      const p = offsetPoint(f, 0, sa);
      mbG.addBox([p.x, 22.86, p.z], [1.05, 0.62, 0.07], 0xfff2c8, { basis: b });
    }
    mbS.addBox([f.x, 23.72, f.z], [0.7, 0.4, 0.7], 0xffcf5a, { basis: b });
    mbG.addBox([f.x, 24.05, f.z], [0.3, 0.3, 0.3], 0xffe4a0, { basis: b });
  }
  if (kit.dome) {
    // twin observatory domes, one per side roof, flanking the open track slot
    const cLat = (slotHalf + kit.roofHalf) / 2;
    const f = routeFrame(routeId, sSt);
    const b = frameBasis(f);
    const tiers = [
      [2.1, 22.14, 22.74, 0x58a896], [1.75, 22.74, 23.34, 0x4f9c8b],
      [1.3, 23.34, 23.9, 0x58a896], [0.82, 23.9, 24.38, 0x4f9c8b], [0.42, 24.38, 24.7, 0xffcf5a],
    ];
    for (const sgn of [-1, 1]) {
      const c = offsetPoint(f, sgn * cLat);
      for (const [w, y0, y1, col] of tiers) {
        mbS.addBox([c.x, (y0 + y1) / 2, c.z], [w, y1 - y0, w], col, { basis: b });
      }
      mbG.addBox([c.x, 24.95, c.z], [0.3, 0.42, 0.3], 0xffe4a0, { basis: b });
      // star glints
      for (const [sa, sl, sy] of [[-0.19, 0.9, 23.1], [0.19, -0.9, 23.1], [0.16, 0.97, 22.4], [-0.16, -0.97, 22.4]]) {
        const p = offsetPoint(f, sgn * cLat + sl, sa);
        mbG.addBox([p.x, sy, p.z], [0.16, 0.16, 0.16], 0xbfe9ff, { basis: b });
      }
    }
  }
  if (kit.clerestory) {
    // twin raised lantern ridges along the inner edge of each side roof
    for (const sgn of [-1, 1]) {
      const [l0, l1] = latRange(sgn * 3.0, sgn * 4.15);
      sweepStrip(mbS, routeId, sSt - halfArc + 2.2, sSt + halfArc - 2.2, l0, l1, 22.14, 22.9, {
        top: 0x2a9d9a, side: 0x7de6ff, bottom: 0x2a9d9a, end: 0x2a9d9a,
      }, { step: 1.0, caps: true });
      const [c0, c1] = latRange(sgn * 2.9, sgn * 4.25);
      sweepStrip(mbS, routeId, sSt - halfArc + 2.0, sSt + halfArc - 2.0, c0, c1, 22.88, 23.14, {
        top: 0xf1e3c8, side: 0x59dcff, bottom: 0x2a9d9a, end: 0x59dcff,
      }, { step: 1.0, caps: true });
      const [g0, g1] = latRange(sgn * 2.96, sgn * 3.04);
      sweepStrip(mbG, routeId, sSt - halfArc + 2.6, sSt + halfArc - 2.6, g0, g1, 22.32, 22.84, {
        top: 0xbff0ff, side: 0xbff0ff, bottom: 0xbff0ff, end: 0xbff0ff,
      }, { step: 1.4, caps: true });
    }
  }
  if (kit.sawtooth) {
    // twin sawtooth rows riding the side roofs
    const sawLat = (slotHalf + kit.roofHalf) / 2;
    for (const d of [-6.8, -3.4, 0, 3.4, 6.8]) {
      const f = routeFrame(routeId, sSt + d);
      const b = frameBasis(f);
      for (const sgn of [-1, 1]) {
        const c = offsetPoint(f, sgn * sawLat);
        mbS.addBox([c.x, 22.6, c.z], [2.0, 0.92, 2.6], 0x3b4658, {
          basis: b, faceColors: { top: 0x55617a },
        });
        const p1 = offsetPoint(f, sgn * sawLat - sgn * 1.02, 0);
        const p2 = offsetPoint(f, sgn * sawLat + sgn * 1.02, 0);
        mbG.addBox([p1.x, 22.78, p1.z], [0.08, 0.5, 2.3], 0xffb45e, { basis: b });
        mbG.addBox([p2.x, 22.78, p2.z], [0.08, 0.5, 2.3], 0xffb45e, { basis: b });
        mbG.addBox([c.x, 23.07, c.z], [0.8, 0.06, 2.0], 0xffd27a, { basis: b });
      }
    }
  }
  if (kit.pipes) {
    for (const sgn of [-1, 1]) {
      // copper downpipes clipped to the columns
      for (const d of kit.columns) {
        const f = routeFrame(routeId, sSt + d);
        const p = offsetPoint(f, sgn * 3.74);
        mbS.addBox([p.x, 17.5, p.z], [0.16, 6.7, 0.16], 0xc77b4a, { basis: frameBasis(f) });
      }
      sweepSide(mbS, routeId, sSt - halfArc + 1.0, sSt + halfArc - 1.0, sgn, 3.96, 4.12, 21.52, 21.68, {
        top: 0xd08a58, side: 0xb06f44, bottom: 0xb06f44, end: 0xb06f44,
      }, { step: 1.6, caps: true });
    }
  }
  if (kit.blossoms) {
    for (const d of [-8.6, -6.4, -4.2, 4.2, 6.4, 8.6]) {
      for (const [sl, off] of [[outer, 0.25], [outer, -0.15]]) {
        const f = routeFrame(routeId, sSt + d);
        const p = offsetPoint(f, sl * (TRACK.canopyLateral + off), 0.4);
        mbG.addBox([p.x, 22.06, p.z], [0.4, 0.34, 0.4], 0xffb7d0);
        const q = offsetPoint(f, sl * (TRACK.canopyLateral + off));
        mbS.addBox([q.x, 21.74, q.z], [0.16, 0.3, 0.16], 0x8a5b64);
      }
    }
  }
  if (kit.wingFins) {
    for (const end of [-1, 1]) {
      const f0 = routeFrame(routeId, sSt + end * (halfArc - 0.7));
      const p0 = offsetPoint(f0, outer * (TRACK.canopyLateral - 0.3));
      const f1 = routeFrame(routeId, sSt + end * (halfArc + 0.25));
      const p1 = offsetPoint(f1, outer * (TRACK.canopyLateral + 0.55));
      const p2 = offsetPoint(f0, outer * (TRACK.canopyLateral + 0.2));
      mbS.addBeam([p0.x, 22.1, p0.z], [p2.x, 23.25, p2.z], 0.28, 0.42, 0x58a896);
      mbS.addBeam([p2.x, 23.2, p2.z], [p1.x, 22.55, p1.z], 0.2, 0.3, 0xd2a35a);
      const gl = offsetPoint(f0, outer * (TRACK.canopyLateral + 0.2));
      mbG.addBox([gl.x, 23.36, gl.z], [0.22, 0.22, 0.22], 0x7de6ff);
    }
  }
  if (kit.beacon) {
    // beacon rides the outer platform roof (terminal roofs leave the track open)
    const f = routeFrame(routeId, sSt);
    const b = frameBasis(f);
    const c = offsetPoint(f, outer * (ST.terminalRoofInner + kit.roofHalf) / 2);
    mbS.addBox([c.x, 22.5, c.z], [0.5, 0.7, 0.5], 0x24406b, { basis: b });
    mbS.addBox([c.x, 23.45, c.z], [0.22, 1.2, 0.22], 0xd2a35a, { basis: b });
    mbG.addBox([c.x, 24.3, c.z], [0.42, 0.52, 0.42], 0xffd27a, { basis: b });
    mbS.addBox([c.x, 24.65, c.z], [0.34, 0.16, 0.34], 0xd2a35a, { basis: b });
  }
  if (kit.vault) {
    // golden finials at both roof ends
    for (const end of [-1, 1]) {
      const f = routeFrame(routeId, sSt + end * (halfArc - 0.5));
      const b = frameBasis(f);
      mbS.addBox([f.x, 23.4, f.z], [0.34, 0.62, 0.34], 0xffcf5a, { basis: b });
      mbG.addBox([f.x, 23.82, f.z], [0.22, 0.24, 0.22], 0xffe4a0, { basis: b });
    }
  }
  if (kit.lanterns) {
    // pendant lanterns hang under the inner edge of each side roof
    const lat = slotHalf + 0.45;
    for (const d of [-8.0, -5.4, -2.8, 0, 2.8, 5.4, 8.0]) {
      for (const sgn of [-1, 1]) {
        const f = routeFrame(routeId, sSt + d);
        const b = frameBasis(f);
        const p = offsetPoint(f, sgn * lat);
        mbS.addBox([p.x, 21.72, p.z], [0.07, 0.24, 0.07], 0x39404f, { basis: b });
        mbS.addBox([p.x, 21.79, p.z], [0.36, 0.08, 0.36], 0x8a4a3c, { basis: b });
        mbG.addBox([p.x, 21.63, p.z], [0.28, 0.24, 0.28], 0xffc46a, { basis: b });
      }
    }
  }
}

// Open-skylight cross trusses: tie beams and shallow arches bridging the
// central track slot between the twin side roofs, with pendant lamps hanging
// over the rails. Non-terminal stations only.
function addCanopyTrusses(mbS, mbG, routeId, sSt, kit, accent) {
  const halfArc = kit.canopyHalf;
  const slotHalf = ST.roofSlotHalf;
  const arcs = kit.columns.slice();
  arcs.push(-(halfArc - 0.5), halfArc - 0.5);
  for (const d of arcs) {
    const f = routeFrame(routeId, sSt + d);
    const b = frameBasis(f);
    const L = offsetPoint(f, -(slotHalf + 0.1));
    const R = offsetPoint(f, slotHalf + 0.1);
    const C = offsetPoint(f, 0);
    // tie beam across the track slot (sits on the roof tops)
    mbS.addBeam([L.x, 22.32, L.z], [R.x, 22.32, R.z], 0.34, 0.36, kit.ridge);
    // shallow arched top chord from both eaves to the crown node
    mbS.addBeam([L.x, 22.5, L.z], [C.x, 23.1, C.z], 0.2, 0.24, kit.column);
    mbS.addBeam([C.x, 23.1, C.z], [R.x, 22.5, R.z], 0.2, 0.24, kit.column);
    // brass crown boss
    mbS.addBox([C.x, 23.13, C.z], [0.34, 0.18, 0.3], accent, { basis: b });
    // pendant lamp hanging from the crown (bottom >= 21.5)
    mbS.addBox([C.x, 22.02, C.z], [0.08, 0.56, 0.08], 0x39404f, { basis: b });
    mbS.addBox([C.x, 21.9, C.z], [0.42, 0.08, 0.42], accent, { basis: b });
    mbG.addBox([C.x, 21.66, C.z], [0.3, 0.26, 0.3], 0xffd98a, { basis: b });
  }
}

function buildStation(mbS, mbG, mbSign, station, atlasIndex) {
  const kit = stationKit(station.id);
  const routeId = station.routeId;
  const L = routeLength(routeId);
  const sSt = station.u * L;
  const accent = ACCENT[routeId];
  const terminal = !!kit.terminal;
  const outer = terminal ? -1 : 1;
  const inner = -outer;
  const pHalf = ST.platformHalf;
  const a0 = sSt - pHalf;
  const a1 = sSt + pHalf;

  // ---- platforms
  // Mercat sits only 18.4 arc units before junction-1, so the junction-side end
  // of its platform is chamfered to stay clear of the Orbital train envelope.
  const chamferSide = station.id === 'mercat' ? -1 : 0;
  const chamferArc = sSt + 10.7;
  const fullSides = terminal ? [outer] : [-1, 1];
  for (const sgn of fullSides) {
    if (sgn === chamferSide) {
      // full-width body up to the chamfer, then a narrow safe tip to full length
      sweepSide(mbS, routeId, a0, chamferArc, sgn, 1.95, 4.95, 12.43, TRACK.platformTop, {
        top: 0xdccfba, side: 0xa79c8b, bottom: 0x7d7469, end: 0xb3a795,
      }, { step: 0.7, caps: true });
      sweepSide(mbS, routeId, chamferArc, a1, sgn, 1.95, 2.95, 12.43, TRACK.platformTop, {
        top: 0xdccfba, side: 0xa79c8b, bottom: 0x7d7469, end: 0xa79c8b,
      }, { step: 0.6, caps: true });
      sweepSide(mbS, routeId, a0 + 0.4, chamferArc - 0.3, sgn, 2.7, 4.85, 11.6, 12.43, {
        top: 0x8f8578, side: 0x7d7469, bottom: 0x6c645c, end: 0x7d7469,
      }, { step: 1.2, caps: true });
      sweepSide(mbS, routeId, a0, chamferArc, sgn, 4.95, 5.06, 12.95, 13.42, {
        top: kit.fascia, side: kit.fascia, bottom: kit.fascia, end: kit.fascia,
      }, { step: 0.9, caps: true });
      sweepSide(mbS, routeId, a0 + 0.1, chamferArc, sgn, 4.8, 4.95, 13.895, 13.97, {
        top: kit.roofEdge, side: kit.roofEdge, bottom: kit.roofEdge, end: kit.roofEdge,
      }, { step: 1.0, caps: true });
      sweepSide(mbS, routeId, chamferArc, a1, sgn, 2.84, 2.95, 13.895, 13.965, {
        top: kit.roofEdge, side: kit.roofEdge, bottom: kit.roofEdge, end: kit.roofEdge,
      }, { step: 0.8, caps: true });
      sweepSide(mbS, routeId, a0 + 0.2, a1 - 0.2, sgn, 2.3, 2.52, 13.895, 13.925, {
        top: 0xf0d488, side: 0xd9bd76, bottom: 0xd9bd76, end: 0xd9bd76,
      }, { step: 1.0, caps: true });
    } else {
      sweepSide(mbS, routeId, a0, a1, sgn, 1.95, 4.95, 12.43, TRACK.platformTop, {
        top: 0xdccfba, side: 0xa79c8b, bottom: 0x7d7469, end: 0xb3a795,
      }, { step: 0.7, caps: true });
      sweepSide(mbS, routeId, a0 + 0.4, a1 - 0.4, sgn, 2.7, 4.85, 11.6, 12.43, {
        top: 0x8f8578, side: 0x7d7469, bottom: 0x6c645c, end: 0x7d7469,
      }, { step: 1.2, caps: true });
      sweepSide(mbS, routeId, a0, a1, sgn, 4.95, 5.06, 12.95, 13.42, {
        top: kit.fascia, side: kit.fascia, bottom: kit.fascia, end: kit.fascia,
      }, { step: 0.9, caps: true });
      sweepSide(mbS, routeId, a0 + 0.1, a1 - 0.1, sgn, 4.8, 4.95, 13.895, 13.97, {
        top: kit.roofEdge, side: kit.roofEdge, bottom: kit.roofEdge, end: kit.roofEdge,
      }, { step: 1.0, caps: true });
      sweepSide(mbS, routeId, a0 + 0.2, a1 - 0.2, sgn, 2.3, 2.52, 13.895, 13.925, {
        top: 0xf0d488, side: 0xd9bd76, bottom: 0xd9bd76, end: 0xd9bd76,
      }, { step: 1.0, caps: true });
    }
  }
  if (terminal) {
    const sgn = inner;
    sweepSide(mbS, routeId, a0, a1, sgn, 1.95, 2.9, 12.43, TRACK.platformTop, {
      top: 0xdccfba, side: 0xa79c8b, bottom: 0x7d7469, end: 0xb3a795,
    }, { step: 0.7, caps: true });
    sweepSide(mbS, routeId, a0 + 0.1, a1 - 0.1, sgn, 2.78, 2.9, 13.895, 13.965, {
      top: kit.roofEdge, side: kit.roofEdge, bottom: kit.roofEdge, end: kit.roofEdge,
    }, { step: 0.9, caps: true });
    sweepSide(mbS, routeId, a0 + 0.2, a1 - 0.2, sgn, 2.08, 2.26, 13.895, 13.925, {
      top: 0xf0d488, side: 0xd9bd76, bottom: 0xd9bd76, end: 0xd9bd76,
    }, { step: 1.0, caps: true });
  }

  // ---- under-platform support columns down to ground
  const supportSides = terminal ? [outer] : [-1, 1];
  for (const sgn of supportSides) {
    for (const d of [-8.4, 8.4]) {
      const f = routeFrame(routeId, sSt + d);
      const p = offsetPoint(f, sgn * 3.85);
      groundColumn(mbS, p.x, p.z, 11.6, 0.7, 0xc4b9a5, accent);
    }
  }

  // ---- canopy roof
  // Non-terminal stations get twin side roofs covering the platforms with an
  // open central skylight slot over the track, so the chase camera always has
  // a clear line of sight to the train. Terminal roofs cover only the main
  // platform side and stop at the same slot boundary.
  const halfArc = kit.canopyHalf;
  const roofHalf = kit.roofHalf;
  const slotHalf = ST.roofSlotHalf;
  const roofSegs = terminal
    ? [latRange(outer * roofHalf, outer * ST.terminalRoofInner)]
    : [[-roofHalf, -slotHalf], [slotHalf, roofHalf]];
  const topColorFn = kit.striped ? (i) => (i % 2 === 0 ? 0xf2c14e : 0xe98562) : null;
  for (const [la, lb] of roofSegs) {
    sweepStrip(mbS, routeId, sSt - halfArc, sSt + halfArc, la, lb, TRACK.canopyUnder, TRACK.canopyRoofTop, {
      top: kit.roof, side: kit.fascia, bottom: 0xf1e3c8, end: kit.roofEdge,
    }, { step: 0.8, caps: true, topColorFn });
    // roof edge fascia bands on both edges of each roof segment
    for (const [edge, dir] of [[la, -1], [lb, 1]]) {
      const [ea, eb] = latRange(edge, edge + dir * 0.17);
      sweepStrip(mbS, routeId, sSt - halfArc - 0.08, sSt + halfArc + 0.08, ea, eb, TRACK.canopyUnder - 0.1, TRACK.canopyRoofTop + 0.22, {
        top: kit.roofEdge, side: kit.roofEdge, bottom: kit.fascia, end: kit.roofEdge,
      }, { step: 0.9, caps: true });
    }
  }
  // ridge / roof crowns
  if (kit.vault) {
    // twin stepped vault ridges over the side roofs
    for (const sgn of [-1, 1]) {
      for (const [l0, l1, y0, y1, col] of [
        [slotHalf + 0.28, roofHalf - 0.12, 22.14, 22.62, kit.roof],
        [slotHalf + 0.62, roofHalf - 0.44, 22.6, 23.02, kit.ridge],
        [slotHalf + 0.95, roofHalf - 0.78, 23.0, 23.32, 0xffd98a],
      ]) {
        const [ra, rb] = latRange(sgn * l0, sgn * l1);
        sweepStrip(mbS, routeId, sSt - halfArc + 0.6, sSt + halfArc - 0.6, ra, rb, y0, y1, {
          top: col, side: col, bottom: col, end: col,
        }, { step: 1.0, caps: true });
      }
    }
  } else if (terminal) {
    const [r0, r1] = latRange(outer * 3.25, outer * (roofHalf - 0.6));
    sweepStrip(mbS, routeId, sSt - halfArc + 0.5, sSt + halfArc - 0.5, r0, r1, 22.14, 22.52, {
      top: kit.ridge, side: kit.ridge, bottom: kit.ridge, end: kit.ridge,
    }, { step: 1.0, caps: true });
  } else if (!kit.clerestory && !kit.sawtooth && !kit.dome && !kit.clock) {
    // twin hip ridges on the side roofs
    for (const sgn of [-1, 1]) {
      const [r0, r1] = latRange(sgn * (slotHalf + 0.4), sgn * (roofHalf - 0.65));
      sweepStrip(mbS, routeId, sSt - halfArc + 0.5, sSt + halfArc - 0.5, r0, r1, 22.14, 22.52, {
        top: kit.ridge, side: kit.ridge, bottom: kit.ridge, end: kit.ridge,
      }, { step: 1.0, caps: true });
    }
  }

  // ---- glow strips under the side roofs (bottom at y = 21.5)
  const lampLats = terminal ? [outer * 3.15, outer * 4.35] : [-3.85, 3.85];
  for (const gl of lampLats) {
    const [ga, gb] = latRange(gl - 0.13, gl + 0.13);
    sweepStrip(mbG, routeId, sSt - halfArc + 0.6, sSt + halfArc - 0.6, ga, gb, 21.5, 21.61, {
      top: 0xffd98a, side: 0xffd98a, bottom: 0xffd98a, end: 0xffd98a,
    }, { step: 1.2, caps: true });
  }
  if (!terminal) addCanopyTrusses(mbS, mbG, routeId, sSt, kit, accent);

  // ---- canopy columns (always |lateral| >= 3.2)
  const colSides = terminal ? [outer] : [-1, 1];
  for (const sgn of colSides) {
    for (const d of kit.columns) {
      const f = routeFrame(routeId, sSt + d);
      const basis = frameBasis(f);
      const p = offsetPoint(f, sgn * TRACK.columnLateral);
      mbS.addBox([p.x, 14.02, p.z], [0.52, 0.24, 0.52], 0x9b9183, { basis });
      mbS.addBox([p.x, (14.14 + 21.6) / 2, p.z], [0.34, 21.6 - 14.14, 0.34], kit.column, {
        basis, faceColors: { top: 0x9b9183 },
      });
      mbS.addBox([p.x, 15.78, p.z], [0.46, 0.34, 0.46], accent, { basis });
      mbS.addBox([p.x, 14.34, p.z], [0.44, 0.22, 0.44], kit.fascia, { basis });
      mbS.addBox([p.x, 21.38, p.z], [0.58, 0.34, 0.58], kit.fascia, { basis });
      const roofLat = sgn * (roofHalf - 0.55);
      const pTop = offsetPoint(f, roofLat);
      mbS.addBeam([p.x, 20.1, p.z], [pTop.x, 21.6, pTop.z], 0.2, 0.24, kit.column);
    }
  }

  // ---- roof extras
  addRoofExtras(mbS, mbG, routeId, sSt, kit, outer, inner, accent);

  // ---- access: stairs + lift tower (both within the plaza circle)
  addStairs(mbS, routeId, sSt, outer, kit);
  addLiftTower(mbS, mbG, routeId, sSt, outer, kit);

  // ---- platform furniture
  const benchSides = terminal ? [outer] : [-1, 1];
  for (const sgn of benchSides) {
    for (const d of [-8.7, -2.2, 6.9]) addBench(mbS, routeId, sSt + d, sgn * 4.32, sgn);
  }
  if (terminal) {
    for (const d of [-7.2, 7.2]) addBench(mbS, routeId, sSt + d, inner * 2.42, inner);
  }
  const lampArcs = [-9.45, -3.95, 0.55, 5.25, 9.45];
  for (const sgn of benchSides) {
    for (const d of lampArcs) addLamp(mbS, mbG, routeId, sSt + d, sgn * 4.68, accent);
  }
  if (terminal) {
    for (const d of [-9.6, 9.6]) addLamp(mbS, mbG, routeId, sSt + d, inner * 2.42, accent, 0.72);
  }
  if (kit.kiosk) addKiosk(mbS, mbG, routeId, sSt - 5.6, outer * 4.05, kit);

  // ---- station name signs
  const signSides = terminal ? [outer] : [-1, 1];
  for (const sgn of signSides) addStationSign(mbS, mbSign, routeId, sSt, sgn, station, atlasIndex, kit);
}

// ------------------------------------------------------------- signs atlas
function createSignAtlas() {
  if (typeof document === 'undefined') return null;
  const cols = 3;
  const rows = 3;
  const W = 2048;
  const H = 512;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#16233a';
  ctx.fillRect(0, 0, W, H);
  const cw = W / cols;
  const ch = H / rows;
  LAYOUT.STATIONS.forEach((st, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = col * cw;
    const y = row * ch;
    const accent = '#' + st.accent.toString(16).padStart(6, '0');
    const route = LAYOUT.ROUTE_DEFS[st.routeId];
    // panel
    const g = ctx.createLinearGradient(x, y, x, y + ch);
    g.addColorStop(0, '#22334f');
    g.addColorStop(1, '#101b2e');
    ctx.fillStyle = g;
    ctx.fillRect(x + 8, y + 8, cw - 16, ch - 16);
    // accent frame
    ctx.strokeStyle = accent;
    ctx.lineWidth = 7;
    ctx.strokeRect(x + 14, y + 14, cw - 28, ch - 28);
    // route pill
    ctx.fillStyle = accent;
    ctx.fillRect(x + 34, y + 30, 118, 34);
    ctx.fillStyle = '#101b2e';
    ctx.font = 'bold 24px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(route.short, x + 93, y + 48);
    // station name
    ctx.fillStyle = '#fff4dc';
    ctx.font = 'bold 68px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    let fs = 68;
    while (ctx.measureText(st.name).width > cw - 190 && fs > 38) {
      fs -= 3;
      ctx.font = `bold ${fs}px Arial, Helvetica, sans-serif`;
    }
    ctx.fillText(st.name, x + 176, y + ch / 2 + 2);
    // bottom accent line
    ctx.fillStyle = accent;
    ctx.fillRect(x + 34, y + ch - 46, cw - 68, 8);
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

// ------------------------------------------------------------------- build
export function buildInfrastructure() {
  const mbS = new MeshBuilder();
  const mbR = new MeshBuilder();
  const mbG = new MeshBuilder();
  const mbSign = new MeshBuilder(true);
  const lampSpecs = [];

  const infos = {};
  for (const routeId of ['orbital', 'meridian']) {
    const L = routeLength(routeId);
    const stations = LAYOUT.stationsForRoute(routeId).map((st) => ({ ...st, s: st.u * L }));
    const crossings = LAYOUT.CROSSINGS
      .map((c) => ({ c, s: c[`${routeId}U`] * L }))
      .sort((a, b) => a.s - b.s);
    infos[routeId] = { routeId, L, stations, crossings };
  }

  for (const routeId of ['orbital', 'meridian']) buildViaduct(mbS, mbR, infos[routeId]);
  buildJunctions(mbS, mbG, lampSpecs);

  LAYOUT.STATIONS.forEach((station, idx) => {
    buildStation(mbS, mbG, mbSign, station, idx);
  });

  const signAtlas = createSignAtlas();

  return {
    structureGeometry: mbS.buildGeometry(),
    railGeometry: mbR.buildGeometry(),
    glowGeometry: mbG.buildGeometry(),
    signGeometry: mbSign.buildGeometry(),
    signAtlas,
    lampSpecs,
    stats: {
      triangles: mbS.triangleCount + mbR.triangleCount + mbG.triangleCount + mbSign.triangleCount,
      structureTriangles: mbS.triangleCount,
      railTriangles: mbR.triangleCount,
      glowTriangles: mbG.triangleCount,
      signTriangles: mbSign.triangleCount,
      lampInstances: lampSpecs.length,
      drawCalls: 5,
    },
  };
}

export default buildInfrastructure;
