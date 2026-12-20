// Station platforms, canopies, furnishings and readable canvas name signs.

import * as THREE from 'three';
import { CAMERA, RESERVED_RECTS } from '../core/layout.js';
import { glow } from '../core/voxel.js';
import { makeTextPlane } from '../core/sign.js';
import { addPathBox, addPathBoxWorldY, _right, _pos, _quat } from './buildUtils.js';

const STATION_SIDE = {
  northgate: -1,
  verdant: -1,
  harbor: -1,
  solstice: 1,
  meridian: 1,
  harborview: 1,
  aurora: 1,
  highgarden: 1,
};

const STYLE = {
  cloudline: {
    innerB: 2.95,
    outerB: 5.8,
    roofInner: 2.73,
    roofOuter: 6.04,
    postInner: 3.1,
    postOuter: 5.62,
    postH: 2.85,
    roofT: 0.16,
    ridgeW: 0.5,
    ridgeH: 0.14,
    signHeight: 2.15,
    signFeasibleW: 9.2,
    floorColor: '#4d536f',
    floorTop: '#a9a7c1',
    roofColor: '#333959',
    postColor: '#252a45',
    concretePiers: false,
  },
  meridian: {
    innerB: 2.95,
    outerB: 4.05,
    roofInner: 2.72,
    roofOuter: 4.04,
    postInner: 3.08,
    postOuter: 3.88,
    postH: 2.85,
    roofT: 0.16,
    ridgeW: 0.28,
    ridgeH: 0.13,
    signHeight: 2.0,
    signFeasibleW: 8.8,
    floorColor: '#4f5676',
    floorTop: '#b2b3cb',
    roofColor: '#363d5f',
    postColor: '#272c48',
    concretePiers: true,
  },
};

const PLATFORM_TOP = 0.18;
const ROOF_TOP_OFFSET = PLATFORM_TOP + STYLE.cloudline.postH + STYLE.cloudline.roofT; // 3.19

function rectForStop(stop) {
  for (const rect of RESERVED_RECTS) {
    if (
      rect.owner === 'cloudline' &&
      stop.position[0] >= rect.minX &&
      stop.position[0] <= rect.maxX &&
      stop.position[2] >= rect.minZ &&
      stop.position[2] <= rect.maxZ
    ) {
      return rect;
    }
  }
  return null;
}

function insideRect(x, z, rect, margin) {
  return (
    x >= rect.minX + margin &&
    x <= rect.maxX - margin &&
    z >= rect.minZ + margin &&
    z <= rect.maxZ - margin
  );
}

function leftRightFor(style, side) {
  return {
    platformCenter: side * (style.innerB + style.outerB) * 0.5,
    platformWidth: style.outerB - style.innerB,
    roofCenter: side * (style.roofInner + style.roofOuter) * 0.5,
    roofWidth: style.roofOuter - style.roofInner,
    supportLateral: side * (style.innerB + (style.outerB - style.innerB) * 0.55),
  };
}

/** Find the contiguous along-track range around 0 where the platform/roof band fits a reserved rect. */
function findCloudlineSpan(path, stop, side, style, rect) {
  const band = [
    side * style.roofInner,
    side * style.innerB,
    side * style.outerB,
    side * style.roofOuter,
  ];
  const fits = (a) => {
    path.sampleFrame(stop.s + a, _pos, _quat);
    _right.set(1, 0, 0).applyQuaternion(_quat);
    for (const b of band) {
      const x = _pos.x + _right.x * b;
      const z = _pos.z + _right.z * b;
      if (!insideRect(x, z, rect, 0.3)) return false;
    }
    return true;
  };
  let lo = 0;
  let hi = 0;
  for (let a = 0; a >= -14; a -= 0.1) {
    if (!fits(a)) break;
    lo = a;
  }
  for (let a = 0; a <= 14; a += 0.1) {
    if (!fits(a)) break;
    hi = a;
  }
  lo = Math.max(lo, -13.2) + 0.5;
  hi = Math.min(hi, 13.2) - 0.5;
  if (hi - lo < 5) {
    lo = -8;
    hi = 4;
  }
  return [lo, hi];
}

function buildPlatformFloor(line, path, stop, side, style, span, lit, glowBatch) {
  const [aStart, aEnd] = span;
  const lr = leftRightFor(style, side);
  const spanLen = aEnd - aStart;
  const nSeg = Math.max(2, Math.ceil(spanLen / 1.8));
  const segSpan = spanLen / nSeg;
  const platformThick = 0.22;
  const floorY = PLATFORM_TOP - platformThick / 2;
  const glowTrim = glow(line.color, 2.05);

  for (let k = 0; k < nSeg; k++) {
    const aMid = aStart + (k + 0.5) * segSpan;
    const s = stop.s + aMid;
    const depth = segSpan + 0.06;
    // floor slab
    addPathBox(
      lit,
      path,
      s,
      lr.platformCenter,
      floorY,
      lr.platformWidth,
      platformThick,
      depth,
      style.floorColor,
      { topColor: style.floorTop, jitter: 0.025, seed: k * 5 + 1 },
    );
    // inner neon edge strip (>= innerB + 0.015 from track centre)
    addPathBox(
      glowBatch,
      path,
      s,
      side * (style.innerB + 0.075),
      PLATFORM_TOP + 0.024,
      0.12,
      0.048,
      depth,
      glowTrim,
    );
    // outer parapet with line-coloured top lip
    addPathBox(
      lit,
      path,
      s,
      side * (style.outerB - 0.09),
      PLATFORM_TOP + 0.19,
      0.16,
      0.38,
      depth,
      style.postColor,
      { topColor: line.color, jitter: 0.02, seed: k * 7 + 2 },
    );
    // underside fascia beam along the outer edge
    addPathBox(
      lit,
      path,
      s,
      side * (style.outerB - 0.13),
      -0.16,
      0.22,
      0.24,
      depth,
      '#242944',
      { jitter: 0.03, seed: k * 11 + 3 },
    );
    // longitudinal support beam under the platform
    addPathBox(
      lit,
      path,
      s,
      lr.supportLateral,
      -0.17,
      0.5,
      0.26,
      depth,
      '#262b46',
      { jitter: 0.03, seed: k * 13 + 4 },
    );
  }
}

function buildSupports(line, path, stop, side, style, span, lit, glowBatch, trackY) {
  const [aStart, aEnd] = span;
  const spanLen = aEnd - aStart;
  const lr = leftRightFor(style, side);
  const count = Math.max(2, Math.ceil(spanLen / (style.concretePiers ? 4.2 : 3.8)));
  const podGlow = glow('#8fe8ff', 1.85);

  for (let k = 0; k < count; k++) {
    const a = aStart + ((k + 0.5) / count) * spanLen;
    const s = stop.s + a;
    if (style.concretePiers) {
      // Metro station support: footing on the plateau at y=0, column up to the platform.
      const lat = side * (style.innerB + (style.outerB - style.innerB) * 0.52);
      const colTop = trackY - 0.38; // underside of crosshead
      const colBottom = 0.5;
      const colH = colTop - colBottom;
      addPathBoxWorldY(lit, path, s, lat, 0.25, 0.95, 0.5, 1.05, '#747896', {
        topColor: '#a7a8c1',
        jitter: 0.04,
        seed: k * 23 + 1,
      });
      addPathBoxWorldY(lit, path, s, lat, colBottom + colH / 2, 0.46, colH, 0.56, '#8f92ac', {
        topColor: '#b4b4cb',
        jitter: 0.04,
        seed: k * 29 + 2,
      });
      addPathBoxWorldY(lit, path, s, lat, trackY - 0.21, 1.05, 0.34, 1.15, '#8f92ac', {
        topColor: '#b4b4cb',
        jitter: 0.03,
        seed: k * 31 + 3,
      });
      addPathBoxWorldY(lit, path, s, lat, 6.4, 0.52, 0.22, 0.62, line.color, {
        topColor: line.glowColor,
        jitter: 0.02,
        seed: k * 37 + 4,
      });
      addPathBoxWorldY(lit, path, s, lat, 1.05, 0.62, 0.16, 0.72, '#f1e0c8', {
        jitter: 0.02,
        seed: k * 41 + 5,
      });
    } else {
      // Sky station: floating anti-grav keel pod below the platform beam.
      const lat = lr.supportLateral;
      addPathBox(lit, path, s, lat, -0.95, 0.56, 1.3, 0.95, '#272c47', {
        topColor: '#3d466b',
        jitter: 0.03,
        seed: k * 43 + 1,
      });
      addPathBox(lit, path, s, lat, -0.42, 0.64, 0.14, 1.02, line.color, {
        topColor: line.glowColor,
        jitter: 0.02,
        seed: k * 47 + 2,
      });
      addPathBox(glowBatch, path, s, lat, -1.63, 0.36, 0.07, 0.62, podGlow);
      // small lateral stabilizer fin, kept inside the platform width envelope
      addPathBox(
        lit,
        path,
        s,
        lat - side * 0.46,
        -0.98,
        0.34,
        0.26,
        0.62,
        '#252b45',
        { jitter: 0.03, seed: k * 53 + 3 },
      );
    }
  }
}

function buildCanopy(line, path, stop, side, style, span, lit, glowBatch) {
  const [aStart, aEnd] = span;
  const lr = leftRightFor(style, side);
  const roofBottom = PLATFORM_TOP + style.postH; // 2.73
  const roofCenterY = roofBottom + style.roofT / 2; // 2.81
  const roofTopSide = roofBottom + style.roofT; // 2.89

  const postCount = Math.max(2, Math.round((aEnd - aStart) / 3.1) + 1);
  for (let k = 0; k < postCount; k++) {
    const a = aStart + 0.55 + ((aEnd - aStart - 1.1) * k) / (postCount - 1);
    const s = stop.s + a;
    for (const latAbs of [style.postInner, style.postOuter]) {
      const lat = side * latAbs;
      addPathBox(
        lit,
        path,
        s,
        lat,
        PLATFORM_TOP + style.postH / 2,
        0.15,
        style.postH,
        0.15,
        style.postColor,
        { topColor: '#454e78', jitter: 0.02, seed: k * 13 + latAbs * 10 },
      );
      addPathBox(
        lit,
        path,
        s,
        lat,
        PLATFORM_TOP + 0.05,
        0.27,
        0.1,
        0.27,
        '#1c2038',
        { jitter: 0.02, seed: k * 17 + latAbs * 10 },
      );
    }
    // rafter across the canopy underside at each post bay
    addPathBox(
      lit,
      path,
      s,
      lr.roofCenter,
      roofBottom - 0.06,
      lr.roofWidth + 0.04,
      0.12,
      0.16,
      '#282e4c',
      { jitter: 0.02, seed: k * 19 + 1 },
    );
  }

  // Roof segments follow the curve; top face carries the line colour.
  const roofA0 = aStart + 0.15;
  const roofA1 = aEnd - 0.15;
  const roofLen = roofA1 - roofA0;
  const nRoof = Math.max(2, Math.ceil(roofLen / 2.1));
  const roofSeg = roofLen / nRoof;
  const glowEdge = glow(line.glowColor, 1.8);
  for (let k = 0; k < nRoof; k++) {
    const a = roofA0 + (k + 0.5) * roofSeg;
    const s = stop.s + a;
    const depth = roofSeg + 0.08;
    addPathBox(
      lit,
      path,
      s,
      lr.roofCenter,
      roofCenterY,
      lr.roofWidth,
      style.roofT,
      depth,
      style.roofColor,
      { topColor: line.color, jitter: 0.03, seed: k * 23 + 5 },
    );
    // cream ridge strip along the roof crown
    addPathBox(
      lit,
      path,
      s,
      lr.roofCenter,
      roofTopSide + style.ridgeH / 2,
      style.ridgeW,
      style.ridgeH,
      depth,
      '#f6e6cf',
      { topColor: '#fff6e4', jitter: 0.02, seed: k * 29 + 6 },
    );
    // glowing fascia strips on both roof edges
    for (const latAbs of [style.roofInner + 0.04, style.roofOuter - 0.04]) {
      addPathBox(
        glowBatch,
        path,
        s,
        side * latAbs,
        roofCenterY,
        0.06,
        0.1,
        depth,
        glowEdge,
      );
    }
  }

  // End caps at both roof ends
  for (const a of [roofA0 + 0.07, roofA1 - 0.07]) {
    addPathBox(
      lit,
      path,
      stop.s + a,
      lr.roofCenter,
      roofCenterY,
      lr.roofWidth + 0.04,
      0.2,
      0.14,
      '#2c3352',
      { topColor: line.color, jitter: 0.02, seed: 71 },
    );
  }

  // Warm under-canopy lights.
  const lightStep = 2.5;
  const lightRows = style.concretePiers ? [3.48] : [3.5, 5.25];
  for (let a = roofA0 + 0.9; a <= roofA1 - 0.7; a += lightStep) {
    for (const latAbs of lightRows) {
      addPathBox(
        glowBatch,
        path,
        stop.s + a,
        side * latAbs,
        roofBottom - 0.035,
        0.27,
        0.06,
        0.52,
        glow('#ffe0a8', 2.15),
      );
    }
  }
}

function buildFurniture(line, path, stop, side, style, span, lit, glowBatch) {
  const [aStart, aEnd] = span;
  const spanLen = aEnd - aStart;
  const glowPanel = glow('#ffd9a0', 2.0);

  if (!style.concretePiers) {
    // Sky express: kiosk at the rear end of the platform, two benches mid-span.
    const kioskA = aStart + 1.15;
    const kioskLat = side * (style.outerB - 0.53);
    const ks = stop.s + kioskA;
    addPathBox(lit, path, ks, kioskLat, PLATFORM_TOP + 0.74, 0.95, 1.48, 1.35, '#333a5b', {
      topColor: '#4d5681',
      jitter: 0.03,
      seed: 101,
    });
    addPathBox(
      lit,
      path,
      ks,
      kioskLat,
      PLATFORM_TOP + 1.54,
      1.05,
      0.12,
      1.45,
      line.color,
      { topColor: line.glowColor, jitter: 0.02, seed: 103 },
    );
    addPathBox(
      glowBatch,
      path,
      ks,
      side * (style.outerB - 1.04),
      PLATFORM_TOP + 1.02,
      0.045,
      0.52,
      0.72,
      glowPanel,
    );
    const benchA = [aStart + spanLen * 0.46, aStart + spanLen * 0.7];
    for (let bi = 0; bi < benchA.length; bi++) {
      const a = benchA[bi];
      const s = stop.s + a;
      const seatLat = side * (style.outerB - 0.55);
      addPathBox(lit, path, s, seatLat, PLATFORM_TOP + 0.45, 0.42, 0.1, 1.7, '#9a6b4e', {
        jitter: 0.03,
        seed: 110 + bi,
      });
      addPathBox(
        lit,
        path,
        s,
        side * (style.outerB - 0.34),
        PLATFORM_TOP + 0.66,
        0.1,
        0.4,
        1.7,
        '#8b5e45',
        { jitter: 0.03, seed: 114 + bi },
      );
      for (const da of [-0.6, 0.6]) {
        addPathBox(
          lit,
          path,
          stop.s + a + da,
          seatLat,
          PLATFORM_TOP + 0.22,
          0.36,
          0.44,
          0.14,
          '#2c3150',
          { jitter: 0.02, seed: 118 + bi },
        );
      }
    }
  } else {
    // Metro: slim benches along the outer edge + a compact info totem.
    const totemA = aStart + 1.0;
    const ts = stop.s + totemA;
    const totemLat = side * (style.outerB - 0.2);
    addPathBox(lit, path, ts, totemLat, PLATFORM_TOP + 0.5, 0.24, 1.0, 0.42, '#2f3656', {
      topColor: '#4d5681',
      jitter: 0.03,
      seed: 131,
    });
    addPathBox(lit, path, ts, totemLat, PLATFORM_TOP + 1.04, 0.28, 0.08, 0.46, line.color, {
      topColor: line.glowColor,
      jitter: 0.02,
      seed: 133,
    });
    addPathBox(
      glowBatch,
      path,
      ts,
      side * (style.outerB - 0.33),
      PLATFORM_TOP + 0.68,
      0.035,
      0.36,
      0.26,
      glowPanel,
    );
    const benchA = [aStart + spanLen * 0.28, aStart + spanLen * 0.48, aStart + spanLen * 0.68];
    for (let bi = 0; bi < benchA.length; bi++) {
      const a = benchA[bi];
      const s = stop.s + a;
      const seatLat = side * (style.outerB - 0.21);
      addPathBox(lit, path, s, seatLat, PLATFORM_TOP + 0.41, 0.3, 0.09, 1.15, '#9a6b4e', {
        jitter: 0.03,
        seed: 141 + bi,
      });
      addPathBox(
        lit,
        path,
        s,
        side * (style.outerB - 0.075),
        PLATFORM_TOP + 0.58,
        0.075,
        0.32,
        1.15,
        '#7c5542',
        { jitter: 0.03, seed: 145 + bi },
      );
      for (const da of [-0.42, 0.42]) {
        addPathBox(
          lit,
          path,
          stop.s + a + da,
          seatLat,
          PLATFORM_TOP + 0.2,
          0.24,
          0.4,
          0.12,
          '#2c3150',
          { jitter: 0.02, seed: 149 + bi },
        );
      }
    }
  }
}

function makeStationSign(line, stop, style, side, spans, path, lit, glowBatch, group) {
  const isMetro = style.concretePiers;
  const rect = isMetro ? null : rectForStop(stop);
  const camX = CAMERA.heroPosition[0];
  const camZ = CAMERA.heroPosition[2];
  const depth = 0.16;

  const boardFits = (cx, cz, dirX, dirZ, width, testRect) => {
    const wx = dirZ;
    const wz = -dirX;
    for (const sw of [-1, 1]) {
      for (const sd of [0, -depth]) {
        const x = cx + wx * sw * width * 0.5 + dirX * sd;
        const z = cz + wz * sw * width * 0.5 + dirZ * sd;
        if (isMetro) {
          const r = Math.hypot(x, z);
          if (r > 32.08 || r < 23.25) return false;
        } else if (!insideRect(x, z, testRect, 0.2)) {
          return false;
        }
      }
    }
    return true;
  };

  const maxWidthAt = (cx, cz, dirX, dirZ, cap) => {
    for (let w = cap; w >= 3.0; w -= 0.1) {
      if (boardFits(cx, cz, dirX, dirZ, w, rect)) return w;
    }
    return 3.0;
  };

  let best = null;
  if (isMetro) {
    // Overhead gantry sign over the track, facing the hero camera.
    path.sampleFrame(stop.s, _pos, _quat);
    _right.set(1, 0, 0).applyQuaternion(_quat);
    const bSign = 0.1;
    const cx = _pos.x + _right.x * bSign;
    const cz = _pos.z + _right.z * bSign;
    let dx = camX - cx;
    let dz = camZ - cz;
    const dl = Math.hypot(dx, dz) || 1;
    dx /= dl;
    dz /= dl;
    const feasible = maxWidthAt(cx, cz, dx, dz, style.signFeasibleW);
    best = { cx, cz, dx, dz, feasible, sSign: stop.s, baseY: _pos.y };
  } else {
    const [aStart, aEnd] = spans[0];
    const aMin = aStart + 0.6;
    const aMax = aEnd - 0.6;
    const aCenter = (aMin + aMax) * 0.5;
    const bMin = style.roofInner + 0.3;
    const bMax = style.roofOuter - 0.45;
    const bPref = style.roofInner + 0.9;
    for (let a = aMin; a <= aMax + 1e-6; a += 0.5) {
      for (let bAbs = bMin; bAbs <= bMax + 1e-6; bAbs += 0.2) {
        path.sampleFrame(stop.s + a, _pos, _quat);
        _right.set(1, 0, 0).applyQuaternion(_quat);
        const cx = _pos.x + _right.x * side * bAbs;
        const cz = _pos.z + _right.z * side * bAbs;
        let dx = camX - cx;
        let dz = camZ - cz;
        const dl = Math.hypot(dx, dz) || 1;
        dx /= dl;
        dz /= dl;
        const feasible = maxWidthAt(cx, cz, dx, dz, style.signFeasibleW);
        const score =
          feasible * 100 - Math.abs(a - aCenter) * 0.2 - Math.abs(bAbs - bPref) * 0.15;
        if (!best || score > best.score) {
          best = { cx, cz, dx, dz, feasible, sSign: stop.s + a, baseY: _pos.y, bAbs, a, score, aStart, aEnd };
        }
      }
    }
  }

  if (!best) return null;

  const signOpts = {
    height: style.signHeight,
    fontSize: 96,
    weight: 700,
    letterSpacing: 4,
    padX: 34,
    padY: 30,
    background: '#121a2f',
    color: '#fff1d6',
    accent: line.color,
    border: line.glowColor,
    glow: 12,
    glowColor: line.glowColor,
    brightness: 1.12,
    doubleSided: true,
    name: `station-sign-${stop.id}`,
  };
  const plane = makeTextPlane(stop.name, signOpts);
  const origW = plane.geometry.parameters.width;
  const origH = plane.geometry.parameters.height;
  const allowedPlaneW = Math.max(2.4, best.feasible - 0.3);
  const scale = origW > allowedPlaneW ? allowedPlaneW / origW : 1;
  plane.scale.setScalar(scale);
  const w = origW * scale;
  const h = origH * scale;

  const yaw = Math.atan2(best.dx, best.dz);
  const boardW = w + 0.3;
  const boardH = h + 0.26;
  const boardCenterY = isMetro
    ? best.baseY + 3.68 + h * 0.5
    : best.baseY + ROOF_TOP_OFFSET + 0.34 + boardH * 0.5;

  plane.position.set(best.cx, boardCenterY, best.cz);
  plane.rotation.set(0, yaw, 0);
  group.add(plane);

  // Matching text on the rear face of the board so signs stay readable from every
  // orbit and chase-camera direction (never a blank black rectangle).
  const backPlane = new THREE.Mesh(plane.geometry, plane.material);
  backPlane.name = `station-sign-${stop.id}-back`;
  backPlane.position.set(best.cx - best.dx * 0.17, boardCenterY, best.cz - best.dz * 0.17);
  backPlane.rotation.set(0, yaw + Math.PI, 0);
  backPlane.renderOrder = plane.renderOrder;
  group.add(backPlane);

  // Backing board: its front face sits 1cm behind the text plane.
  const backX = best.cx - best.dx * 0.08;
  const backZ = best.cz - best.dz * 0.08;
  const qYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
  lit.addOrientedBox(
    [backX, boardCenterY, backZ],
    [boardW, boardH, 0.14],
    '#12182b',
    qYaw,
    { topColor: line.color, jitter: 0.02, seed: 211 },
  );

  if (isMetro) {
    // Cantilever gantry: a beam across the corridor, two posts on the platform,
    // a central riser under the board, and two small end lamps.
    const beamLateralCenter = 0.1;
    const beamInner = -3.75;
    const beamOuter = 3.94;
    const beamW = beamOuter - beamInner;
    addPathBox(
      lit,
      path,
      stop.s,
      beamLateralCenter,
      3.44,
      beamW,
      0.18,
      0.22,
      '#2a304e',
      { topColor: line.color, jitter: 0.02, seed: 221 },
    );
    // central riser connecting beam to sign backing
    addPathBox(
      lit,
      path,
      stop.s,
      0.1,
      3.53,
      0.62,
      0.36,
      0.34,
      '#20253f',
      { jitter: 0.02, seed: 223 },
    );
    // posts on the platform, rising through the canopy to the beam
    for (const bAbs of [3.3, 3.86]) {
      const postBottom = PLATFORM_TOP;
      const postTop = best.baseY + 3.35;
      const trackYNow = best.baseY;
      const height = postTop - (trackYNow + postBottom);
      addPathBoxWorldY(
        lit,
        path,
        stop.s,
        side * bAbs,
        trackYNow + postBottom + height * 0.5,
        0.15,
        height,
        0.16,
        '#242a45',
        { topColor: '#4a537c', jitter: 0.02, seed: 227 },
      );
    }
    // small hanging warm lamps at the beam ends
    for (const bAbs of [-3.4, 3.6]) {
      addPathBox(
        glowBatch,
        path,
        stop.s,
        bAbs,
        3.28,
        0.14,
        0.1,
        0.22,
        glow('#ffe0a8', 2.0),
      );
    }
  } else {
    // T-mount on the canopy roof: a central post under the board centre plus a
    // crossbar that carries the backing.
    const mountY = best.baseY + ROOF_TOP_OFFSET;
    path.sampleFrame(best.sSign, _pos, _quat);
    _right.set(1, 0, 0).applyQuaternion(_quat);
    const postX = _pos.x + _right.x * side * best.bAbs;
    const postZ = _pos.z + _right.z * side * best.bAbs;
    lit.addOrientedBox(
      [postX, mountY + 0.11, postZ],
      [0.16, 0.24, 0.16],
      '#1d223a',
      null,
      { jitter: 0.02, seed: 231 },
    );
    lit.addOrientedBox(
      [best.cx - best.dx * 0.08, boardCenterY - boardH * 0.5 - 0.06, best.cz - best.dz * 0.08],
      [Math.max(1.4, w * 0.76), 0.12, 0.14],
      '#232946',
      qYaw,
      { topColor: line.color, jitter: 0.02, seed: 233 },
    );
  }

  return plane;
}

export function buildStations(line, path, litBatch, glowBatch, group) {
  const style = STYLE[line.id] ?? STYLE.cloudline;
  const isMetro = style.concretePiers;
  const trackY = isMetro ? line.trackY : (path.sampleFrame(0, _pos, _quat), _pos.y);
  const signs = [];
  let boxesBefore = litBatch.boxCount + glowBatch.boxCount;

  for (const stop of path.stops) {
    const side = STATION_SIDE[stop.id] ?? 1;
    const rect = isMetro ? null : rectForStop(stop);
    let span;
    if (isMetro) {
      span = [-13.5, 4.5];
    } else if (rect) {
      span = findCloudlineSpan(path, stop, side, style, rect);
    } else {
      span = [-8, 4];
    }
    const spans = [span];
    buildPlatformFloor(line, path, stop, side, style, span, litBatch, glowBatch);
    buildSupports(line, path, stop, side, style, span, litBatch, glowBatch, trackY);
    buildCanopy(line, path, stop, side, style, span, litBatch, glowBatch);
    buildFurniture(line, path, stop, side, style, span, litBatch, glowBatch);
    const sign = makeStationSign(line, stop, style, side, spans, path, litBatch, glowBatch, group);
    if (sign) signs.push(sign);
  }

  return {
    signs,
    boxes: litBatch.boxCount + glowBatch.boxCount - boxesBefore,
  };
}
