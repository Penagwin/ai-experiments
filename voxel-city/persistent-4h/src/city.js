// City layout, station architecture, rim village, parks and street furniture.
import * as THREE from 'three';
import { PAL, THEMES } from './palette.js';
import { lin, mixHex } from './builder.js';
import {
  addTree, addAntenna, addRoofGarden, pavilion, towerClassic, towerGlass, towerPagoda,
  observatory, twinTowers, townhouse, facadeWindows, facadeWindowsAll, windowGlow, shadeCol,
  pushCtx, popCtx, pushMatrixCtx, addPyramidRoof, addPilasters,
} from './architecture.js';
import { buildSpire, SPIRE } from './spire.js';
import { PLATFORM_OFFSET, makeFrame } from './rail.js';
import { surfaceAt, isInsideIsland, radiusAt, TERRAIN } from './terrain.js';
import { mulberry32, randRange, pick, clamp, lerp, TAU, mod } from './noise.js';

const UP = new THREE.Vector3(0, 1, 0);

// ---------------------------------------------------------------------------
// Tiny 5x7 voxel font for station signs
// ---------------------------------------------------------------------------
const FONT = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['111', '010', '010', '010', '010', '010', '111'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  ' ': ['000', '000', '000', '000', '000', '000', '000'],
};

function addVoxelText(ctx, text, cx, cy, z, opts = {}) {
  const px = opts.px ?? 0.22;
  const gap = 1.15; // extra columns between glyphs (in px units)
  const depth = opts.depth ?? 0.2;
  const color = opts.color ?? [3.0, 2.0, 0.84];
  const dir = opts.dir ?? 1;
  let cols = 0;
  for (const ch of text) cols += ((FONT[ch] || FONT[' '])[0].length) + gap;
  cols -= gap;
  let cur = -cols * px * 0.5;
  for (const ch of text) {
    const glyph = FONT[ch] || FONT[' '];
    const gw = glyph[0].length;
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < gw; c++) {
        if (glyph[r][c] !== '1') continue;
        let gx = cur + (c + 0.5) * px;
        const x = dir > 0 ? cx + gx : cx - gx;
        const y = cy + (3 - r) * px;
        const cc = [color[0] * (0.92 + 0.08 * ((r + c) % 2)), color[1] * (0.94 + 0.06 * ((r + c) % 2)), color[2]];
        ctx.emissive.box(x, y, z, px * 0.86, px * 0.86, depth, cc, { skipBottom: false, skipTop: false });
      }
    }
    cur += (gw + gap) * px;
  }
}

// ---------------------------------------------------------------------------
// Small static clock dial for the station tower
// ---------------------------------------------------------------------------
function addMiniClock(ctx, axis, dir, cx, cy, cz, halfAlong, halfAcross, s = 1) {
  // axis 'z': face normal ±Z, centered at (cx, cy, cz), plaque sits at cz+dir*off
  const { matte, metal, emissive } = ctx;
  const gold = PAL.gold;
  const ivory = [2.0, 1.88, 1.5];
  const dark = [0.035, 0.04, 0.075];
  const off = 0.04;
  if (axis === 'z') {
    const z = cz + dir * off;
    matte.box(cx, cy, z, 1.72 * s, 1.72 * s, 0.2, 0x23626e, { skipBottom: false });
    metal.box(cx, cy + 0.84 * s, z + dir * 0.11, 1.84 * s, 0.13 * s, 0.15, gold, { skipBottom: false });
    metal.box(cx, cy - 0.84 * s, z + dir * 0.11, 1.84 * s, 0.13 * s, 0.15, gold, { skipBottom: false });
    metal.box(cx + 0.84 * s, cy, z + dir * 0.11, 0.13 * s, 1.76 * s, 0.15, gold, { skipBottom: false });
    metal.box(cx - 0.84 * s, cy, z + dir * 0.11, 0.13 * s, 1.76 * s, 0.15, gold, { skipBottom: false });
    emissive.box(cx, cy, z + dir * 0.14, 1.3 * s, 0.66 * s, 0.05, ivory);
    emissive.box(cx, cy, z + dir * 0.16, 0.66 * s, 1.3 * s, 0.05, [1.95, 1.82, 1.44]);
    emissive.box(cx, cy, z + dir * 0.18, 0.96 * s, 0.96 * s, 0.05, [2.05, 1.93, 1.54]);
    // static hands: 10:09-ish
    emissive.box(cx, cy + 0.3 * s, z + dir * 0.22, 0.08 * s, 0.62 * s, 0.04, dark);
    emissive.box(cx + 0.22 * s, cy + 0.12 * s, z + dir * 0.22, 0.48 * s, 0.09 * s, 0.04, dark);
    emissive.box(cx, cy, z + dir * 0.23, 0.16 * s, 0.16 * s, 0.05, dark);
  } else {
    const x = cx + dir * off;
    matte.box(x, cy, cz, 0.2, 1.72 * s, 1.72 * s, 0x23626e, { skipBottom: false });
    metal.box(x + dir * 0.11, cy + 0.84 * s, cz, 0.15, 0.13 * s, 1.84 * s, gold, { skipBottom: false });
    metal.box(x + dir * 0.11, cy - 0.84 * s, cz, 0.15, 0.13 * s, 1.84 * s, gold, { skipBottom: false });
    metal.box(x + dir * 0.11, cy, cz + 0.84 * s, 0.15, 1.76 * s, 0.13 * s, gold, { skipBottom: false });
    metal.box(x + dir * 0.11, cy, cz - 0.84 * s, 0.15, 1.76 * s, 0.13 * s, gold, { skipBottom: false });
    emissive.box(x + dir * 0.14, cy, cz, 0.05, 0.66 * s, 1.3 * s, ivory);
    emissive.box(x + dir * 0.16, cy, cz, 0.05, 1.3 * s, 0.66 * s, [1.95, 1.82, 1.44]);
    emissive.box(x + dir * 0.18, cy, cz, 0.05, 0.96 * s, 0.96 * s, [2.05, 1.93, 1.54]);
    emissive.box(x + dir * 0.22, cy + 0.3 * s, cz, 0.04, 0.62 * s, 0.08 * s, dark);
    emissive.box(x + dir * 0.22, cy + 0.12 * s, cz + 0.22 * s, 0.04, 0.09 * s, 0.48 * s, dark);
    emissive.box(x + dir * 0.23, cy, cz, 0.05, 0.16 * s, 0.16 * s, dark);
  }
}

function addPerson(ctx, rand, x, y, z, coat, accent = 0x2f3344, hat = true) {
  const { matte } = ctx;
  matte.box(x, y + 0.22, z, 0.36, 0.44, 0.28, 0x2a2f44, { skipBottom: false });
  matte.box(x, y + 0.74, z, 0.46, 0.62, 0.34, coat, { skipBottom: false });
  matte.box(x, y + 1.2, z, 0.3, 0.3, 0.3, pick(rand, [0xe8b58f, 0xc98e6b, 0xf0c6a4, 0x9a6a50]), { skipBottom: false });
  matte.box(x, y + 1.42, z, 0.34, 0.14, 0.34, accent, { skipBottom: false });
  if (hat) matte.box(x, y + 1.52, z, 0.24, 0.12, 0.24, 0x2a2f44, { skipBottom: false });
}

function addLampPost(ctx, x, y, z, h = 3.8, lanternCol = [2.7, 1.85, 0.82], yaw = 0) {
  const { matte, metal, emissive } = ctx;
  metal.box(x, y + 0.18, z, 0.46, 0.36, 0.46, PAL.tealDeep, { skipBottom: false });
  metal.box(x, y + h * 0.5, z, 0.16, h, 0.16, PAL.tealDeep, { skipBottom: false });
  metal.box(x, y + 1.15, z, 0.26, 0.18, 0.26, PAL.gold, { skipBottom: false });
  metal.box(x, y + h - 0.35, z, 0.74, 0.12, 0.74, PAL.tealDeep, { skipBottom: false });
  metal.box(x, y + h - 0.2, z, 0.9, 0.1, 0.9, PAL.gold, { skipBottom: false });
  emissive.box(x, y + h + 0.14, z, 0.46, 0.56, 0.46, lanternCol, { skipBottom: false });
  metal.box(x, y + h + 0.5, z, 0.62, 0.13, 0.62, PAL.tealDeep, { skipBottom: false });
  matte.box(x, y + h + 0.66, z, 0.34, 0.26, 0.34, PAL.teal, { skipBottom: false });
}

function stationBasis(loop) {
  const f = loop.sample(loop.stationS, makeFrame());
  const tH = new THREE.Vector3(f.tan.x, 0, f.tan.z).normalize();
  const sH = new THREE.Vector3().crossVectors(UP, tH).normalize();
  return new THREE.Matrix4().makeBasis(sH, UP, tH).setPosition(f.pos);
}

// ---------------------------------------------------------------------------
// Stations
// ---------------------------------------------------------------------------
function buildStation(ctx, rand, theme, loop, opts) {
  const { matte, metal, glass, emissive } = ctx;
  const f = loop.sample(loop.stationS, makeFrame());
  const groundY = surfaceAt(f.pos.x, f.pos.z) ?? 0;
  const groundRel = groundY - f.pos.y;
  const M = stationBasis(loop);
  const big = opts.big !== false;
  const HALF = opts.halfLen ?? (big ? 7.4 : 5.2);
  const PY = PLATFORM_OFFSET;
  const SPAN = big ? 4.35 : 3.85;
  const EAVE = PY + (big ? 3.9 : 3.2);
  const RIDGE = EAVE + (big ? 1.62 : 1.22);
  const signBoardY = RIDGE + (big ? 1.12 : 0.95);
  const signZ = HALF + 0.42;

  pushMatrixCtx(ctx, M);

  // --- platforms ---
  for (const sx of [-1, 1]) {
    matte.box(sx * 2.72, PY - 0.28, 0, 2.38, 0.56, 2 * HALF, 0xd9c39f, { skipBottom: false });
    matte.box(sx * 2.72, PY + 0.015, 0, 2.2, 0.05, 2 * HALF - 0.3, 0xe6d2ae, { skipBottom: false });
    metal.box(sx * 1.56, PY - 0.02, 0, 0.16, 0.14, 2 * HALF, PAL.gold, { skipBottom: false });
    matte.box(sx * 3.93, PY - 0.22, 0, 0.14, 0.66, 2 * HALF, PAL.tealDeep, { skipBottom: false });
    metal.box(sx * 3.93, PY + 0.13, 0, 0.2, 0.1, 2 * HALF, PAL.gold, { skipBottom: false });
    // paving seams
    for (let z = -HALF + 1.4; z < HALF; z += 2.1) {
      matte.box(sx * 2.72, PY + 0.045, z, 2.12, 0.02, 0.1, 0xcbb48f, { skipBottom: false });
    }
    // end barriers
    for (const e of [-1, 1]) {
      matte.box(sx * 2.72, PY - 0.75, e * (HALF + 0.1), 2.5, 0.7, 0.28, PAL.tealDeep, { skipBottom: false });
      metal.box(sx * 2.72, PY + 0.42, e * (HALF - 0.16), 2.2, 0.12, 0.12, PAL.gold, { skipBottom: false });
      metal.box(sx * 1.72, PY + 0.15, e * (HALF - 0.16), 0.14, 0.72, 0.14, PAL.tealDeep, { skipBottom: false });
    }
    // outer railing
    const railLen = 2 * HALF - 1.2;
    const nPosts = Math.max(4, Math.round(railLen / 1.25));
    for (let i = 0; i <= nPosts; i++) {
      const z = -railLen * 0.5 + (i / nPosts) * railLen;
      metal.box(sx * 3.8, PY + 0.42, z, 0.12, 0.8, 0.12, PAL.tealDeep, { skipBottom: false });
    }
    metal.box(sx * 3.8, PY + 0.85, 0, 0.14, 0.13, railLen, PAL.gold, { skipBottom: false });
  }

  // --- tall supporting columns down to the ground ---
  const colZs = [-HALF + 0.9, -HALF * 0.34, HALF * 0.34, HALF - 0.9];
  for (const sx of [-1, 1]) {
    for (const z of colZs) {
      const cx = sx * 3.95;
      if (cx > 4.2 && Math.abs(z) < 1.4) continue; // clock tower occupies this slot on +X
      const top = PY - 0.55;
      const h = top - groundRel;
      matte.box(cx, groundRel + 0.45, z, 1.55, 0.9, 1.55, 0xc9b18b, { skipBottom: false });
      matte.box(cx, groundRel + (h + 0.9) * 0.5, z, 1.05, h - 0.9, 1.05, 0xe4cea9, { skipBottom: false });
      matte.box(cx, groundRel + 4.2, z, 1.28, 0.32, 1.28, PAL.teal, { skipBottom: false });
      matte.box(cx, top - 2.2, z, 1.28, 0.3, 1.28, PAL.teal, { skipBottom: false });
      matte.box(cx, top - 0.36, z, 1.65, 0.34, 1.65, PAL.teal, { skipBottom: false });
      metal.box(cx, top - 0.12, z, 1.95, 0.2, 1.95, PAL.gold, { skipBottom: false });
      // step ladder brackets supporting the platform
      matte.box(sx * 3.1, PY - 0.82, z, 1.9, 0.3, 0.62, PAL.tealDeep, { skipBottom: false });
      matte.box(sx * 2.2, PY - 0.62, z, 0.9, 0.26, 0.56, PAL.tealDeep, { skipBottom: false });
    }
  }

  // --- canopy posts, glass roof and ribs ---
  const postXs = SPAN - 0.55;
  const nPostsZ = big ? 5 : 4;
  const postZs = [];
  for (let i = 0; i < nPostsZ; i++) postZs.push(lerp(-(HALF - 1.0), HALF - 1.0, i / (nPostsZ - 1)));
  for (const sx of [-1, 1]) {
    for (const z of postZs) {
      const px = sx * postXs;
      metal.box(px, PY + (EAVE - PY) * 0.5, z, 0.27, EAVE - PY, 0.27, 0x1e515e, { skipBottom: false });
      metal.box(px, PY + 0.22, z, 0.46, 0.3, 0.46, PAL.gold, { skipBottom: false });
      metal.box(px, EAVE - 0.18, z, 0.48, 0.26, 0.48, PAL.brass, { skipBottom: false });
      metal.box(px-sx*0.3, EAVE-0.8, z, 0.72, 0.16, 0.18, PAL.tealDeep, { skipBottom: false });
      metal.box(px-sx*0.52, EAVE-1.25, z, 0.22, 0.95, 0.16, PAL.tealDeep, { skipBottom: false });
    }
  }
  const roofLen = 2 * HALF + 0.55;
  const rise = RIDGE - EAVE;
  const slopeLen = Math.hypot(SPAN, rise) + 0.16;
  const angle = Math.atan2(rise, SPAN);
  for (const sx of [-1, 1]) {
    const cx = sx * SPAN * 0.5, cy = (EAVE + RIDGE) * 0.5;
    pushCtx(ctx, cx, cy, 0, 0, 0, -sx * angle);
    glass.box(0, 0, 0, slopeLen, 0.15, roofLen, 0x3b879d, { skipBottom: false });
    // ribs running across the slope
    const nRibs = Math.round(roofLen / 1.85);
    for (let i = 0; i <= nRibs; i++) {
      const z = -roofLen * 0.5 + (i / nRibs) * roofLen;
      metal.box(0, 0.14, z, slopeLen + 0.05, 0.13, 0.16, PAL.brass, { skipBottom: false });
    }
    // longitudinal purlins
    metal.box(slopeLen * 0.5 - 0.1, 0.09, 0, 0.2, 0.22, roofLen + 0.04, PAL.tealDeep, { skipBottom: false });
    metal.box(-slopeLen * 0.5 + 0.1, 0.09, 0, 0.2, 0.22, roofLen + 0.04, PAL.gold, { skipBottom: false });
    popCtx(ctx);
  }
  // ridge & eaves
  matte.box(0, RIDGE + 0.16, 0, 0.5, 0.22, roofLen + 0.12, PAL.tealDeep, { skipBottom: false });
  metal.box(0, RIDGE + 0.33, 0, 0.3, 0.2, roofLen + 0.2, PAL.gold, { skipBottom: false });
  for (const sx of [-1, 1]) {
    matte.box(sx * (SPAN + 0.08), EAVE + 0.06, 0, 0.28, 0.3, roofLen + 0.15, PAL.tealDeep, { skipBottom: false });
    metal.box(sx * (SPAN + 0.08), EAVE + 0.24, 0, 0.36, 0.08, roofLen + 0.2, PAL.gold, { skipBottom: false });
  }
  // gable truss rods at both ends
  for (const e of [-1, 1]) {
    const z = e * (HALF + 0.1);
    for (const sx of [-1, 1]) {
      metal.box(sx * 2.1, (EAVE + RIDGE) * 0.5, z, 0.16, rise + 0.9, 0.16, PAL.tealDeep, { skipBottom: false });
      metal.box(sx * 3.8, EAVE - 0.38, z, 0.15, 0.76, 0.15, PAL.tealDeep, { skipBottom: false });
    }
    metal.box(0, EAVE + 0.15, z, 7.9, 0.16, 0.16, PAL.tealDeep, { skipBottom: false });
  }

  // --- hanging lanterns ---
  const lanternZs = [];
  for (let z = -HALF + 1.7; z <= HALF - 1.3; z += big ? 2.15 : 1.85) lanternZs.push(z);
  for (const z of lanternZs) {
    metal.box(0, RIDGE - 0.52, z, 0.08, 0.75, 0.08, PAL.railSteel, { skipBottom: false });
    metal.box(0, RIDGE - 0.93, z, 0.42, 0.12, 0.42, PAL.brass, { skipBottom: false });
    emissive.box(0, RIDGE - 1.22, z, 0.34, 0.44, 0.34, [2.75, 1.88, 0.82], { skipBottom: false });
    metal.box(0, RIDGE - 1.48, z, 0.12, 0.14, 0.12, PAL.brass, { skipBottom: false });
  }
  for (const sx of [-1, 1]) {
    for (let z = -HALF + 2.7; z <= HALF - 2.2; z += big ? 3.3 : 2.8) {
      const roofY = RIDGE - (rise / SPAN) * Math.abs(sx * 2.45);
      metal.box(sx * 2.45, roofY - 0.34, z, 0.08, 0.55, 0.08, PAL.railSteel, { skipBottom: false });
      emissive.box(sx * 2.45, roofY - 0.72, z, 0.28, 0.36, 0.28, [2.5, 1.72, 0.76], { skipBottom: false });
    }
  }

  // --- benches, luggage & people ---
  for (const sx of [-1, 1]) {
    const bz = (sx > 0 ? 1 : -1) * HALF * 0.48;
    matte.box(sx * 2.95, PY + 0.42, bz, 0.55, 0.13, 1.7, 0x8e664a, { skipBottom: false });
    matte.box(sx * 3.22, PY + 0.76, bz, 0.14, 0.55, 1.7, 0x8e664a, { skipBottom: false });
    for (const dz of [-0.62, 0.62]) metal.box(sx * 2.95, PY + 0.2, bz + dz, 0.46, 0.4, 0.12, PAL.railSteel, { skipBottom: false });
  }
  const coatCols = [0xb54a48, 0x27707c, 0xe9d2a8, 0x2f3a5e, 0x7a4f7a, 0xd8845f, 0x4f8a68, 0xe8c26a];
  const nPeople = big ? 11 : 6;
  for (let i = 0; i < nPeople; i++) {
    const sx = rand() < 0.5 ? -1 : 1;
    const z = randRange(rand, -HALF + 1.2, HALF - 1.6);
    if (Math.abs(z - (sx > 0 ? 1 : -1) * HALF * 0.48) < 1.1) continue;
    const x = sx * randRange(rand, 2.1, 3.35);
    addPerson(ctx, rand, x, PY + 0.04, z, pick(rand, coatCols), pick(rand, [0x2a2f44, 0x7a3a3a, 0x2b6a74, 0xd9b46a]), rand() < 0.65);
    if (rand() < 0.45) {
      matte.box(x + sx * 0.42, PY + 0.4, z + 0.1, 0.34, 0.62, 0.24, pick(rand, [0x8a5a3c, 0x345c70, 0xc7a05a]), { skipBottom: false });
      metal.box(x + sx * 0.42, PY + 0.74, z + 0.1, 0.22, 0.08, 0.08, PAL.railSteel, { skipBottom: false });
    }
  }

  // --- sign boards at both ends ---
  const signW = big ? 10.6 : 9.8, signH = big ? 1.9 : 1.62;
  for (const e of [-1, 1]) {
    const zc = e * signZ;
    matte.box(0, signBoardY, zc, signW, signH, 0.28, 0x173f4c, { skipBottom: false });
    for (const s of [-1, 1]) {
      metal.box(0, signBoardY + s * (signH * 0.5 + 0.06), zc, signW + 0.24, 0.13, 0.34, PAL.gold, { skipBottom: false });
      metal.box(s * (signW * 0.5 + 0.06), signBoardY, zc, 0.13, signH + 0.2, 0.34, PAL.gold, { skipBottom: false });
      metal.box(s * (signW * 0.5 - 0.55), (EAVE + signBoardY - signH * 0.5) * 0.5, zc - e * 0.05, 0.2, signBoardY - signH * 0.5 - EAVE, 0.2, PAL.tealDeep, { skipBottom: false });
    }
    // decorative end caps
    metal.box(0, signBoardY, zc + e * 0.15, 0.36, 0.36, 0.12, PAL.brightGold, { skipBottom: false });
    addVoxelText(ctx, opts.name, 0, signBoardY - 0.03, zc + e * 0.25, {
      px: opts.px ?? (big ? 0.215 : 0.168), depth: 0.2, dir: e, color: [3.15, 2.08, 0.88],
    });
  }

  // --- clock tower on the outer (+X) side ---
  const cx = opts.clockX ?? (big ? 5.25 : 4.8);
  const shaftTop = opts.shaftTop ?? (big ? 8.3 : 5.2);
  const houseH = big ? 2.35 : 2.05;
  const houseY = shaftTop + 0.4 + houseH * 0.5;
  const houseW = big ? 2.75 : 2.45, houseD = big ? 2.15 : 1.95;
  const shaftBottom = groundRel - 1.5;
  const shaftH = shaftTop - shaftBottom;
  // shaft
  matte.box(cx, shaftBottom + shaftH * 0.5, 0, 1.6, shaftH, 1.6, 0xe6cfa8, { skipBottom: false });
  matte.box(cx, groundRel + 0.55, 0, 2.15, 1.1, 2.15, 0xc7af89, { skipBottom: false });
  for (let yy = groundRel + 4.0; yy < shaftTop - 1.0; yy += 3.4) {
    matte.box(cx, yy, 0, 1.84, 0.32, 1.84, PAL.teal, { skipBottom: false });
    metal.box(cx, yy + 0.2, 0, 1.9, 0.08, 1.9, PAL.gold, { skipBottom: false });
  }
  // tiny tall windows in the shaft
  const rowsShaft = Math.max(1, Math.floor((shaftTop - (groundRel + 3.5)) / 3.2));
  facadeWindowsAll(ctx, rand, 1.6, 1.6, groundRel + 3.2, shaftTop - 0.5, {
    cols: 1, rows: rowsShaft, marginX: 0.42, marginY: 0.25, winWFrac: 0.42, winHFrac: 0.58, litProb: 0.85, cx, cz: 0, maxWW: 0.42, maxWH: 1.3, cool: 0.08,
  });
  // collar & clock house
  matte.box(cx, shaftTop + 0.08, 0, 2.3, 0.36, 2.3, PAL.teal, { skipBottom: false });
  metal.box(cx, shaftTop + 0.3, 0, 2.42, 0.1, 2.42, PAL.gold, { skipBottom: false });
  matte.box(cx, houseY, 0, houseW, houseH, houseD, 0xf3e1bf, { skipBottom: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    matte.box(cx + sx * (houseW * 0.5 - 0.04), houseY, sz * (houseD * 0.5 - 0.04), 0.34, houseH, 0.34, PAL.teal, { skipBottom: false });
  }
  addMiniClock(ctx, 'z', 1, cx, houseY, houseD * 0.5, 0, 0, big ? 1.05 : 0.92);
  addMiniClock(ctx, 'z', -1, cx, houseY, -houseD * 0.5, 0, 0, big ? 1.05 : 0.92);
  addMiniClock(ctx, 'x', 1, cx + houseW * 0.5, houseY, 0, 0, 0, big ? 1.05 : 0.92);
  matte.box(cx, houseY + houseH * 0.5 + 0.12, 0, houseW + 0.42, 0.3, houseD + 0.42, PAL.teal, { skipBottom: false });
  metal.box(cx, houseY + houseH * 0.5 + 0.32, 0, houseW + 0.54, 0.1, houseD + 0.54, PAL.gold, { skipBottom: false });
  addPyramidRoof(ctx, rand, cx, houseY + houseH * 0.5 + 0.38, 0, houseW + 0.25, houseD + 0.25, theme.roof, PAL.gold, {
    steps: 4, stepH: big ? 0.5 : 0.44, shrink: 0.25, finial: big ? 2.2 : 1.7,
  });

  popCtx(ctx);
}

// ---------------------------------------------------------------------------
// Main city builder
// ---------------------------------------------------------------------------
export function buildCity(ctx, loops) {
  const rand = mulberry32(20261220);
  const placed = []; // core buildings
  const rimPlaced = []; // rim houses
  const treeSpots = [];

  // central landmark
  buildSpire(ctx, mulberry32(777));

  // stations
  const stationMeta = {
    inner: { name: 'AURELIA', big: true, halfLen: 7.4, px: 0.212, clockX: 5.3, shaftTop: 8.35 },
    outer: { name: 'CLOUDLINE', big: false, halfLen: 5.2, px: 0.162, clockX: 4.85, shaftTop: 5.25 },
  };
  const stationTheme = { wall: 0xf3e0bd, wall2: 0xe3c9a2, trim: PAL.teal, accent: PAL.gold, roof: 0x2f8c83, base: 0xd8bf97, awning: PAL.teal };
  for (const loop of loops) {
    buildStation(ctx, mulberry32(loop.name === 'inner' ? 301 : 302), loop.name === 'inner' ? THEMES[0] : THEMES[3], loop, stationMeta[loop.name]);
  }

  // exclusion zones
  const stationExcl = loops.map((l) => ({ x: l.stationPos.x, z: l.stationPos.z, r: l.name === 'inner' ? 8.8 : 7.0 }));

  function railFree(x, z, rad, extra = 0.6) {
    for (const l of loops) {
      if (l.distanceXZ(x, z) < rad + 2.35 + extra) return false;
    }
    return true;
  }
  function coreFree(x, z, rad, gap = 0.8, ignoreStation = false) {
    if (Math.hypot(x, z) < rad + 13.65) return false;
    if (!railFree(x, z, rad)) return false;
    if (!ignoreStation) {
      for (const s of stationExcl) if (Math.hypot(x - s.x, z - s.z) < rad + s.r) return false;
    }
    for (const p of placed) if (Math.hypot(x - p.x, z - p.z) < rad + p.rad + gap) return false;
    return true;
  }

  function placeHero(kind, theta, r, opts) {
    const x = Math.cos(theta) * r, z = Math.sin(theta) * r;
    let w = opts.w ?? 6.6, d = opts.d ?? 6.6;
    let rad;
    if (kind === 'twin') rad = 6.35;
    else if (kind === 'glass') rad = Math.hypot(w, d) * 0.5 + 0.25;
    else if (kind === 'observatory') rad = Math.hypot(w, d) * 0.5 + 0.3;
    else if (kind === 'pagoda') rad = Math.hypot(w, d) * 0.5 + 0.25;
    else rad = Math.hypot(w, d) * 0.5 + 0.2;
    if (!coreFree(x, z, rad, 0.55)) {
      console.warn(`[city] hero ${kind} at theta=${theta} r=${r} rejected`);
      return false;
    }
    const yaw = Math.atan2(-x, -z) + (opts.yawJitter ?? 0);
    const theme = THEMES[opts.theme ?? 0];
    const o = { ...opts, x, z, y0: 0, yaw, litProb: opts.litProb ?? 0.46 + rand() * 0.16 };
    if (kind === 'twin') twinTowers(ctx, rand, theme, o);
    else if (kind === 'glass') towerGlass(ctx, rand, theme, o);
    else if (kind === 'pagoda') towerPagoda(ctx, rand, theme, o);
    else if (kind === 'observatory') observatory(ctx, rand, theme, o);
    else towerClassic(ctx, rand, theme, o);
    placed.push({ x, z, rad, kind, r, theta });
    return true;
  }

  // Glass palette variations
  const glassA = { main: 0x2a6a86, light: 0x4d9db3, frame: PAL.brass };
  const glassB = { main: 0x245f7c, light: 0x458fa8, frame: 0xe8b464 };

  // hand-placed landmarks
  const heroDefs = [
    ['glass', 0.28, 33.6, { h: 43, w: 6.4, d: 6.4, theme: 4, glass: glassA, roofStyle: 'spire' }],
    ['twin', 0.88, 31.8, { h: 33, theme: 1, glass: glassB }],
    ['classic', 1.47, 32.6, { h: 32, w: 6.8, d: 6.4, theme: 5, roofStyle: 'ziggurat' }],
    ['pagoda', 2.05, 31.0, { h: 31, w: 6.3, d: 6.3, tiers: 6, theme: 2, roofCol: 0x2f8c83 }],
    ['classic', 2.64, 32.8, { h: 39, w: 6.5, d: 6.5, theme: 6, roofStyle: 'spire', tallSpire: true }],
    ['classic', 3.24, 32.2, { h: 34, w: 6.3, d: 6.3, theme: 3, roofStyle: 'dome' }],
    ['pagoda', 3.84, 31.2, { h: 27, w: 5.9, d: 5.9, tiers: 5, theme: 7, roofCol: 0xb85a44 }],
    ['classic', 4.42, 32.4, { h: 31, w: 6.2, d: 6.2, theme: 0, roofStyle: 'turrets' }],
    ['observatory', 4.96, 32.0, { w: 7.5, d: 7.5, theme: 1, roofCol: 0x3b9389 }],
    ['glass', 5.47, 32.6, { h: 35, w: 5.8, d: 5.8, theme: 8, glass: glassB, roofStyle: 'needle' }],
    ['classic', 5.98, 31.8, { h: 28, w: 5.8, d: 5.8, theme: 9, roofStyle: 'garden' }],
  ];
  for (const [kind, theta, r, opts] of heroDefs) placeHero(kind, theta, r, { ...opts, yawJitter: randRange(rand, -0.06, 0.06) });

  // --- filler buildings: denser toward the inner ring, stepping down outward ---
  let attempts = 0;
  const MAX_FILL = 44;
  let fillCount = 0;
  while (fillCount < MAX_FILL && attempts < 9000) {
    attempts++;
    const theta = rand() * TAU;
    const rr = Math.sqrt(lerp(23.2 * 23.2, 40.0 * 40.0, rand()));
    const x = Math.cos(theta) * rr, z = Math.sin(theta) * rr;
    const t = clamp((rr - 24) / 15, 0, 1);
    const isOuter = t > 0.7;
    const w = randRange(rand, 4.0, 6.0), d = randRange(rand, 3.9, 5.3);
    const rad = Math.hypot(w, d) * 0.5 + 0.2;
    if (rr + rad > 40.4 || rr - rad < 22.8) continue;
    if (!coreFree(x, z, rad, 0.5)) continue;
    const yaw = Math.atan2(-x, -z) + randRange(rand, -0.1, 0.1);
    const themeIdx = Math.floor(rand() * THEMES.length);
    const theme = THEMES[themeIdx];
    const height = clamp(lerp(31, 14, Math.pow(t, 0.9)) + randRange(rand, -5, 6), 10.5, 34);
    const roll = rand();
    let kind = 'classic';
    if (roll < 0.12 && !isOuter) kind = 'glass';
    else if (roll < 0.2 && rr > 28) kind = 'pagoda';
    else if (roll < 0.25 && rr > 30) kind = 'observatory';
    const o = { x, z, y0: 0, yaw, w: kind === 'observatory' ? 7.2 : w, d: kind === 'observatory' ? 7.2 : d, h: height, theme };
    let usedRad = rad;
    if (kind === 'glass') {
      towerGlass(ctx, rand, theme, { ...o, h: Math.max(22, height), w: Math.min(w, 6.2), d: Math.min(d, 6.2), glass: rand() < 0.5 ? glassA : glassB });
    } else if (kind === 'pagoda') {
      towerPagoda(ctx, rand, theme, { ...o, h: Math.max(22, Math.min(height, 30)), tiers: rand() < 0.5 ? 5 : 6, w: Math.min(w, 6.2), d: Math.min(d, 6.2) });
    } else if (kind === 'observatory') {
      usedRad = Math.hypot(7.2, 7.2) * 0.5 + 0.25;
      observatory(ctx, rand, theme, { ...o, w: 7.2, d: 7.2, roofCol: rand() < 0.5 ? 0x3b9389 : 0x4c8f93 });
    } else {
      towerClassic(ctx, rand, theme, { ...o, tallSpire: height > 30 && rand() < 0.3 });
    }
    placed.push({ x, z, rad: usedRad, kind, r: rr, theta });
    fillCount++;
  }

  // --- outer-rim village (small houses on the terraced hills) ---
  attempts = 0;
  while (rimPlaced.length < 22 && attempts < 9000) {
    attempts++;
    const theta = rand() * TAU;
    const rr = randRange(rand, 48.5, 60.5);
    const x = Math.cos(theta) * rr, z = Math.sin(theta) * rr;
    const w = randRange(rand, 4.0, 5.4), d = randRange(rand, 3.9, 5.0), h = randRange(rand, 4.4, 6.8);
    const yaw = Math.atan2(x, z) + randRange(rand, -0.5, 0.5);
    const rad = Math.hypot(w, d) * 0.5 + 0.25;
    if (!railFree(x, z, rad, 1.15)) continue;
    // require flat-ish, fully supported ground under the footprint
    const cs = Math.cos(yaw), sn = Math.sin(yaw);
    const samplePts = [[0, 0], [w * 0.45, d * 0.45], [-w * 0.45, d * 0.45], [w * 0.45, -d * 0.45], [-w * 0.45, -d * 0.45], [w * 0.5, 0], [-w * 0.5, 0], [0, d * 0.5], [0, -d * 0.5]];
    let minY = Infinity, maxY = -Infinity, ok = true;
    for (const [lx, lz] of samplePts) {
      const wx = x + lx * cs + lz * sn, wz = z - lx * sn + lz * cs;
      const sy = surfaceAt(wx, wz);
      if (sy === null) { ok = false; break; }
      minY = Math.min(minY, sy); maxY = Math.max(maxY, sy);
    }
    if (!ok || maxY - minY > 1) continue;
    if (rimPlaced.some((p) => Math.hypot(x - p.x, z - p.z) < rad + p.rad + 1.35)) continue;
    const theme = pick(rand, [THEMES[1], THEMES[2], THEMES[5], THEMES[6], THEMES[7], THEMES[3], THEMES[8], THEMES[14]]);
    townhouse(ctx, rand, theme, { x, z, y0: maxY, yaw, w, d, h, roofCol: rand() < 0.25 ? 0x3a8c84 : theme.roof });
    rimPlaced.push({ x, z, rad, r: rr, kind: 'house' });
  }

  // --- pavilions in leftover plazas ---
  let pavi = 0;
  attempts = 0;
  while (pavi < 3 && attempts < 1200) {
    attempts++;
    const theta = rand() * TAU, rr = randRange(rand, 24, 38);
    const x = Math.cos(theta) * rr, z = Math.sin(theta) * rr;
    if (!coreFree(x, z, 2.35, 1.15)) continue;
    pavilion(ctx, rand, THEMES[Math.floor(rand() * THEMES.length)], { x, z, y0: 0, yaw: Math.atan2(-x, -z), w: 2.8, d: 2.8 });
    placed.push({ x, z, rad: 2.5, kind: 'pavilion', r: rr, theta, noTree: true });
    pavi++;
  }

  // --- trees: rim woodland ---
  function treeOk(x, z, rad = 0.75, rim = true) {
    const sy = surfaceAt(x, z);
    if (sy === null) return null;
    if (!railFree(x, z, 0.4, rim ? 0.9 : 0.35)) return null;
    if (rim) {
      if (!isInsideIsland(x, z, 2.0)) return null;
      if (rimPlaced.some((p) => Math.hypot(x - p.x, z - p.z) < rad + p.rad + 0.75)) return null;
    } else {
      if (placed.some((p) => Math.hypot(x - p.x, z - p.z) < rad + p.rad + 1.0)) return null;
    }
    if (treeSpots.some((p) => Math.hypot(x - p.x, z - p.z) < rad + p.rad + (rim ? 1.0 : 0.85))) return null;
    return sy;
  }
  let rimTrees = 0;
  attempts = 0;
  while (rimTrees < 78 && attempts < 5000) {
    attempts++;
    const theta = rand() * TAU;
    const rr = randRange(rand, 47.5, 62.5);
    const x = Math.cos(theta) * rr, z = Math.sin(theta) * rr;
    const sy = treeOk(x, z, 0.85, true);
    if (sy === null) continue;
    const roll = rand();
    const style = roll < 0.36 ? 'pine' : roll < 0.52 ? 'cypress' : roll < 0.72 ? 'round' : roll < 0.86 ? 'blossom' : roll < 0.94 ? 'autumn' : 'gold';
    addTree(ctx, rand, x, sy + 0.02, z, style, randRange(rand, 0.85, 1.35));
    treeSpots.push({ x, z, rad: 0.9 });
    rimTrees++;
  }
  // --- trees & pocket parks between towers ---
  let coreTrees = 0;
  attempts = 0;
  while (coreTrees < 34 && attempts < 3000) {
    attempts++;
    const theta = rand() * TAU;
    const rr = randRange(rand, 22.5, 38.5);
    const x = Math.cos(theta) * rr, z = Math.sin(theta) * rr;
    // keep clear of station zones as well
    if (stationExcl.some((s) => Math.hypot(x - s.x, z - s.z) < s.r + 0.8)) continue;
    const sy = treeOk(x, z, 0.75, false);
    if (sy === null) continue;
    const roll = rand();
    const style = roll < 0.34 ? 'blossom' : roll < 0.62 ? 'round' : roll < 0.82 ? 'cypress' : 'gold';
    addTree(ctx, rand, x, 0.02, z, style, randRange(rand, 0.72, 0.98));
    treeSpots.push({ x, z, rad: 0.75 });
    coreTrees++;
  }

  // --- plaza lamp ring & a few lamps near pavilions ---
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * TAU + Math.PI / 8;
    const rr = 13.9;
    addLampPost(ctx, Math.cos(a) * rr, 0.02, Math.sin(a) * rr, 3.8);
  }
  for (const p of placed) {
    if (p.kind === 'pavilion') {
      for (const s of [-1, 1]) addLampPost(ctx, p.x + Math.cos(p.theta + s * 0.9) * 3.0, 0.02, p.z + Math.sin(p.theta + s * 0.9) * 3.0, 3.3);
    }
  }
  // lamps along rim houses for cozy paths
  for (const p of rimPlaced) {
    if (rand() < 0.55) {
      const a = rand() * TAU, rr = p.rad + 1.4;
      const x = p.x + Math.cos(a) * rr, z = p.z + Math.sin(a) * rr;
      const sy = surfaceAt(x, z);
      if (sy !== null && isInsideIsland(x, z, 1.2) && railFree(x, z, 0.5, 0.6)) addLampPost(ctx, x, sy, z, 3.0);
    }
  }

  return {
    placed, rimPlaced, treeSpots, loops,
    hero: { x: 0, z: 0, topY: SPIRE.topY },
  };
}

export { stationBasis };
