import * as THREE from 'three';
import {
  GAP_SPANS,
  STATION_U,
  TRACK_CURVE,
  TRACK_LENGTH,
  groundAt,
} from './layout.js';
import { TAU, addVoxelSign, hdrColor, mulberry32 } from './utils.js';

const _right = new THREE.Vector3();
const _up = new THREE.Vector3();
const _mat = new THREE.Matrix4();
const _tint = new THREE.Color();

const tint = (hex, mul = 1) => new THREE.Color(hex).multiplyScalar(mul);
const HDR_WARM = hdrColor(0xffc474, 2.6);
const HDR_CYAN = hdrColor(0x6fe6ff, 2.4);
const BRIDGE_COLORS = [
  { frame: 0xcf5a42, dark: 0x8f3b3a, trim: 0xffd27a, deck: 0x3a2f56 },
  { frame: 0x347a82, dark: 0x234c64, trim: 0xffd27a, deck: 0x2c2c50 },
  { frame: 0xd06a48, dark: 0x8a3d3e, trim: 0xffe0a0, deck: 0x353058 },
  { frame: 0x3f7e8a, dark: 0x28506a, trim: 0xffcf87, deck: 0x2c2c50 },
  { frame: 0xc85a54, dark: 0x883a44, trim: 0xffd27a, deck: 0x322d56 },
];

/** Orthonormal track frame: X = right, Y = up (track normal), Z = forward. */
export function trackFrame(u) {
  const uu = ((u % 1) + 1) % 1;
  const p = TRACK_CURVE.getPointAt(uu);
  const tangent = TRACK_CURVE.getTangentAt(uu).normalize();
  _right.set(tangent.z, 0, -tangent.x);
  if (_right.lengthSq() < 1e-6) _right.set(1, 0, 0);
  _right.normalize();
  _up.crossVectors(tangent, _right).normalize();
  _mat.makeBasis(_right, _up, tangent);
  const q = new THREE.Quaternion().setFromRotationMatrix(_mat);
  return {
    p: p.clone(),
    t: tangent.clone(),
    right: _right.clone(),
    up: _up.clone(),
    q,
  };
}

function localPos(fr, x, y, z) {
  return fr.p.clone().addScaledVector(fr.right, x).addScaledVector(fr.up, y).addScaledVector(fr.t, z);
}

function addLocal(batch, fr, x, y, z, w, h, d, color) {
  batch.addQuat(localPos(fr, x, y, z).x, localPos(fr, x, y, z).y, localPos(fr, x, y, z).z, w, h, d, fr.q, color);
}

const PONDS = [
  { x: 22.0, z: 8.0, r: 5.7 },
  { x: -37.0, z: 39.8, r: 5.6 },
];

export function createRail(ctx) {
  const { solidBatch, glowBatch } = ctx;
  const rng = mulberry32(0x7a11);
  const L = TRACK_LENGTH;
  const sAt = (s) => s / L;
  const frameAtS = (s) => trackFrame(sAt(s));
  const stationS = STATION_U * L;
  const nearStation = (p) => {
    const dx = p.x - 7.0;
    const dz = p.z - 25.6;
    return Math.abs(dx) < 11.8 && Math.abs(dz) < 5.0;
  };

  // -------------------------------------------------------------------------
  // Deck girder, rails, sleepers, marker lights
  // -------------------------------------------------------------------------
  const segLen = 2.0;
  const segs = Math.round(L / segLen);
  for (let i = 0; i < segs; i++) {
    const s = (i / segs) * L;
    const fr = frameAtS(s + segLen * 0.5);
    const shade = 0.93 + 0.12 * rng();
    // main deck girder
    addLocal(solidBatch, fr, 0, -0.22, 0, 2.7, 0.42, segLen * 1.06, tint(0x2e2c52, shade));
    // copper edge trims
    addLocal(solidBatch, fr, 1.36, -0.06, 0, 0.2, 0.3, segLen * 1.05, tint(0xb86146, 0.96));
    addLocal(solidBatch, fr, -1.36, -0.06, 0, 0.2, 0.3, segLen * 1.05, tint(0xb86146, 0.96));
    // running rails
    const railCol = tint(0xe9b168, 0.94 + rng() * 0.12);
    addLocal(solidBatch, fr, 0.62, 0.3, 0, 0.17, 0.22, segLen * 1.05, railCol);
    addLocal(solidBatch, fr, -0.62, 0.3, 0, 0.17, 0.22, segLen * 1.05, railCol);
    // dark web under rails
    addLocal(solidBatch, fr, 0.62, 0.18, 0, 0.3, 0.12, segLen * 1.05, tint(0x252344));
    addLocal(solidBatch, fr, -0.62, 0.18, 0, 0.3, 0.12, segLen * 1.05, tint(0x252344));
  }
  // sleepers
  const sleeperStep = 1.5;
  for (let s = 0; s < L; s += sleeperStep) {
    const fr = frameAtS(s);
    addLocal(solidBatch, fr, 0, 0.14, 0, 2.25, 0.15, 0.4, tint(rng.pick([0x6d4b4c, 0x7a5550, 0x604246]), rng.range(0.9, 1.08)));
  }
  // track-side signal lamps
  for (let s = 0; s < L; s += 8.5) {
    const fr = frameAtS(s);
    const side = Math.round(s / 8.5) % 2 === 0 ? 1 : -1;
    addLocal(glowBatch, fr, side * 1.5, 0.06, 0, 0.2, 0.2, 0.2, HDR_WARM.clone().multiplyScalar(0.85));
    // thin signal post
    solidBatch.addBeam(localPos(fr, side * 1.5, -0.1, 0), localPos(fr, side * 1.5, 0.9, 0), 0.16, tint(0x2a294a));
    glowBatch.addQuat(localPos(fr, side * 1.5, 0.98, 0).x, localPos(fr, side * 1.5, 0.98, 0).y, localPos(fr, side * 1.5, 0.98, 0).z, 0.28, 0.28, 0.28, fr.q, side > 0 ? HDR_WARM.clone().multiplyScalar(0.9) : HDR_CYAN.clone().multiplyScalar(0.85));
  }

  // -------------------------------------------------------------------------
  // Land pillars & viaduct supports
  // -------------------------------------------------------------------------
  const gapRanges = GAP_SPANS.map((g) => ({
    s0: g.u0 * L - 2.2,
    s1: g.u1 * L + 2.2,
  }));
  const inBridge = (s) => {
    for (const g of gapRanges) {
      let ss = s;
      // handle wrap-around spans
      for (const off of [-L, 0, L]) {
        ss = s + off;
        if (ss >= g.s0 && ss <= g.s1) return true;
      }
    }
    return false;
  };

  for (let s = 1.6; s < L; s += 5.3) {
    const fr = frameAtS(s);
    if (inBridge(s)) continue;
    const { x, z, y: ty } = fr.p;
    if (nearStation(fr.p)) continue;
    if (PONDS.some((pd) => Math.hypot(x - pd.x, z - pd.z) < pd.r + 0.9)) continue;
    const g = groundAt(x, z);
    if (!g) continue;
    const top = ty - 0.48;
    const bottom = g.y + 0.05;
    const h = top - bottom;
    if (h < 0.7) continue;
    const stone = tint(rng.pick([0x34335a, 0x3d3762, 0x2f2e52]), rng.range(0.95, 1.06));
    // stepped base
    solidBatch.add(x, bottom + 0.35, z, 2.0, 0.7, 2.0, tint(0x2a2848));
    solidBatch.add(x, bottom + 0.95, z, 1.45, 0.55, 1.45, stone);
    // column
    solidBatch.add(x, (bottom + 1.2 + top) / 2, z, 1.0, top - bottom - 1.2, 1.0, stone);
    // gold accent rings
    if (h > 5.5) {
      for (const f of [0.34, 0.67]) {
        solidBatch.add(x, bottom + h * f, z, 1.22, 0.34, 1.22, tint(0xd7a45a, 0.95));
      }
    }
    // capital + cross-head bracket
    solidBatch.add(x, top - 0.12, z, 2.9, 0.42, 1.45, tint(0x2c2b4e));
    solidBatch.add(x, top - 0.5, z, 1.65, 0.45, 1.65, stone);
    // diagonal struts under the deck
    const aL = new THREE.Vector3(x, top - 1.55, z);
    const bL = new THREE.Vector3(x - 1.25, top - 0.25, z);
    const bR = new THREE.Vector3(x + 1.25, top - 0.25, z);
    solidBatch.addBeam(aL, bL, 0.22, tint(0x2c2b4e));
    solidBatch.addBeam(aL, bR, 0.22, tint(0x2c2b4e));
    // small warm lamp on the pillar
    glowBatch.add(x + 0.68, top - 1.0, z + 0.2, 0.28, 0.34, 0.28, HDR_WARM.clone().multiplyScalar(0.78));
  }

  // -------------------------------------------------------------------------
  // Sky bridges (Warren trusses, gateway pylons, cloud piers)
  // -------------------------------------------------------------------------
  let bridgeIndex = 0;
  for (const g of gapRanges) {
    const pal = BRIDGE_COLORS[bridgeIndex % BRIDGE_COLORS.length];
    const s0 = g.s0;
    const s1 = g.s1;
    const len = s1 - s0;
    if (len < 2.0) continue;
    const bays = Math.max(2, Math.round(len / 3.9));
    const bayLen = len / bays;
    const TRUSS_H = 6.0;
    const SIDE = 1.68;
    const frameCol = tint(pal.frame);
    const frameDark = tint(pal.dark);
    const trimCol = tint(pal.trim);

    // chords + diagonals
    for (let i = 0; i < bays; i++) {
      const sa = s0 + i * bayLen;
      const sb = sa + bayLen;
      const sm = (sa + sb) / 2;
      const fr = frameAtS(sm);
      // top chords
      addLocal(solidBatch, fr, SIDE, TRUSS_H, 0, 0.3, 0.34, bayLen * 1.04, frameCol);
      addLocal(solidBatch, fr, -SIDE, TRUSS_H, 0, 0.3, 0.34, bayLen * 1.04, frameCol);
      // top gold rail
      addLocal(solidBatch, fr, SIDE, TRUSS_H + 0.26, 0, 0.36, 0.16, bayLen * 1.04, trimCol);
      addLocal(solidBatch, fr, -SIDE, TRUSS_H + 0.26, 0, 0.36, 0.16, bayLen * 1.04, trimCol);
      // lower side chords
      addLocal(solidBatch, fr, SIDE, -0.02, 0, 0.34, 0.42, bayLen * 1.04, frameDark);
      addLocal(solidBatch, fr, -SIDE, -0.02, 0, 0.34, 0.42, bayLen * 1.04, frameDark);
      // vertical posts at each end
      const frA = frameAtS(sa);
      const frB = frameAtS(sb);
      for (const side of [-SIDE, SIDE]) {
        const c = side > 0 ? frameCol : frameDark;
        solidBatch.addBeam(localPos(frA, side, 0.15, 0), localPos(frA, side, TRUSS_H, 0), 0.26, c);
        // diagonal: zig-zag
        const flip = (i + bridgeIndex) % 2 === 0;
        if (flip) solidBatch.addBeam(localPos(frA, side, 0.25, 0), localPos(frB, side, TRUSS_H - 0.15, 0), 0.22, c);
        else solidBatch.addBeam(localPos(frA, side, TRUSS_H - 0.15, 0), localPos(frB, side, 0.25, 0), 0.22, c);
      }
      // top cross beam and hanging lantern
      solidBatch.addBeam(localPos(fr, -SIDE - 0.3, TRUSS_H, 0), localPos(fr, SIDE + 0.3, TRUSS_H, 0), 0.26, frameDark);
      solidBatch.addBeam(localPos(fr, 0, TRUSS_H, 0), localPos(fr, 0, TRUSS_H - 0.75, 0), 0.1, frameDark);
      const lp = localPos(fr, 0, TRUSS_H - 1.0, 0);
      glowBatch.addQuat(lp.x, lp.y, lp.z, 0.34, 0.46, 0.34, fr.q, (i % 3 === 0 ? HDR_WARM : tint(0xffe3a8, 2.6)).clone().multiplyScalar(0.95));
      // X brace in the top plane every other bay
      if (i % 2 === 1) {
        solidBatch.addBeam(localPos(frA, -SIDE, TRUSS_H, 0), localPos(frB, SIDE, TRUSS_H, 0), 0.16, frameCol);
      }
    }
    // end posts
    for (const ss of [s0, s1]) {
      const fr = frameAtS(ss);
      for (const side of [-SIDE, SIDE]) {
        solidBatch.addBeam(localPos(fr, side, 0.0, 0), localPos(fr, side, TRUSS_H + 0.3, 0), 0.32, frameCol);
      }
    }
    // midpoint cloud piers for long spans
    if (len > 23) {
      const pierCount = len > 40 ? 3 : 1;
      for (let k = 0; k < pierCount; k++) {
        const sp = s0 + (len * (k + 1)) / (pierCount + 1);
        const fr = frameAtS(sp);
        if (groundAt(fr.p.x, fr.p.z)) continue;
        const side = 2.45;
        const topY = fr.p.y - 0.7;
        const bottomY = -31.5;
        const h = topY - bottomY;
        for (const sg of [-1, 1]) {
          const cx = fr.p.x + fr.right.x * side * sg;
          const cz = fr.p.z + fr.right.z * side * sg;
          solidBatch.add(cx, (topY + bottomY) / 2, cz, 1.35, h, 1.35, tint(0x343158, 0.98));
          // stone banding
          for (let yy = topY - 3.2; yy > -27; yy -= 6.2) {
            solidBatch.add(cx, yy, cz, 1.72, 0.42, 1.72, tint(0x504468, 0.95));
          }
          // capital
          solidBatch.add(cx, topY - 0.2, cz, 2.1, 0.6, 2.1, tint(0x2a2848));
          solidBatch.add(cx, topY + 0.25, cz, 1.5, 0.4, 1.5, frameDark);
          // glow beacon near cloud line
          glowBatch.add(cx, -25.5, cz, 0.45, 0.45, 0.45, HDR_WARM.clone().multiplyScalar(0.9));
        }
        // cross braces between the two pier legs
        for (let yy = topY - 2; yy > -27; yy -= 6.2) {
          const yy2 = yy - 6.2;
          if (yy2 < -29) break;
          const a1 = new THREE.Vector3(fr.p.x - fr.right.x * side, yy, fr.p.z - fr.right.z * side);
          const b1 = new THREE.Vector3(fr.p.x + fr.right.x * side, yy2, fr.p.z + fr.right.z * side);
          const a2 = new THREE.Vector3(fr.p.x + fr.right.x * side, yy, fr.p.z + fr.right.z * side);
          const b2 = new THREE.Vector3(fr.p.x - fr.right.x * side, yy2, fr.p.z - fr.right.z * side);
          solidBatch.addBeam(a1, b1, 0.26, tint(0x3c3864));
          solidBatch.addBeam(a2, b2, 0.26, tint(0x3c3864));
        }
        // deck cross-head
        const hl = localPos(fr, -3.3, topY + 0.45, 0);
        const hr = localPos(fr, 3.3, topY + 0.45, 0);
        solidBatch.addBeam(hl, hr, 0.5, frameDark);
      }
    }
    // gateway pylons at both ends
    for (const [idx, ss] of [[0, s0], [1, s1]]) {
      const fr = frameAtS(ss);
      for (const sg of [-1, 1]) {
        const wx = fr.p.x + fr.right.x * 2.45 * sg;
        const wz = fr.p.z + fr.right.z * 2.45 * sg;
        const gr = groundAt(wx, wz);
        const base = gr && gr.y > fr.p.y - 12 ? gr.y - 0.2 : fr.p.y - 8.5;
        const top = fr.p.y + 7.6;
        const h = top - base;
        // pylon is axis aligned for a crisp voxel silhouette
        solidBatch.add(wx, base + h / 2, wz, 1.7, h, 1.7, tint(0xbfa98e, 0.94));
        solidBatch.add(wx, base + 0.6, wz, 2.25, 1.2, 2.25, tint(0x93838f));
        solidBatch.add(wx, top - 1.2, wz, 2.05, 0.5, 2.05, trimCol);
        solidBatch.add(wx, top + 0.15, wz, 2.25, 0.55, 2.25, frameCol);
        // crenellations
        for (const [ox, oz] of [[-0.75, -0.75], [0.75, -0.75], [-0.75, 0.75], [0.75, 0.75]]) {
          solidBatch.add(wx + ox, top + 0.7, wz + oz, 0.55, 0.65, 0.55, frameCol);
        }
        // warm beacon
        glowBatch.add(wx, top + 1.55, wz, 0.48, 0.58, 0.48, HDR_WARM.clone().multiplyScalar(1.02));
        solidBatch.add(wx, top + 1.95, wz, 0.75, 0.22, 0.75, tint(0x2a2848));
        // vertical gold inlay
        for (const f of [0.4, 0.62]) {
          solidBatch.add(wx, base + h * f, wz, 1.82, 0.32, 1.82, trimCol);
        }
      }
      // gateway crossbeam above the tracks
      const yTop = fr.p.y + 7.0;
      const left = new THREE.Vector3(fr.p.x - fr.right.x * 2.9, yTop, fr.p.z - fr.right.z * 2.9);
      const right = new THREE.Vector3(fr.p.x + fr.right.x * 2.9, yTop, fr.p.z + fr.right.z * 2.9);
      solidBatch.addBeam(left, right, 0.55, frameCol);
      solidBatch.addBeam(left.clone().setY(yTop + 0.48), right.clone().setY(yTop + 0.48), 0.24, trimCol);
      // small center lantern on the gateway
      const lc = new THREE.Vector3(fr.p.x, yTop - 0.55, fr.p.z);
      glowBatch.add(lc.x, lc.y, lc.z, 0.46, 0.56, 0.46, HDR_WARM.clone().multiplyScalar(1.05));
      void idx;
    }
    bridgeIndex++;
  }

  // -------------------------------------------------------------------------
  // Aurelia Central station (south straight)
  // -------------------------------------------------------------------------
  const stationFrame = frameAtS(stationS);
  // platforms
  const platStep = 1.5;
  for (let s = stationS - 9.0; s < stationS + 9.0 - 0.01; s += platStep) {
    const fr = frameAtS(s + platStep / 2);
    for (const sg of [-1, 1]) {
      addLocal(solidBatch, fr, sg * 2.85, 0.42, 0, 2.5, 1.4, platStep * 1.01, tint(0xcdb698, 0.96 + rng() * 0.07));
      // pale top deck
      addLocal(solidBatch, fr, sg * 2.85, 1.11, 0, 2.42, 0.1, platStep * 1.01, tint(0xe9d7b8));
      // glowing platform edge strip
      addLocal(solidBatch, fr, sg * 1.67, 1.15, 0, 0.2, 0.07, platStep * 1.01, hdrColor(0xffcf7a, 1.35));
      // outer skirting
      addLocal(solidBatch, fr, sg * 4.15, 0.5, 0, 0.16, 0.5, platStep * 1.01, tint(0x3f8f8a, 0.92));
    }
  }
  // platform support columns to the ground
  for (let s = stationS - 7.5; s <= stationS + 7.6; s += 3.75) {
    const fr = frameAtS(s);
    for (const sg of [-1, 1]) {
      const wx = fr.p.x + fr.right.x * 3.35 * sg;
      const wz = fr.p.z + fr.right.z * 3.35 * sg;
      const g = groundAt(wx, wz);
      const bottom = g ? g.y : fr.p.y - 7;
      const top = fr.p.y - 0.25;
      if (top - bottom > 0.6) {
        solidBatch.add(wx, (bottom + top) / 2, wz, 0.5, top - bottom, 0.5, tint(0x34325a));
        solidBatch.add(wx, bottom + 0.35, wz, 0.95, 0.6, 0.95, tint(0x2a2848));
        solidBatch.add(wx, top - 0.25, wz, 1.1, 0.35, 1.1, tint(0xd7a45a, 0.92));
      }
    }
  }
  // columns + roof
  const roofHalf = 8.4;
  for (const cs of [-8.0, -4.0, 0.0, 4.0, 8.0]) {
    const fr = frameAtS(stationS + cs);
    for (const sg of [-1, 1]) {
      addLocal(solidBatch, fr, sg * 4.05, 3.68, 0, 0.36, 5.1, 0.36, tint(0x2f5d6c));
      addLocal(solidBatch, fr, sg * 4.05, 1.42, 0, 0.62, 0.5, 0.62, tint(0x3f8f8a));
      addLocal(solidBatch, fr, sg * 4.05, 6.08, 0, 0.74, 0.36, 0.74, tint(0xffd27a));
      // curved brackets
      solidBatch.addBeam(localPos(fr, sg * 4.05, 5.22, 0), localPos(fr, sg * 3.1, 6.08, 0), 0.2, tint(0x2f5d6c));
      solidBatch.addBeam(localPos(fr, sg * 4.05, 5.22, 0), localPos(fr, sg * 4.95, 6.08, 0), 0.2, tint(0x2f5d6c));
    }
  }
  const roofSeg = 1.6;
  for (let s = stationS - roofHalf; s < stationS + roofHalf - 0.01; s += roofSeg) {
    const fr = frameAtS(s + roofSeg / 2);
    // stepped barrel roof (three lobes)
    addLocal(solidBatch, fr, 0, 6.42, 0, 2.0, 0.32, roofSeg * 1.02, tint(0x2f6e79));
    addLocal(solidBatch, fr, 1.85, 6.27, 0, 1.95, 0.28, roofSeg * 1.02, tint(0x3f8f8a));
    addLocal(solidBatch, fr, -1.85, 6.27, 0, 1.95, 0.28, roofSeg * 1.02, tint(0x3f8f8a));
    addLocal(solidBatch, fr, 3.55, 6.12, 0, 1.7, 0.24, roofSeg * 1.02, tint(0x56a698));
    addLocal(solidBatch, fr, -3.55, 6.12, 0, 1.7, 0.24, roofSeg * 1.02, tint(0x56a698));
    // gold ridge
    addLocal(solidBatch, fr, 0, 6.68, 0, 0.5, 0.24, roofSeg * 1.03, tint(0xffd27a));
    // warm skylight strips on the roof
    addLocal(glowBatch, fr, 1.85, 6.43, 0, 1.05, 0.07, roofSeg * 0.9, hdrColor(0xffe0a0, 0.95));
    addLocal(glowBatch, fr, -1.85, 6.43, 0, 1.05, 0.07, roofSeg * 0.9, hdrColor(0xffe0a0, 0.95));
    // glowing underside light band
    addLocal(glowBatch, fr, 2.55, 5.98, 0, 2.4, 0.1, roofSeg * 0.86, hdrColor(0xffc777, 1.35));
    addLocal(glowBatch, fr, -2.55, 5.98, 0, 2.4, 0.1, roofSeg * 0.86, hdrColor(0xffc777, 1.35));
  }
  // hanging lanterns
  for (let s = stationS - 6.4; s <= stationS + 6.5; s += 3.2) {
    const fr = frameAtS(s);
    for (const sg of [-1, 1]) {
      solidBatch.addBeam(localPos(fr, sg * 2.9, 6.02, 0), localPos(fr, sg * 2.9, 5.45, 0), 0.1, tint(0x2a294a));
      addLocal(glowBatch, fr, sg * 2.9, 5.3, 0, 0.42, 0.5, 0.42, HDR_WARM.clone().multiplyScalar(0.95));
    }
  }
  // benches + tiny waiting passengers
  for (let s = stationS - 6.6; s <= stationS + 6.7; s += 3.3) {
    const fr = frameAtS(s);
    for (const sg of [-1, 1]) {
      addLocal(solidBatch, fr, sg * 3.55, 1.56, 0, 0.75, 0.18, 1.9, tint(0x9d7050));
      addLocal(solidBatch, fr, sg * 3.9, 1.9, 0, 0.16, 0.75, 1.9, tint(0x8a6048));
      // legs
      addLocal(solidBatch, fr, sg * 3.55, 1.32, -0.7, 0.55, 0.36, 0.18, tint(0x2e2c4e));
      addLocal(solidBatch, fr, sg * 3.55, 1.32, 0.7, 0.55, 0.36, 0.18, tint(0x2e2c4e));
    }
  }
  const peepCols = [0xe25d58, 0x3f8f8a, 0xf2c46a, 0x6a70c8, 0xe58aa8, 0x5b9bd5, 0xf2a07c, 0xf5ead6];
  for (let i = 0; i < 9; i++) {
    const sg = i % 2 === 0 ? 1 : -1;
    const s = stationS + rng.range(-7.2, 7.2);
    const fr = frameAtS(s);
    const lx = sg * rng.range(2.5, 3.9);
    const pos = localPos(fr, lx, 2.36, 0);
    const h = rng.range(0.82, 0.95);
    solidBatch.add(pos.x, pos.y, pos.z, 0.46, 0.9, 0.36, tint(rng.pick(peepCols), rng.range(0.86, 1.08)), rng.range(0, TAU));
    solidBatch.add(pos.x, pos.y + h + 0.06, pos.z, 0.36, 0.36, 0.36, tint(rng.pick([0xf2c9a5, 0xd9a37a, 0x9c6b52]), 1), 0);
  }

  // station name boards on the canopy sides
  const roofMid = frameAtS(stationS);
  const namePos = localPos(roofMid, -4.35, 6.35, 0);
  const boardW = 16.4;
  const boardH = 2.15;
  // decide which face points toward +z (opening camera)
  const sideNegX = roofMid.right.clone().multiplyScalar(-1); // outward normal of local -x side
  const faceZ = sideNegX.z >= 0;
  const zSign = faceZ ? 1 : -1;
  solidBatch.add(namePos.x, namePos.y, namePos.z, boardW, boardH, 0.28, tint(0x211b3c));
  glowBatch.add(namePos.x, namePos.y + boardH / 2 - 0.14, namePos.z + zSign * 0.16, boardW, 0.16, 0.12, HDR_WARM.clone().multiplyScalar(0.95));
  glowBatch.add(namePos.x, namePos.y - boardH / 2 + 0.14, namePos.z + zSign * 0.16, boardW, 0.16, 0.12, HDR_WARM.clone().multiplyScalar(0.95));
  const px = Math.min(0.25, (boardW - 1.6) / (16 * 6 - 1));
  addVoxelSign(glowBatch, 'AURELIA CENTRAL', namePos.x, namePos.y, namePos.z + zSign * 0.18, px, hdrColor(0xffe2a6, 1.55), faceZ ? 'z+' : 'z-', 1, 0.16);
  // second name board on the opposite side (shorter)
  const namePos2 = localPos(roofMid, 4.35, 6.35, 0);
  solidBatch.add(namePos2.x, namePos2.y, namePos2.z, 12.5, boardH, 0.28, tint(0x211b3c));
  addVoxelSign(glowBatch, 'CLOUDLINE', namePos2.x, namePos2.y, namePos2.z - zSign * 0.18, 0.22, hdrColor(0xffd27a, 1.5), faceZ ? 'z-' : 'z+', 1, 0.16);
  // roof-end gables
  for (const es of [-roofHalf, roofHalf]) {
    const fr = frameAtS(stationS + es);
    addLocal(solidBatch, fr, 0, 6.32, 0, 8.8, 0.44, 0.36, tint(0x2f5d6c));
    addLocal(glowBatch, fr, 0, 6.32, 0, 1.0, 1.0, 0.42, HDR_CYAN.clone().multiplyScalar(0.5));
    addLocal(solidBatch, fr, 0, 6.32, 0, 1.5, 1.5, 0.3, tint(0xffd27a));
    addLocal(glowBatch, fr, 0, 6.32, 0, 0.9, 0.9, 0.4, HDR_WARM.clone().multiplyScalar(0.85));
  }

  // grand staircase from the north platform (local +x) down toward the plaza
  {
    const steps = 18;
    const dir = roofMid.right; // points roughly -z on the south straight
    const x0 = 4.25;
    for (let i = 0; i < steps; i++) {
      const topY = 1.12 - (i + 1) * 0.545;
      const lx = x0 + i * 0.62;
      const cpos = localPos(roofMid, lx, topY - 0.24, 0);
      solidBatch.addQuat(cpos.x, cpos.y, cpos.z, 0.7, 0.46, 3.6, roofMid.q, tint(i % 2 ? 0xd0b89b : 0xc4ab90));
      // side strings
      for (const sz of [-1.85, 1.85]) {
        const spos = localPos(roofMid, lx, topY + 0.28, sz);
        solidBatch.addQuat(spos.x, spos.y, spos.z, 0.75, 0.65, 0.2, roofMid.q, tint(0x3f8f8a, 0.95));
        const gpos = localPos(roofMid, lx, topY + 0.78, sz);
        solidBatch.addQuat(gpos.x, gpos.y, gpos.z, 0.85, 0.14, 0.28, roofMid.q, tint(0xffd27a, 0.95));
      }
      // railing post every third step
      if (i % 3 === 0) {
        for (const sz of [-1.85, 1.85]) {
          const ppos = localPos(roofMid, lx, topY + 0.2, sz);
          solidBatch.add(ppos.x, ppos.y, ppos.z, 0.22, 1.25, 0.22, tint(0x2f5d6c));
        }
      }
    }
    // landing at the bottom
    const land = localPos(roofMid, x0 + steps * 0.62 + 0.8, -8.75, 0);
    solidBatch.addQuat(land.x, land.y, land.z, 2.4, 0.4, 4.4, roofMid.q, tint(0xcdb698));
    // two lamps at the landing
    for (const sz of [-2.1, 2.1]) {
      const lpos = localPos(roofMid, x0 + steps * 0.62 + 1.3, -7.2, sz);
      solidBatch.add(lpos.x, lpos.y, lpos.z, 0.3, 2.8, 0.3, tint(0x2c2949));
      const gpos = localPos(roofMid, x0 + steps * 0.62 + 1.3, -5.65, sz);
      glowBatch.add(gpos.x, gpos.y, gpos.z, 0.55, 0.62, 0.55, HDR_WARM.clone().multiplyScalar(0.95));
      solidBatch.add(gpos.x, gpos.y + 0.36, gpos.z, 0.74, 0.16, 0.74, tint(0x2c2949));
    }
    void dir;
  }

  // -------------------------------------------------------------------------
  // Depot halt on the south-east island
  // -------------------------------------------------------------------------
  {
    const depotS = 0.315 * L; // roughly the southern arc of the SE loop
    // refine by nearest point to (52.5, 39.2)
    let bestS = depotS, bestD = Infinity;
    for (let s = 0; s < L; s += 0.5) {
      const p = TRACK_CURVE.getPointAt(s / L);
      const d = Math.hypot(p.x - 52.5, p.z - 39.2);
      if (d < bestD) { bestD = d; bestS = s; }
    }
    const cS = bestS;
    const frC = frameAtS(cS);
    for (let s = cS - 4.5; s < cS + 4.5 - 0.01; s += 1.5) {
      const fr = frameAtS(s + 0.75);
      const sg = 1;
      addLocal(solidBatch, fr, sg * 2.75, 0.46, 0, 2.3, 1.3, 1.52, tint(0xc9b394));
      addLocal(solidBatch, fr, sg * 2.75, 1.08, 0, 2.24, 0.1, 1.52, tint(0xe6d4b5));
      addLocal(glowBatch, fr, sg * 1.68, 1.12, 0, 0.18, 0.07, 1.52, hdrColor(0xffcf7a, 1.25));
      addLocal(solidBatch, fr, sg * 2.75, 2.9, -4.2, 0.3, 3.5, 0.3, tint(0x2f5d6c));
      addLocal(solidBatch, fr, sg * 2.75, 2.9, 4.2, 0.3, 3.5, 0.3, tint(0x2f5d6c));
    }
    for (let s = cS - 4.8; s < cS + 4.8 - 0.01; s += 1.6) {
      const fr = frameAtS(s + 0.8);
      addLocal(solidBatch, fr, 2.75, 4.75, 0, 3.1, 0.28, 1.65, tint(0x3f8f8a));
      addLocal(solidBatch, fr, 2.75, 4.98, 0, 0.45, 0.24, 1.65, tint(0xffd27a));
      addLocal(glowBatch, fr, 2.4, 4.52, 0, 1.5, 0.12, 1.3, HDR_WARM.clone().multiplyScalar(0.8));
    }
    // sign facing outward
    const outward = frC.right.clone();
    const sp = localPos(frC, 4.3, 5.45, 0);
    const facingZPlus = outward.z >= 0;
    solidBatch.add(sp.x, sp.y, sp.z, 7.8, 1.5, 0.24, tint(0x211b3c));
    addVoxelSign(glowBatch, 'DEPOT HALT', sp.x, sp.y, sp.z + (facingZPlus ? 0.15 : -0.15), 0.15, hdrColor(0xffd27a, 1.45), facingZPlus ? 'z+' : 'z-', 1, 0.16);
    // support legs
    for (const cs of [-4.2, 0, 4.2]) {
      const frs = frameAtS(cS + cs);
      const pos = localPos(frs, 3.1, -3.6, 0);
      solidBatch.add(pos.x, pos.y, pos.z, 0.36, 7.6, 0.36, tint(0x34325a));
    }
  }

  return {
    length: L,
    stationS,
    stationFrame,
    gapSpans: GAP_SPANS,
    frameAtS,
  };
}
