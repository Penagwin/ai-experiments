// Architecture for AURELIA: the Aether Spire, inner/outer towers, satellite
// districts, rooftop signage, neon, windows and animated accent anchors.

import * as THREE from 'three';
import { glow, resolveRGB, mixColor } from '../core/voxel.js';
import { PALETTE, CAMERA } from '../core/layout.js';
import { hash3, clamp, RNG, TAU } from '../core/utils.js';
import { makeTextPlane } from '../core/sign.js';

// ---------------------------------------------------------------------------
// Palette tables
// ---------------------------------------------------------------------------

const FACADE_INNER = [
  PALETTE.stone,
  PALETTE.slate,
  PALETTE.mauve,
  PALETTE.plum,
  mixColor(PALETTE.stone, PALETTE.cream, 0.36),
  mixColor(PALETTE.slate, PALETTE.mauve, 0.5),
  mixColor(PALETTE.brick, PALETTE.plum, 0.35),
  mixColor(PALETTE.sand, PALETTE.mauve, 0.45),
];
const FACADE_OUTER = [
  mixColor(PALETTE.stone, PALETTE.sand, 0.35),
  PALETTE.slate,
  mixColor(PALETTE.mauve, PALETTE.cream, 0.2),
  mixColor(PALETTE.brick, PALETTE.sand, 0.4),
  mixColor(PALETTE.slate, PALETTE.cream, 0.22),
  PALETTE.plum,
];
const TRIM_INNER = [
  PALETTE.cream,
  PALETTE.sand,
  mixColor(PALETTE.cream, PALETTE.sand, 0.45),
  PALETTE.mauve,
  mixColor(PALETTE.neonCyan, PALETTE.slate, 0.55),
];
const TRIM_OUTER = [
  PALETTE.cream,
  PALETTE.sand,
  mixColor(PALETTE.rust, PALETTE.cream, 0.4),
  PALETTE.stone,
];
const ROOF_INNER = [PALETTE.ink, PALETTE.plum, PALETTE.slate, mixColor(PALETTE.rust, PALETTE.plum, 0.45)];
const ROOF_OUTER = [PALETTE.rust, PALETTE.plum, PALETTE.slate, mixColor(PALETTE.brick, PALETTE.ink, 0.35)];

const FACADE_NEON = [
  PALETTE.plum,
  PALETTE.ink,
  mixColor(PALETTE.plum, PALETTE.mauve, 0.45),
  mixColor(PALETTE.ink, PALETTE.slate, 0.45),
  mixColor(PALETTE.mauve, PALETTE.plum, 0.35),
];
const TRIM_NEON = [PALETTE.cream, mixColor(PALETTE.neonPink, PALETTE.plum, 0.45), mixColor(PALETTE.neonCyan, PALETTE.plum, 0.45), PALETTE.sand];
const ROOF_NEON = [PALETTE.ink, PALETTE.plum, mixColor(PALETTE.plum, PALETTE.slate, 0.4)];

const FACADE_HARBOR = [
  PALETTE.brick,
  mixColor(PALETTE.brick, PALETTE.sand, 0.35),
  PALETTE.rust,
  mixColor(PALETTE.sand, PALETTE.cream, 0.4),
  mixColor(PALETTE.rust, PALETTE.cream, 0.42),
  mixColor(PALETTE.stone, PALETTE.sand, 0.5),
  mixColor(PALETTE.cream, PALETTE.neonCool ?? PALETTE.windowCool, 0.16),
];
const TRIM_HARBOR = [PALETTE.cream, PALETTE.sand, mixColor(PALETTE.ink, PALETTE.rust, 0.4), PALETTE.stone];
const ROOF_HARBOR = [PALETTE.rust, PALETTE.brick, mixColor(PALETTE.slate, PALETTE.rust, 0.35), PALETTE.plum, mixColor(PALETTE.moss, PALETTE.slate, 0.45)];

const FACADE_GARDEN = [
  PALETTE.cream,
  PALETTE.sand,
  mixColor(PALETTE.stone, PALETTE.moss, 0.35),
  mixColor(PALETTE.sand, PALETTE.grass, 0.18),
  mixColor(PALETTE.cream, PALETTE.leaf, 0.2),
  mixColor(PALETTE.brick, PALETTE.sand, 0.55),
  mixColor(PALETTE.sand, PALETTE.rust, 0.25),
];
const TRIM_GARDEN = [PALETTE.rust, PALETTE.plum, PALETTE.moss, PALETTE.cream, mixColor(PALETTE.rust, PALETTE.sand, 0.45)];
const ROOF_GARDEN = [PALETTE.pine, PALETTE.moss, PALETTE.rust, PALETTE.slate, PALETTE.grass];

const DISTRICTS = {
  inner: { facades: FACADE_INNER, trims: TRIM_INNER, roofs: ROOF_INNER },
  outer: { facades: FACADE_OUTER, trims: TRIM_OUTER, roofs: ROOF_OUTER },
  neon: { facades: FACADE_NEON, trims: TRIM_NEON, roofs: ROOF_NEON },
  harbor: { facades: FACADE_HARBOR, trims: TRIM_HARBOR, roofs: ROOF_HARBOR },
  garden: { facades: FACADE_GARDEN, trims: TRIM_GARDEN, roofs: ROOF_GARDEN },
};

// Window (basic HDR) colour options.
const WINDOW_WARM = [
  glow(PALETTE.windowWarm, 0.98),
  glow(PALETTE.windowWarm, 1.18),
  glow('#ffe0a4', 1.08),
  glow('#ffcb7c', 1.26),
  glow('#ffdca0', 0.9),
];
const WINDOW_COOL = [
  glow(PALETTE.windowCool, 0.94),
  glow(PALETTE.windowCool, 1.14),
  glow('#c4f4ff', 1.04),
];
const WINDOW_DARK = [
  resolveRGB(PALETTE.windowDark).map((v) => v * 1.45),
  resolveRGB('#2b3a62').map((v) => v * 1.25),
  resolveRGB('#3a3350').map((v) => v * 1.15),
];
const WINDOW_GLASS = glow('#bff7dd', 0.78);
const WINDOW_GLASS_COOL = glow('#b8f2ff', 0.84);

const NEON_GLOW = {
  cyan: glow(PALETTE.neonCyan, 1.85),
  pink: glow(PALETTE.neonPink, 2.75),
  amber: glow(PALETTE.neonAmber, 2.05),
  violet: glow(PALETTE.neonViolet, 2.9),
  lime: glow(PALETTE.neonLime, 1.7),
  warm: glow(PALETTE.windowWarm, 1.25),
  red: glow('#ff5a4d', 4.2),
  white: glow('#fff1e4', 1.5),
};
const SPIRE_RIB = glow('#ffcc85', 1.35);
const SPIRE_BELT = glow('#ffbf72', 1.35);
const SPIRE_CYAN = glow(PALETTE.neonCyan, 1.5);
const NEON_HEX = [
  { glow: NEON_GLOW.cyan, hex: PALETTE.neonCyan },
  { glow: NEON_GLOW.pink, hex: PALETTE.neonPink },
  { glow: NEON_GLOW.amber, hex: PALETTE.neonAmber },
  { glow: NEON_GLOW.violet, hex: PALETTE.neonViolet },
  { glow: NEON_GLOW.lime, hex: PALETTE.neonLime },
];

const WARN_GLOW = glow('#ff5a4d', 4.2);

const WIN_CFG = {
  inner: { floorH: 2.85, paneH: 1.6, start: 2.35, topPad: 0.55, probe: 0.72, groundY: 0.78, groundH: 1.42 },
  outer: { floorH: 2.7, paneH: 1.5, start: 2.25, topPad: 0.5, probe: 0.68, groundY: 0.74, groundH: 1.38 },
  neon: { floorH: 2.45, paneH: 1.35, start: 2.06, topPad: 0.36, probe: 0.84, groundY: 0.55, groundH: 1.28 },
  harbor: { floorH: 2.4, paneH: 1.3, start: 2.04, topPad: 0.36, probe: 0.74, groundY: 0.55, groundH: 1.28 },
  garden: { floorH: 2.35, paneH: 1.25, start: 1.98, topPad: 0.34, probe: 0.66, groundY: 0.52, groundH: 1.28 },
};

const SIDE_SKIP = [
  { skip: ['-x'], axis: 'x' },
  { skip: ['+x'], axis: 'x' },
  { skip: ['-z'], axis: 'z' },
  { skip: ['+z'], axis: 'z' },
];

const _yAxis = new THREE.Vector3(0, 1, 0);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function topGroup(spec) {
  if (spec.island !== 'central') return 'satellite';
  return spec.district;
}

function recordTop(ctx, spec, top) {
  const g = topGroup(spec);
  if (top > ctx.maxTops[g]) ctx.maxTops[g] = top;
  if (top > spec.capTop + 1e-6) {
    ctx.violations.push(`${spec.id}: geometry top ${top.toFixed(2)} exceeds cap ${spec.capTop}`);
  }
}

/** Building box with hard cap clamping + top tracking. */
function bBox(ctx, spec, batch, x, y, z, w, h, d, color, opts = {}) {
  let hh = h;
  if (spec && y + hh > spec.capTop) hh = spec.capTop - y;
  if (hh <= 0.02) return;
  batch.addBox(x, y, z, w, hh, d, color, opts);
  if (spec) recordTop(ctx, spec, y + hh);
}

function pick(rng, arr) {
  return arr[Math.floor(rng.next() * arr.length) % arr.length];
}

function addPane(ctx, side, cx, cz, w, d, along, yBottom, paneW, paneH, color, seed) {
  const thick = 0.12;
  const out = 0.04;
  const skip = SIDE_SKIP[side].skip;
  let x;
  let z;
  let bw;
  let bd;
  if (side === 0) {
    x = cx + w / 2 + out;
    z = cz + along;
    bw = thick;
    bd = paneW;
  } else if (side === 1) {
    x = cx - w / 2 - out;
    z = cz + along;
    bw = thick;
    bd = paneW;
  } else if (side === 2) {
    x = cx + along;
    z = cz + d / 2 + out;
    bw = paneW;
    bd = thick;
  } else {
    x = cx + along;
    z = cz - d / 2 - out;
    bw = paneW;
    bd = thick;
  }
  ctx.window.addBox(x, yBottom, z, bw, paneH, bd, color, { skipFaces: skip, seed });
  ctx.windowCount++;
}

function windowColor(spec, side, row, col, tierIdx, rows, cfg) {
  const rowFrac = rows > 1 ? row / (rows - 1) : 0.5;
  const hLit = hash3(spec.seed + side * 131 + tierIdx * 7, row + 13, col + 3, 911);
  const prob = clamp(cfg.probe - rowFrac * 0.24, 0.34, 0.92);
  if (hLit < prob) {
    const hc = hash3(spec.seed + side * 53 + tierIdx * 11, row + 37, col + 7, 733);
    if (hc < (spec.district === 'neon' ? 0.26 : 0.13)) {
      return WINDOW_COOL[Math.floor(hc * 173) % WINDOW_COOL.length];
    }
    return WINDOW_WARM[Math.floor(hc * 149) % WINDOW_WARM.length];
  }
  return WINDOW_DARK[Math.floor(hLit * 97) % WINDOW_DARK.length];
}

// ---------------------------------------------------------------------------
// Aether Spire
// ---------------------------------------------------------------------------

function buildSpire(ctx) {
  let maxAbove50 = 0;
  let spireTop = 0;
  const badR = (label, x, y, z, w, h, d) => {
    if (y + h <= 50) return;
    const r = Math.hypot(Math.abs(x) + w / 2, Math.abs(z) + d / 2);
    if (r > maxAbove50) maxAbove50 = r;
    if (r > 8.5) ctx.violations.push(`spire ${label}: radius ${r.toFixed(2)} > 8.5 above y=50`);
  };
  const sBox = (batch, x, y, z, w, h, d, color, opts = {}) => {
    batch.addBox(x, y, z, w, h, d, color, opts);
    if (y + h > spireTop) spireTop = y + h;
    if (batch === ctx.lit) badR(opts.label ?? 'lit', x, y, z, w, h, d);
  };
  const sWin = (x, y, z, w, h, d, color, opts = {}) => {
    ctx.window.addBox(x, y, z, w, h, d, color, opts);
    ctx.windowCount++;
    if (y + h > spireTop) spireTop = y + h;
    badR('window', x, y, z, w, h, d);
  };
  const sNeon = (x, y, z, w, h, d, color, opts = {}) => {
    ctx.neon.addBox(x, y, z, w, h, d, color, opts);
    if (y + h > spireTop) spireTop = y + h;
    badR('neon', x, y, z, w, h, d);
  };

  const bodyColors = [
    mixColor(PALETTE.stone, PALETTE.mauve, 0.4),
    mixColor(PALETTE.mauve, PALETTE.stone, 0.35),
    mixColor(PALETTE.sand, PALETTE.mauve, 0.4),
  ];
  const trim = PALETTE.cream;
  const trimWarm = mixColor(PALETTE.sand, PALETTE.cream, 0.45);
  const darkTrim = mixColor(PALETTE.slate, PALETTE.plum, 0.4);

  // --- Base plinth and entrance wings (ground-level radius < 11.5) ---
  sBox(ctx.lit, 0, 0, 0, 12.0, 1.0, 12.0, bodyColors[0], { jitter: 0.05, topColor: trimWarm, label: 'plinth' });
  sBox(ctx.lit, 0, 1.0, 0, 12.14, 0.24, 12.14, trim, { jitter: 0.03, label: 'plinth-belt' });
  // South entrance wing (+Z, camera side)
  sBox(ctx.lit, 0, 0, 7.0, 5.2, 2.9, 2.0, bodyColors[1], { jitter: 0.05, seed: 5101, topColor: trimWarm, label: 'south-wing' });
  sBox(ctx.lit, 0, 2.3, 8.05, 4.8, 0.34, 0.62, trim, { jitter: 0.04, seed: 5102, label: 'south-canopy' });
  sBox(ctx.lit, 0, 0, 8.35, 4.0, 0.62, 0.7, PALETTE.stone, { jitter: 0.04, seed: 5103, label: 'south-step1' });
  sBox(ctx.lit, 0, 0, 8.8, 3.2, 0.36, 0.5, PALETTE.sand, { jitter: 0.04, seed: 5104, label: 'south-step2' });
  // Portal doorway: warm glowing ribbed doors + dark frame
  sBox(ctx.lit, 0, 0.3, 8.09, 2.4, 2.0, 0.14, PALETTE.ink, { seed: 5105, label: 'portal-frame' });
  sWin(0, 0.5, 8.17, 1.7, 1.7, 0.1, WINDOW_WARM[1], { seed: 5106 });
  sBox(ctx.lit, 0, 0.5, 8.23, 0.2, 1.7, 0.1, trim, { seed: 5107, label: 'portal-mullion' });

  // North, east, west wings
  sBox(ctx.lit, 0, 0, -6.8, 4.0, 2.5, 1.6, bodyColors[1], { jitter: 0.05, seed: 5110, topColor: trimWarm, label: 'north-wing' });
  sBox(ctx.lit, 6.8, 0, 0, 1.6, 2.5, 4.0, bodyColors[2 - 1], { jitter: 0.05, seed: 5111, topColor: trimWarm, label: 'east-wing' });
  sBox(ctx.lit, -6.8, 0, 0, 1.6, 2.5, 4.0, bodyColors[1], { jitter: 0.05, seed: 5112, topColor: trimWarm, label: 'west-wing' });
  sBox(ctx.lit, 0, 2.5, -6.8, 4.3, 0.24, 1.9, trim, { jitter: 0.03, seed: 5113, label: 'north-cap' });
  sBox(ctx.lit, 6.8, 2.5, 0, 1.9, 0.24, 4.3, trim, { jitter: 0.03, seed: 5114, label: 'east-cap' });
  sBox(ctx.lit, -6.8, 2.5, 0, 1.9, 0.24, 4.3, trim, { jitter: 0.03, seed: 5115, label: 'west-cap' });
  // Wing glow slits
  sWin(0, 0.5, 8.03, 1.2, 1.2, 0.1, WINDOW_WARM[0], { seed: 5116 });
  sWin(0, 0.5, -7.63, 1.2, 1.2, 0.1, WINDOW_COOL[0], { seed: 5117 });
  sWin(7.63, 0.5, 0, 0.1, 1.2, 1.2, WINDOW_WARM[1], { seed: 5118 });
  sWin(-7.63, 0.5, 0, 0.1, 1.2, 1.2, WINDOW_WARM[0], { seed: 5119 });

  // --- Main tiers ---
  const tiers = [
    { y0: 1.0, y1: 4.4, half: 5.4 },
    { y0: 4.4, y1: 8.4, half: 4.9 },
    { y0: 8.4, y1: 12.4, half: 4.4 },
    { y0: 12.4, y1: 21.0, half: 3.9 },
    { y0: 21.0, y1: 30.0, half: 3.4 },
    { y0: 30.0, y1: 38.0, half: 3.08 },
    { y0: 38.0, y1: 44.0, half: 2.74 },
    { y0: 44.0, y1: 50.0, half: 2.36 },
    { y0: 50.0, y1: 57.0, half: 2.06 },
    { y0: 57.0, y1: 61.8, half: 1.72 },
  ];

  tiers.forEach((t, ti) => {
    const th = t.y1 - t.y0;
    const w = t.half * 2;
    const body = bodyColors[ti % 3];
    const finW = clamp(t.half * 0.26, 0.46, 1.05);
    const finExtra = ti < tiers.length - 1 ? 0.85 : 0.55;
    sBox(ctx.lit, 0, t.y0, 0, w, th, w, body, {
      jitter: 0.05,
      seed: 5200 + ti * 17,
      topColor: ti === tiers.length - 1 ? darkTrim : undefined,
      label: `tier${ti}`,
    });

    // Corner piers / stepped fins
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const fx = sx * (t.half + 0.08 - finW / 2);
        const fz = sz * (t.half + 0.08 - finW / 2);
        sBox(ctx.lit, fx, t.y0 - 0.05, fz, finW, th + finExtra, finW, trim, {
          jitter: 0.045,
          seed: 5300 + ti * 31 + (sx > 0 ? 1 : 0) + (sz > 0 ? 2 : 0),
          label: `fin${ti}`,
        });
        // vertical gold rib on the outer corner
        sNeon(fx + sx * (finW / 2 - 0.02), t.y0 + 0.4, fz + sz * (finW / 2 - 0.02), 0.16, th - 0.7, 0.16, SPIRE_RIB, {
          seed: 5400 + ti * 13 + (sx > 0 ? 2 : 0) + (sz > 0 ? 1 : 0),
        });
      }
    }

    // Horizontal glowing belt + trim cornice at tier top
    const bandY = t.y1 - 0.3;
    sBox(ctx.lit, 0, t.y1 - 0.12, 0, w + 0.26, 0.24, w + 0.26, trimWarm, {
      jitter: 0.04,
      seed: 5500 + ti * 7,
      label: `belt${ti}`,
    });
    if (ti >= 2) {
      sNeon(0, bandY, 0, w + 0.32, 0.14, w + 0.32, ti % 2 === 0 ? SPIRE_BELT : SPIRE_CYAN, {
        seed: 5600 + ti,
      });
    }

    // Windows (vertical Art Deco columns)
    const cfg = { floorH: 2.65, paneH: 1.78, start: 0.78, topPad: 0.6, probe: 0.7, groundY: 0, groundH: 0 };
    const cols = t.half >= 4.8 ? 5 : t.half >= 3.4 ? 4 : t.half >= 2.4 ? 3 : 2;
    const gap = 0.42;
    const span = w - 2 * (finW + 0.24);
    const paneW = clamp((span - (cols - 1) * gap) / cols, 0.3, 0.92);
    const total = cols * paneW + (cols - 1) * gap;
    const start = -total / 2 + paneW / 2;
    const rows = Math.floor((th - cfg.start - cfg.topPad) / cfg.floorH);
    const nRows = Math.max(1, rows);
    const paneH = rows >= 1 ? cfg.paneH : clamp(th - cfg.start - 0.35, 0.6, cfg.paneH);
    for (let side = 0; side < 4; side++) {
      for (let r = 0; r < nRows; r++) {
        const yb = t.y0 + cfg.start + r * cfg.floorH;
        if (yb + paneH > t.y1 - 0.28) continue;
        for (let c = 0; c < cols; c++) {
          const along = start + c * (paneW + gap);
          const h = hash3(6000 + ti * 31 + side * 7, r + 11, c + 5, 71);
          let color;
          if (h < 0.72) {
            color = h < 0.12 ? WINDOW_COOL[h * 97 % WINDOW_COOL.length | 0] : WINDOW_WARM[Math.floor(h * 113 + ti + c) % WINDOW_WARM.length];
          } else {
            color = WINDOW_DARK[Math.floor(h * 89 + r) % WINDOW_DARK.length];
          }
          addPane(ctx, side, 0, 0, t.half * 2, t.half * 2, along, yb, paneW, paneH, color, 6000 + ti * 19 + r * 7 + c + side * 3);
          if (yb + paneH > spireTop) spireTop = yb + paneH;
          if (yb + paneH > 50) {
            const ax = side < 2 ? t.half + 0.04 : Math.abs(along) + paneW / 2;
            const az = side >= 2 ? t.half + 0.04 : Math.abs(along) + paneW / 2;
            badR('pane', 0, yb, 0, ax * 2, paneH, az * 2);
          }
        }
      }
    }
  });

  // --- Observation decks ---
  const deck1 = { y0: 41.4, y1: 43.3, half: 4.45 };
  sBox(ctx.lit, 0, deck1.y0, 0, deck1.half * 2, deck1.y1 - deck1.y0, deck1.half * 2, PALETTE.slate, {
    jitter: 0.04,
    seed: 5701,
    topColor: trimWarm,
    label: 'deck1',
  });
  sBox(ctx.lit, 0, deck1.y1, 0, deck1.half * 2 + 0.34, 0.22, deck1.half * 2 + 0.34, trim, { seed: 5702, label: 'deck1-cornice' });
  for (let side = 0; side < 4; side++) {
    const len = deck1.half * 2 - 0.5;
    const y = 41.8;
    const pw = len / 4;
    for (let k = 0; k < 4; k++) {
      const along = -len / 2 + pw / 2 + k * pw;
      addPane(ctx, side, 0, 0, deck1.half * 2, deck1.half * 2, along, y, pw - 0.12, 0.95, k % 2 ? WINDOW_COOL[1] : WINDOW_WARM[2], 5710 + side * 5 + k);
    }
    badR('deck1-glass', 0, y, 0, deck1.half * 2 + 0.2, 0.95, deck1.half * 2 + 0.2);
  }
  // deck1 neon rim
  sNeon(0, deck1.y1 + 0.02, 0, deck1.half * 2 + 0.4, 0.12, deck1.half * 2 + 0.4, SPIRE_BELT, { seed: 5703 });

  const deck2 = { y0: 46.7, y1: 48.1, half: 3.05 };
  sBox(ctx.lit, 0, deck2.y0, 0, deck2.half * 2, deck2.y1 - deck2.y0, deck2.half * 2, PALETTE.slate, {
    jitter: 0.04,
    seed: 5711,
    topColor: trimWarm,
    label: 'deck2',
  });
  sBox(ctx.lit, 0, deck2.y1, 0, deck2.half * 2 + 0.3, 0.2, deck2.half * 2 + 0.3, trim, { seed: 5712, label: 'deck2-cornice' });
  for (let side = 0; side < 4; side++) {
    const len = deck2.half * 2 - 0.5;
    const pw = len / 3;
    for (let k = 0; k < 3; k++) {
      const along = -len / 2 + pw / 2 + k * pw;
      addPane(ctx, side, 0, 0, deck2.half * 2, deck2.half * 2, along, 47.0, pw - 0.12, 0.8, k % 2 ? WINDOW_WARM[1] : WINDOW_COOL[0], 5720 + side * 5 + k);
    }
    badR('deck2-glass', 0, 47.0, 0, deck2.half * 2 + 0.2, 0.8, deck2.half * 2 + 0.2);
  }
  sNeon(0, deck2.y1 + 0.02, 0, deck2.half * 2 + 0.36, 0.12, deck2.half * 2 + 0.36, SPIRE_CYAN, { seed: 5713 });

  // --- Crown: plinth, halo ring, four corner spires, central mast ---
  sBox(ctx.lit, 0, 61.8, 0, 5.6, 1.9, 5.6, bodyColors[2], { jitter: 0.04, seed: 5801, topColor: trimWarm, label: 'crown-plinth' });
  sBox(ctx.lit, 0, 61.8, 0, 5.9, 0.28, 5.9, trim, { jitter: 0.03, seed: 5802, label: 'crown-belt' });

  // Crown halo ring (open square ring around the lantern base)
  const ringY = 64.6;
  const ringOuter = 4.5;
  const ringBar = 0.34;
  const ringLen = ringOuter * 2;
  const ringOffset = ringOuter - ringBar / 2;
  sNeon(0, ringY, ringOffset, ringLen, 0.55, ringBar, NEON_GLOW.warm, { seed: 5810 });
  sNeon(0, ringY, -ringOffset, ringLen, 0.55, ringBar, NEON_GLOW.warm, { seed: 5811 });
  sNeon(ringOffset, ringY, 0, ringBar, 0.55, ringLen, NEON_GLOW.warm, { seed: 5812 });
  sNeon(-ringOffset, ringY, 0, ringBar, 0.55, ringLen, NEON_GLOW.warm, { seed: 5813 });
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      sNeon(sx * ringOffset, ringY + 0.2, sz * ringOffset, 0.62, 0.9, 0.62, NEON_GLOW.cyan, {
        seed: 5814 + sx + sz * 2,
      });
    }
  }

  // Corner crown spires
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = sx * 2.35;
      const pz = sz * 2.35;
      sBox(ctx.lit, px, 64.0, pz, 0.88, 4.0, 0.88, trim, { jitter: 0.04, seed: 5820 + sx + sz, label: 'crown-spire-a' });
      sBox(ctx.lit, px, 68.0, pz, 0.58, 2.0, 0.58, trimWarm, { jitter: 0.04, seed: 5822 + sx + sz, label: 'crown-spire-b' });
      sBox(ctx.lit, px, 70.0, pz, 0.36, 1.25, 0.36, PALETTE.sand, { jitter: 0.04, seed: 5824 + sx + sz, label: 'crown-spire-c' });
      sNeon(px, 70.9, pz, 0.42, 0.6, 0.42, NEON_GLOW.warm, { seed: 5826 + sx + sz });
    }
  }

  // Central lantern and mast
  sBox(ctx.lit, 0, 63.7, 0, 1.7, 6.3, 1.7, bodyColors[1], { jitter: 0.04, seed: 5830, topColor: trimWarm, label: 'lantern' });
  for (let k = 0; k < 4; k++) {
    const yb = 64.7 + k * 1.32;
    sWin(0.86, yb, 0, 0.12, 0.86, 0.7, k % 2 ? WINDOW_COOL[1] : WINDOW_WARM[2], { seed: 5835 + k });
    sWin(-0.86, yb, 0, 0.12, 0.86, 0.7, k % 2 ? WINDOW_WARM[2] : WINDOW_COOL[1], { seed: 5837 + k });
    sWin(0, yb, 0.86, 0.7, 0.86, 0.12, WINDOW_WARM[1], { seed: 5839 + k });
    sWin(0, yb, -0.86, 0.7, 0.86, 0.12, WINDOW_WARM[1], { seed: 5841 + k });
  }
  sBox(ctx.lit, 0, 70.0, 0, 0.62, 2.2, 0.62, PALETTE.slate, { jitter: 0.03, seed: 5845, label: 'mast' });
  sNeon(0, 70.5, 0, 0.72, 0.14, 0.72, NEON_GLOW.cyan, { seed: 5846 });
  sNeon(0, 71.3, 0, 0.72, 0.14, 0.72, NEON_GLOW.warm, { seed: 5847 });
  sBox(ctx.lit, 0, 72.2, 0, 0.46, 0.9, 0.46, PALETTE.ink, { seed: 5848, label: 'beacon-mount' });

  // Red aviation lamps on the north crown spires
  for (const sx of [-1, 1]) {
    const wx = sx * 2.35;
    const wz = -2.35;
    ctx.warn[sx > 0 ? 0 : 1].addBox(wx, 71.25, wz, 0.24, 0.24, 0.24, WARN_GLOW, { seed: 5850 + sx });
    badR('spire-warning', wx, 71.25, wz, 0.24, 0.24, 0.24);
    if (71.49 > spireTop) spireTop = 71.49;
  }

  // --- Spire facade name board ---
  const signW = 5.2;
  const signH = 1.15;
  const signY = 10.1;
  const signZ = 4.4 + 0.12;
  bBoxPlain(ctx.lit, 0, signY - signH / 2 - 0.14, signZ - 0.02, signW + 0.34, signH + 0.28, 0.16, PALETTE.ink, 5901);
  const spireSign = makeSpireSign('AURELIA', signW, signH, '#ffd27a', '#ff5fa2', 'AURELIA');
  spireSign.mesh.position.set(0, signY, signZ + 0.1);
  ctx.groupExtras.push(spireSign.mesh);
  ctx.billboards.push({
    mesh: spireSign.mesh,
    base: 1.4,
    phase: 0.4,
    speed: 0.7,
    amp: 0.05,
  });
  ctx.counts.billboards++;

  ctx.spireTop = Math.max(ctx.spireTop, spireTop, 74.55);
  ctx.maxAbove50 = Math.max(ctx.maxAbove50, maxAbove50);
  ctx.recordSpireTop?.(spireTop);
  return { spireTop: spireTop, maxAbove50 };
}

function bBoxPlain(batch, x, y, z, w, h, d, color, seed) {
  batch.addBox(x, y, z, w, h, d, color, { jitter: 0.03, seed });
}

function makeSpireSign(text, width, height, color, accent, name) {
  const mesh = makeTextPlane(text, {
    height,
    width,
    background: 'rgba(13,15,32,0.94)',
    color,
    accent,
    border: color,
    glow: 10,
    glowColor: color,
    fontSize: 96,
    letterSpacing: 4,
    brightness: 1.45,
    name: `city-sign-${name}`,
    doubleSided: false,
  });
  return { mesh };
}

// ---------------------------------------------------------------------------
// Sign boards (shared by satellite + rooftop billboards)
// ---------------------------------------------------------------------------

function buildSign(ctx, spec, roofTop, signW, signH, rng) {
  const sign = spec.sign;
  if (!sign) return;
  const cap = spec.capTop;
  const avail = cap - roofTop - 0.12;
  if (avail < 0.65) return;
  const H = clamp(Math.min(1.42, avail - 0.44), 0.55, 1.42);
  const W = clamp(Math.min(signW + 0.5, Math.max(2.2, sign.text.length * H * 0.56)), 2.0, 5.2);
  const postH = clamp(Math.min(0.45, avail - H - 0.32), 0.05, 0.45);
  const centerY = roofTop + postH + H / 2;
  const cx = spec.cx;
  const cz = spec.cz;
  const dx = CAMERA.heroPosition[0] - cx;
  const dz = CAMERA.heroPosition[2] - cz;
  const rotY = Math.atan2(dx, dz);
  const nx = Math.sin(rotY);
  const nz = Math.cos(rotY);
  const tx = Math.cos(rotY);
  const tz = -Math.sin(rotY);
  const quat = new THREE.Quaternion().setFromAxisAngle(_yAxis, rotY);

  // Backing board
  ctx.lit.addOrientedBox(
    [cx - nx * 0.07, centerY, cz - nz * 0.07],
    [W + 0.24, H + 0.24, 0.12],
    PALETTE.ink,
    quat,
    { jitter: 0.03, seed: spec.seed + 900 },
  );
  // Frame bars
  const frameTopY = centerY + H / 2 + 0.13;
  const frameBotY = centerY - H / 2 - 0.13;
  ctx.lit.addOrientedBox([cx, frameTopY, cz], [W + 0.4, 0.14, 0.16], PALETTE.cream, quat, { seed: spec.seed + 901 });
  ctx.lit.addOrientedBox([cx, frameBotY, cz], [W + 0.4, 0.14, 0.16], PALETTE.cream, quat, { seed: spec.seed + 902 });
  for (const s of [-1, 1]) {
    ctx.lit.addOrientedBox(
      [cx + tx * s * (W / 2 + 0.13), centerY, cz + tz * s * (W / 2 + 0.13)],
      [0.14, H + 0.3, 0.16],
      PALETTE.cream,
      quat,
      { seed: spec.seed + 903 + s },
    );
  }
  // Glow border strips top/bottom
  const glowColor = glow(sign.color, 1.85);
  const glowPos = 0.1;
  ctx.neon.addOrientedBox(
    [cx + nx * glowPos, frameTopY + 0.08, cz + nz * glowPos],
    [W + 0.2, 0.08, 0.07],
    glowColor,
    quat,
    { seed: spec.seed + 905 },
  );
  ctx.neon.addOrientedBox(
    [cx + nx * glowPos, frameBotY - 0.02, cz + nz * glowPos],
    [W + 0.2, 0.08, 0.07],
    glowColor,
    quat,
    { seed: spec.seed + 906 },
  );
  // Support posts
  for (const s of [-1, 1]) {
    const px = cx + tx * s * W * 0.32;
    const pz = cz + tz * s * W * 0.32;
    const py = roofTop - 0.1;
    const ph = frameBotY - 0.07 - py;
    if (ph > 0.1) {
      bBox(ctx, spec, ctx.lit, px, py, pz, 0.16, ph, 0.16, PALETTE.ink, { seed: spec.seed + 910 + s });
    }
  }
  // Canvas text plane
  const mesh = makeTextPlane(sign.text, {
    height: H,
    width: W,
    background: 'rgba(13,15,32,0.94)',
    color: sign.color,
    accent: sign.accent,
    border: sign.color,
    glow: 12,
    glowColor: sign.color,
    fontSize: 96,
    letterSpacing: 3,
    brightness: 1.45,
    name: `city-sign-${spec.id}`,
    doubleSided: true,
  });
  mesh.position.set(cx + nx * 0.03, centerY, cz + nz * 0.03);
  mesh.rotation.y = rotY;
  ctx.groupExtras.push(mesh);
  ctx.billboards.push({
    mesh,
    base: 1.45,
    phase: rng.next() * TAU,
    speed: 0.6 + rng.next() * 0.8,
    amp: rng.chance(0.55) ? 0.1 : 0.04,
  });
  // Approximate top accounting (glow strip extends 0.25 above center + H/2).
  recordTop(ctx, spec, centerY + H / 2 + 0.27);
  ctx.counts.billboards++;
}

// ---------------------------------------------------------------------------
// Generic building pieces
// ---------------------------------------------------------------------------

function makeTiers(spec) {
  const { w, d, baseY, h } = spec;
  const top = baseY + h;
  if (spec.island === 'central') {
    if ((spec.style === 'setback' || spec.style === 'crown') && h >= 16) {
      return [
        { y0: baseY, y1: baseY + h * 0.58, w, d, tier: 0 },
        { y0: baseY + h * 0.58, y1: baseY + h * 0.82, w: w * 0.8, d: d * 0.8, tier: 1 },
        { y0: baseY + h * 0.82, y1: top, w: w * 0.6, d: d * 0.6, tier: 2, top: true },
      ];
    }
    return [{ y0: baseY, y1: top, w, d, tier: 0, top: true }];
  }
  if (spec.style === 'neonTower' && h > 6.4) {
    return [
      { y0: baseY, y1: baseY + h * 0.66, w, d, tier: 0 },
      { y0: baseY + h * 0.66, y1: top, w: w * 0.82, d: d * 0.82, tier: 1, top: true },
    ];
  }
  if (spec.style === 'terrace' && h > 5.4) {
    return [
      { y0: baseY, y1: baseY + h * 0.56, w, d, tier: 0 },
      { y0: baseY + h * 0.56, y1: baseY + h * 0.82, w: w * 0.84, d: d * 0.84, tier: 1 },
      { y0: baseY + h * 0.82, y1: top, w: w * 0.68, d: d * 0.68, tier: 2, top: true },
    ];
  }
  return [{ y0: baseY, y1: top, w, d, tier: 0, top: true }];
}

function dressTier(ctx, spec, tier, colors, cfg, rng) {
  const { cx, cz, district, style } = spec;
  const { y0, y1, w, d } = tier;
  const th = y1 - y0;
  const pierW = clamp(Math.min(w, d) * 0.14, 0.3, 0.62);
  const isRibbon = style === 'ribbon';
  const isNeon = district === 'neon';
  const isHarbor = district === 'harbor';
  const isGarden = district === 'garden';
  const isCentral = spec.island === 'central';

  // Ground plinth / tier cornice
  if (tier.tier === 0) {
    bBox(ctx, spec, ctx.lit, cx, y0, cz, w + 0.16, 0.32, d + 0.16, colors.trim, {
      jitter: 0.04,
      seed: spec.seed + 2,
    });
  } else {
    bBox(ctx, spec, ctx.lit, cx, y0 - 0.1, cz, w + 0.18, 0.24, d + 0.18, colors.trim, {
      jitter: 0.04,
      seed: spec.seed + tier.tier * 11,
    });
  }

  // Corner piers
  const pierColor = isGarden ? colors.pier : colors.trim;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = cx + sx * (w / 2 - pierW / 2 + 0.08);
      const pz = cz + sz * (d / 2 - pierW / 2 + 0.08);
      bBox(ctx, spec, ctx.lit, px, y0, pz, pierW, th, pierW, pierColor, {
        jitter: 0.05,
        seed: spec.seed + 40 + (sx > 0 ? 1 : 0) + (sz > 0 ? 2 : 0) + tier.tier * 5,
      });
    }
  }

  const gap = isRibbon ? 0.16 : isNeon ? 0.36 : 0.34;
  let startOff = tier.tier === 0 ? cfg.start : 0.42;
  let floorH = cfg.floorH;
  let paneH = cfg.paneH;
  let rows = Math.floor((th - startOff - cfg.topPad) / floorH);
  let singleRow = false;
  if (rows < 1) {
    if (th - startOff >= 0.8) {
      rows = 1;
      singleRow = true;
      paneH = clamp(th - startOff - 0.28, 0.45, cfg.paneH);
    }
  }

  for (let side = 0; side < 4; side++) {
    const sideLen = side < 2 ? d : w;
    const span = sideLen - 2 * (pierW + 0.22);
    if (span < 0.55) continue;
    let cols = clamp(Math.floor(span / 0.96), 1, 6);
    let paneW = (span - (cols - 1) * gap) / cols;
    if (paneW > 1.32) {
      cols = Math.min(6, cols + 1);
      paneW = (span - (cols - 1) * gap) / cols;
    }
    if (paneW < 0.32) {
      cols = Math.max(1, cols - 1);
      paneW = (span - (cols - 1) * gap) / cols;
    }
    if (paneW < 0.22) continue;
    const total = cols * paneW + (cols - 1) * gap;
    const start = -total / 2 + paneW / 2;

    // Standard upper-floor window grid
    if (rows >= 1) {
      for (let r = 0; r < rows; r++) {
        const yb = singleRow
          ? y0 + startOff + (th - startOff - paneH) / 2
          : y0 + startOff + r * floorH;
        for (let c = 0; c < cols; c++) {
          const along = start + c * (paneW + gap);
          const color = windowColor(spec, side, r, c, tier.tier, rows, cfg);
          addPane(ctx, side, cx, cz, w, d, along, yb, paneW, paneH, color, spec.seed + side * 97 + r * 13 + c + tier.tier * 3);
        }
      }
    }

    // Ground-floor shop / lobby glazing
    if (tier.tier === 0) {
      let gCols = clamp(Math.floor(span / (isHarbor ? 1.95 : 1.8)), 1, 3);
      const gGap = 0.4;
      let gPaneW = (span - (gCols - 1) * gGap) / gCols;
      if (gPaneW < 0.5) {
        gCols = 1;
        gPaneW = span;
      }
      const gTotal = gCols * gPaneW + (gCols - 1) * gGap;
      const gStart = -gTotal / 2 + gPaneW / 2;
      const gy = y0 + cfg.groundY;
      const gh = cfg.groundH;
      for (let c = 0; c < gCols; c++) {
        const along = gStart + c * (gPaneW + gGap);
        const h = hash3(spec.seed + side * 17, 101 + c, tier.tier, 8080);
        let color;
        if (h < 0.62) color = WINDOW_WARM[Math.floor(h * 91 + c) % WINDOW_WARM.length];
        else if (h < 0.78) color = WINDOW_COOL[Math.floor(h * 51 + c) % WINDOW_COOL.length];
        else color = WINDOW_DARK[c % WINDOW_DARK.length];
        addPane(ctx, side, cx, cz, w, d, along, gy, gPaneW, gh, color, spec.seed + 500 + side * 7 + c);
      }
    }

    // Balconies on central mid-rises
    if (isCentral && tier.tier <= 1 && rows >= 2 && rng.chance(0.32)) {
      const r = rng.int(1, rows - 1);
      const c = rng.int(0, cols - 1);
      const along = start + c * (paneW + gap);
      const yb = y0 + startOff + r * floorH - 0.16;
      const bw = Math.min(paneW + 0.34, 1.5);
      const bd = 0.34;
      const out = 0.19;
      if (side === 0) {
        bBox(ctx, spec, ctx.lit, cx + w / 2 + out, yb, cz + along, bd, 0.1, bw, colors.pier, { seed: spec.seed + 610 + r });
        bBox(ctx, spec, ctx.lit, cx + w / 2 + out + 0.1, yb + 0.1, cz + along, 0.08, 0.42, bw, colors.trim, { seed: spec.seed + 611 + r });
      } else if (side === 1) {
        bBox(ctx, spec, ctx.lit, cx - w / 2 - out, yb, cz + along, bd, 0.1, bw, colors.pier, { seed: spec.seed + 612 + r });
        bBox(ctx, spec, ctx.lit, cx - w / 2 - out - 0.1, yb + 0.1, cz + along, 0.08, 0.42, bw, colors.trim, { seed: spec.seed + 613 + r });
      } else if (side === 2) {
        bBox(ctx, spec, ctx.lit, cx + along, yb, cz + d / 2 + out, bw, 0.1, bd, colors.pier, { seed: spec.seed + 614 + r });
        bBox(ctx, spec, ctx.lit, cx + along, yb + 0.1, cz + d / 2 + out + 0.1, bw, 0.42, 0.08, colors.trim, { seed: spec.seed + 615 + r });
      } else {
        bBox(ctx, spec, ctx.lit, cx + along, yb, cz - d / 2 - out, bw, 0.1, bd, colors.pier, { seed: spec.seed + 616 + r });
        bBox(ctx, spec, ctx.lit, cx + along, yb + 0.1, cz - d / 2 - out - 0.1, bw, 0.42, 0.08, colors.trim, { seed: spec.seed + 617 + r });
      }
    }

    // Harbor awnings over shopfronts, on camera-facing sides
    if (isHarbor && tier.tier === 0 && (side === 2 || side === 0)) {
      const yA = y0 + cfg.groundY + cfg.groundH + 0.04;
      const stripes = 3;
      const eachW = Math.min(0.72, (span - 0.4) / stripes);
      const awnW = eachW * stripes;
      const awningColors = [PALETTE.cream, PALETTE.rust, PALETTE.cream];
      for (let s = 0; s < stripes; s++) {
        const along = (s - (stripes - 1) / 2) * eachW;
        const col = s % 2 === 0 ? awningColors[0] : (rng.chance(0.5) ? PALETTE.rust : PALETTE.brick);
        if (side === 2) {
          bBox(ctx, spec, ctx.lit, cx + along, yA, cz + d / 2 + 0.17, eachW, 0.14, 0.34, col, { seed: spec.seed + 700 + s });
        } else {
          bBox(ctx, spec, ctx.lit, cx + w / 2 + 0.17, yA, cz + along, 0.34, 0.14, eachW, col, { seed: spec.seed + 710 + s });
        }
      }
    }
  }

  void isGarden;
}

function addGardenLedges(ctx, spec, tiers, rng) {
  if (spec.district !== 'garden' && spec.district !== 'inner' && spec.district !== 'outer') return;
  const isGarden = spec.district === 'garden';
  if (!isGarden && spec.style !== 'setback' && spec.style !== 'crown') return;
  const mossA = mixColor(PALETTE.grass, PALETTE.moss, 0.35);
  const mossB = mixColor(PALETTE.moss, PALETTE.pine, 0.35);
  const leaf = [PALETTE.leaf, PALETTE.grass, PALETTE.moss];
  tiers.forEach((t) => {
    if (t.tier === tiers.length - 1 && isGarden) return; // top handled by roof garden
    const y = t.y1 - 0.22;
    const e = 0.12;
    const d = 0.24;
    bBox(ctx, spec, ctx.foliage, spec.cx, y, spec.cz + t.d / 2 - d / 2 + e, t.w * 0.92, 0.2, d, rng.chance(0.5) ? mossA : mossB, { jitter: 0.12, seed: spec.seed + 810 + t.tier });
    bBox(ctx, spec, ctx.foliage, spec.cx, y, spec.cz - t.d / 2 + d / 2 - e, t.w * 0.92, 0.2, d, mossB, { jitter: 0.12, seed: spec.seed + 811 + t.tier });
    bBox(ctx, spec, ctx.foliage, spec.cx + t.w / 2 - d / 2 + e, y, spec.cz, d, 0.2, t.d * 0.92, mossB, { jitter: 0.12, seed: spec.seed + 812 + t.tier });
    bBox(ctx, spec, ctx.foliage, spec.cx - t.w / 2 + d / 2 - e, y, spec.cz, d, 0.2, t.d * 0.92, mossA, { jitter: 0.12, seed: spec.seed + 813 + t.tier });
    if (isGarden && rng.chance(0.85)) {
      const vines = 1 + rng.int(0, 2);
      for (let v = 0; v < vines; v++) {
        const side = rng.int(0, 3);
        const along = (rng.next() * 2 - 1) * ((side < 2 ? t.d : t.w) / 2 - 0.7);
        const cubes = 2 + rng.int(0, 2);
        for (let c = 0; c < cubes; c++) {
          const yy = t.y1 - 0.35 - c * 0.42;
          if (yy < t.y0 - 0.4) break;
          const color = leaf[(v + c) % leaf.length];
          const seed = spec.seed + 830 + t.tier * 7 + v * 3 + c;
          if (side === 0) ctx.foliage.addBox(spec.cx + t.w / 2 + 0.12, yy, spec.cz + along, 0.2, 0.42, 0.2, color, { jitter: 0.14, seed });
          else if (side === 1) ctx.foliage.addBox(spec.cx - t.w / 2 - 0.12, yy, spec.cz + along, 0.2, 0.42, 0.2, color, { jitter: 0.14, seed });
          else if (side === 2) ctx.foliage.addBox(spec.cx + along, yy, spec.cz + t.d / 2 + 0.12, 0.2, 0.42, 0.2, color, { jitter: 0.14, seed });
          else ctx.foliage.addBox(spec.cx + along, yy, spec.cz - t.d / 2 - 0.12, 0.2, 0.42, 0.2, color, { jitter: 0.14, seed });
        }
      }
    }
  });
}

// ---------------------------------------------------------------------------
// Roofs
// ---------------------------------------------------------------------------

function addRoofFoliage(ctx, spec, x, z, y, rem, rng) {
  if (rem < 0.55) return;
  const planter = mixColor(PALETTE.rust, PALETTE.cream, 0.35);
  const planterH = Math.min(0.32, rem * 0.3);
  bBox(ctx, spec, ctx.lit, x, y, z, 0.95, planterH, 0.85, planter, { jitter: 0.06, seed: spec.seed + 1120 });
  const remF = rem - planterH;
  const trunkH = Math.min(0.55, remF * 0.4);
  if (trunkH > 0.15) {
    bBox(ctx, spec, ctx.lit, x, y + planterH, z, 0.16, trunkH, 0.16, mixColor(PALETTE.plum, PALETTE.rust, 0.4), { seed: spec.seed + 1121 });
  }
  const leafH = clamp(remF - trunkH - 0.08, 0.2, 0.7);
  if (leafH > 0.15) {
    const col = rng.chance(0.45) ? PALETTE.blossom : rng.chance(0.5) ? PALETTE.leaf : PALETTE.grass;
    bBox(ctx, spec, ctx.foliage, x, y + planterH + trunkH, z, 0.65, leafH, 0.65, col, { jitter: 0.14, seed: spec.seed + 1122 });
    if (leafH > 0.4 && rng.chance(0.6)) {
      bBox(ctx, spec, ctx.foliage, x + 0.28, y + planterH + trunkH + 0.16, z - 0.18, 0.34, leafH * 0.55, 0.34, PALETTE.grass, { jitter: 0.14, seed: spec.seed + 1123 });
    }
  }
}

function addWarningLamp(ctx, spec, x, y, z, phase) {
  // y is the bottom of the lamp cube.
  let yy = y;
  if (yy + 0.24 > spec.capTop) yy = spec.capTop - 0.24;
  if (yy + 0.24 > spec.capTop + 1e-6) return;
  ctx.warn[phase].addBox(x, yy, z, 0.24, 0.24, 0.24, WARN_GLOW, { seed: spec.seed + 1300 + phase });
  recordTop(ctx, spec, yy + 0.24);
}

function buildRoof(ctx, spec, topTier, colors, rng) {
  const cx = spec.cx;
  const cz = spec.cz;
  const { style, district } = spec;
  const topY = topTier.y1;
  const tw = topTier.w;
  const td = topTier.d;
  const cap = spec.capTop;
  const avail = cap - topY;
  let roofTop = topY;
  let flatSurface = true;

  if (avail <= 0.1) {
    // keep body top only
    if (spec.sign) buildSign(ctx, spec, topY, tw, td, rng);
    return topY;
  }

  if (style === 'greenhouse') {
    // Stepped glass gable roof with timber frame beams.
    const gH = clamp(Math.min(1.5, avail - 0.15), 0.55, 1.5);
    if (gH > 0.55) {
      const steps = 3;
      const stepH = gH / steps;
      const alongX = rng.chance(0.5);
      const frame = colors.pier;
      for (let k = 0; k < steps; k++) {
        const shrink = 1 - (k + 1) * 0.24;
        const yb = topY + k * stepH;
        const col = k === 1 ? WINDOW_GLASS_COOL : WINDOW_GLASS;
        if (alongX) {
          const dd = Math.max(0.6, td * shrink);
          ctx.window.addBox(cx, yb, cz, tw * 0.92, stepH, dd, col, { seed: spec.seed + 1400 + k });
          ctx.windowCount++;
          bBox(ctx, spec, ctx.lit, cx, yb, cz + dd / 2 - 0.08, tw * 0.94, stepH, 0.14, frame, { seed: spec.seed + 1410 + k });
          bBox(ctx, spec, ctx.lit, cx, yb, cz - dd / 2 + 0.08, tw * 0.94, stepH, 0.14, frame, { seed: spec.seed + 1420 + k });
        } else {
          const ww = Math.max(0.6, tw * shrink);
          ctx.window.addBox(cx, yb, cz, ww, stepH, td * 0.92, col, { seed: spec.seed + 1430 + k });
          ctx.windowCount++;
          bBox(ctx, spec, ctx.lit, cx + ww / 2 - 0.08, yb, cz, 0.14, stepH, td * 0.94, frame, { seed: spec.seed + 1440 + k });
          bBox(ctx, spec, ctx.lit, cx - ww / 2 + 0.08, yb, cz, 0.14, stepH, td * 0.94, frame, { seed: spec.seed + 1450 + k });
        }
      }
      // ridge cap
      if (alongX) {
        bBox(ctx, spec, ctx.lit, cx, topY + gH, cz, tw * 0.72, 0.16, 0.34, colors.roof, { seed: spec.seed + 1460 });
      } else {
        bBox(ctx, spec, ctx.lit, cx, topY + gH, cz, 0.34, 0.16, td * 0.72, colors.roof, { seed: spec.seed + 1461 });
      }
      roofTop = Math.min(spec.capTop, topY + gH + 0.16);
      flatSurface = false;
      recordTop(ctx, spec, topY + gH);
    }
  } else if (district === 'harbor' || (district === 'garden' && rng.chance(0.55))) {
    // Stepped gable roof.
    const gH = clamp(Math.min(1.45, avail - 0.12), 0.6, 1.45);
    if (gH > 0.6) {
      const steps = 3;
      const stepH = gH / steps;
      const alongX = rng.chance(0.55);
      for (let k = 0; k < steps; k++) {
        const shrink = 1 - (k + 1) * 0.25;
        const yb = topY + k * stepH;
        if (alongX) {
          const dd = Math.max(0.45, td * shrink);
          bBox(ctx, spec, ctx.lit, cx, yb, cz, tw - 0.12, stepH, dd, colors.roof, {
            jitter: 0.07,
            seed: spec.seed + 1500 + k,
            topColor: colors.roof,
          });
        } else {
          const ww = Math.max(0.45, tw * shrink);
          bBox(ctx, spec, ctx.lit, cx, yb, cz, ww, stepH, td - 0.12, colors.roof, {
            jitter: 0.07,
            seed: spec.seed + 1510 + k,
            topColor: colors.roof,
          });
        }
      }
      if (alongX) {
        bBox(ctx, spec, ctx.lit, cx, topY + gH, cz, tw * 0.72, 0.14, 0.36, colors.trim, { seed: spec.seed + 1520 });
      } else {
        bBox(ctx, spec, ctx.lit, cx, topY + gH, cz, 0.36, 0.14, td * 0.72, colors.trim, { seed: spec.seed + 1521 });
      }
      roofTop = Math.min(spec.capTop, topY + gH + 0.14);
      flatSurface = false;
      recordTop(ctx, spec, topY + gH + 0.14);
    }
  }

  if (flatSurface) {
    // Roof slab + parapet
    bBox(ctx, spec, ctx.lit, cx, topY, cz, tw - 0.3, 0.14, td - 0.3, colors.roof, { jitter: 0.05, seed: spec.seed + 1600 });
    const paraH = clamp(Math.min(0.55, avail - 0.14), 0.12, 0.55);
    const pe = 0.24;
    if (paraH > 0.12) {
      bBox(ctx, spec, ctx.lit, cx, topY, cz + td / 2 - pe / 2, tw, paraH, pe, colors.trim, { jitter: 0.04, seed: spec.seed + 1601 });
      bBox(ctx, spec, ctx.lit, cx, topY, cz - td / 2 + pe / 2, tw, paraH, pe, colors.trim, { jitter: 0.04, seed: spec.seed + 1602 });
      bBox(ctx, spec, ctx.lit, cx + tw / 2 - pe / 2, topY, cz, pe, paraH, td - pe * 2, colors.trim, { jitter: 0.04, seed: spec.seed + 1603 });
      bBox(ctx, spec, ctx.lit, cx - tw / 2 + pe / 2, topY, cz, pe, paraH, td - pe * 2, colors.trim, { jitter: 0.04, seed: spec.seed + 1604 });
    }
    roofTop = topY + Math.min(paraH, 0.14);
    recordTop(ctx, spec, topY + paraH);

    // Rooftop equipment (kept below cap).
    const rem = cap - topY;
    const innerPad = 0.85;
    const spotX = cx + (tw / 2 - innerPad) * (rng.chance(0.5) ? 1 : -1);
    const spotZ = cz + (td / 2 - innerPad) * (rng.chance(0.5) ? 1 : -1);
    const isNeon = district === 'neon';
    if (!isNeon || rng.chance(0.5)) {
      // AC units
      const acH = clamp(Math.min(0.58, rem - 0.2), 0.25, 0.58);
      if (rem >= 0.45) {
        const acN = 1 + rng.int(0, 1);
        for (let a = 0; a < acN; a++) {
          const ax = cx + (rng.next() - 0.5) * Math.max(0.4, tw - 1.5);
          const az = cz + (rng.next() - 0.5) * Math.max(0.4, td - 1.5);
          bBox(ctx, spec, ctx.lit, ax, topY + 0.08, az, 0.78, acH, 0.66, mixColor(PALETTE.stone, PALETTE.cream, 0.3), {
            jitter: 0.06,
            seed: spec.seed + 1610 + a,
          });
        }
      }
    }

    // Water tank or antenna mast (choose based on district & space)
    if (!isNeon && rem >= 1.05 && rng.chance(0.4)) {
      const tankH = clamp(Math.min(1.1, rem - 0.55), 0.45, 1.1);
      const legH = clamp(Math.min(0.32, rem - tankH - 0.2), 0.12, 0.32);
      bBox(ctx, spec, ctx.lit, spotX, topY + 0.1, spotZ, 0.86, legH, 0.86, PALETTE.ink, { seed: spec.seed + 1620 });
      bBox(ctx, spec, ctx.lit, spotX, topY + 0.1 + legH, spotZ, 1.02, tankH, 1.02, mixColor(PALETTE.rust, PALETTE.plum, 0.35), {
        jitter: 0.07,
        seed: spec.seed + 1621,
      });
      if (rem >= legH + tankH + 0.36) {
        bBox(ctx, spec, ctx.lit, spotX, topY + 0.1 + legH + tankH, spotZ, 0.7, 0.14, 0.7, PALETTE.plum, { seed: spec.seed + 1622 });
      }
    } else if (rem >= 0.9 && rng.chance(0.55)) {
      // Antenna mast + red aviation lamp
      const mastH = clamp(rem - 0.32, 0.35, district === 'inner' ? 2.5 : district === 'outer' ? 2.0 : 1.15);
      const mx = spotX;
      const mz = spotZ;
      bBox(ctx, spec, ctx.lit, mx, topY + 0.08, mz, 0.14, mastH, 0.14, PALETTE.ink, { seed: spec.seed + 1630 });
      const crossH = 0.3;
      if (mastH > 0.6) {
        bBox(ctx, spec, ctx.lit, mx, topY + 0.08 + mastH - crossH, mz, 0.62, 0.1, 0.1, PALETTE.stone, { seed: spec.seed + 1631 });
      }
      const phase = Math.floor(rng.next() * 3) % 3;
      addWarningLamp(ctx, spec, mx, topY + 0.08 + mastH, mz, phase);
    }

    // Satellite dish
    if (district !== 'neon' && rem >= 0.7 && rng.chance(0.35)) {
      const dx = cx + (rng.chance(0.5) ? 1 : -1) * Math.max(0.3, tw / 2 - 1.05);
      const dz = cz + (rng.chance(0.5) ? 1 : -1) * Math.max(0.3, td / 2 - 1.05);
      bBox(ctx, spec, ctx.lit, dx, topY + 0.08, dz, 0.12, Math.min(0.5, rem - 0.24), 0.12, PALETTE.stone, { seed: spec.seed + 1640 });
      bBox(ctx, spec, ctx.lit, dx, topY + 0.08 + Math.min(0.5, rem - 0.24), dz, 0.72, 0.12, 0.72, PALETTE.cream, { jitter: 0.05, seed: spec.seed + 1641 });
    }
  }

  if (flatSurface) {
    const rem = cap - topY;
    // Rooftop garden / green roof accents
    const isGarden = district === 'garden';
    const gardenChance = isGarden ? 1 : district === 'inner' || district === 'outer' ? 0.35 : 0.15;
    if (rng.chance(gardenChance) && rem >= 0.7) {
      const gx = cx + (rng.chance(0.5) ? 1 : -1) * Math.max(0.2, tw / 2 - 1.0);
      const gz = cz + (rng.chance(0.5) ? 1 : -1) * Math.max(0.2, td / 2 - 0.95);
      addRoofFoliage(ctx, spec, gx, gz, topY + 0.08, rem - 0.08, rng);
    }
    if (isGarden && rem >= 0.8) {
      const gx = cx - (rng.chance(0.5) ? 1 : -1) * Math.max(0.1, tw / 2 - 1.0);
      const gz = cz - (rng.chance(0.5) ? 1 : -1) * Math.max(0.1, td / 2 - 0.95);
      addRoofFoliage(ctx, spec, gx, gz, topY + 0.08, rem - 0.08, rng);
    }
  }

  // Rooftop crown for central towers
  if (spec.island === 'central' && (style === 'crown' || (style === 'setback' && spec.h > 30))) {
    const rem = cap - topY;
    const crownColor = colors.trim;
    if (rem >= 0.8) {
      const ch = Math.min(0.65, rem - 0.2);
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          bBox(ctx, spec, ctx.lit, cx + sx * (tw / 2 - 0.32), topY + 0.1, cz + sz * (td / 2 - 0.32), 0.34, ch, 0.34, crownColor, {
            jitter: 0.04,
            seed: spec.seed + 1700 + sx + sz * 2,
          });
        }
      }
    }
  }

  if (spec.sign) {
    buildSign(ctx, spec, roofTop, tw, td, rng);
  }

  return roofTop;
}

// ---------------------------------------------------------------------------
// Facade extras per district
// ---------------------------------------------------------------------------

function addNeonExtras(ctx, spec, tiers, colors, rng) {
  const cx = spec.cx;
  const cz = spec.cz;
  const { w, d, baseY, h } = spec;
  const topTier = tiers[tiers.length - 1];
  const accent = NEON_HEX[rng.int(0, NEON_HEX.length - 1)];
  const accent2 = NEON_HEX[(NEON_HEX.indexOf(accent) + 2) % NEON_HEX.length];
  const m = accent.glow;
  const m2 = accent2.glow;
  const isShop = spec.style === 'shopNeon';
  const bandY = baseY + 1.88;
  void isShop;

  // Glowing shopfront cornice strips on all faces.
  const stripH = 0.13;
  for (let side = 0; side < 4; side++) {
    const len = (side < 2 ? d : w) - 0.8;
    if (len < 0.6) continue;
    const col = side % 2 === 0 ? m : m2;
    if (side === 0) ctx.neon.addBox(cx + w / 2 + 0.08, bandY, cz, 0.14, stripH, len, col, { seed: spec.seed + 1800 + side });
    else if (side === 1) ctx.neon.addBox(cx - w / 2 - 0.08, bandY, cz, 0.14, stripH, len, col, { seed: spec.seed + 1800 + side });
    else if (side === 2) ctx.neon.addBox(cx, bandY, cz + d / 2 + 0.08, len, stripH, 0.14, col, { seed: spec.seed + 1800 + side });
    else ctx.neon.addBox(cx, bandY, cz - d / 2 - 0.08, len, stripH, 0.14, col, { seed: spec.seed + 1800 + side });
  }

  // Top cornice neon bands
  const topBandY = topTier.y1 - 0.36;
  const tw = topTier.w;
  const td = topTier.d;
  if (topTier.y1 - spec.baseY > 3.4) {
    ctx.neon.addBox(cx, topBandY, cz + td / 2 + 0.08, tw * 0.86, 0.14, 0.12, m2, { seed: spec.seed + 1810 });
    ctx.neon.addBox(cx, topBandY, cz - td / 2 - 0.08, tw * 0.86, 0.14, 0.12, m2, { seed: spec.seed + 1811 });
    ctx.neon.addBox(cx + tw / 2 + 0.08, topBandY, cz, 0.12, 0.14, td * 0.86, m2, { seed: spec.seed + 1812 });
    ctx.neon.addBox(cx - tw / 2 - 0.08, topBandY, cz, 0.12, 0.14, td * 0.86, m2, { seed: spec.seed + 1813 });
  }

  // Vertical neon signs on facade corners (camera-facing + side)
  const signH = clamp(h - 2.6, 1.3, 3.4);
  const vSigns = [
    { side: 2, corner: rng.chance(0.5) ? 1 : -1, col: m },
    { side: 0, corner: rng.chance(0.5) ? 1 : -1, col: m2 },
    { side: 3, corner: rng.chance(0.5) ? 1 : -1, col: m2 },
    { side: 1, corner: rng.chance(0.5) ? 1 : -1, col: m },
  ];
  const nSigns = isShop ? 3 : 3;
  for (let i = 0; i < nSigns; i++) {
    const vs = vSigns[i];
    const vh = Math.min(signH, h - 2.3);
    if (vh < 0.8) continue;
    const yb = baseY + 2.0;
    const off = 0.36;
    if (vs.side === 2) {
      const px = cx + vs.corner * (w / 2 - off);
      ctx.neon.addBox(px, yb, cz + d / 2 + 0.1, 0.3, vh, 0.2, vs.col, { seed: spec.seed + 1820 + i });
      ctx.lit.addBox(px, yb, cz + d / 2 + 0.02, 0.4, 0.08, 0.26, PALETTE.ink, { seed: spec.seed + 1821 + i });
    } else if (vs.side === 0) {
      const pz = cz + vs.corner * (d / 2 - off);
      ctx.neon.addBox(cx + w / 2 + 0.1, yb, pz, 0.2, vh, 0.3, vs.col, { seed: spec.seed + 1820 + i });
    } else if (vs.side === 3) {
      const px = cx + vs.corner * (w / 2 - off);
      ctx.neon.addBox(px, yb, cz - d / 2 - 0.1, 0.3, vh, 0.2, vs.col, { seed: spec.seed + 1820 + i });
    } else {
      const pz = cz + vs.corner * (d / 2 - off);
      ctx.neon.addBox(cx - w / 2 - 0.1, yb, pz, 0.2, vh, 0.3, vs.col, { seed: spec.seed + 1820 + i });
    }
  }

  // Glowing decorative roof sign bars for neon buildings without a text sign
  const roofY = topTier.y1;
  const rem = spec.capTop - roofY - 0.2;
  if (!spec.sign && rem >= 0.7) {
    const barY = roofY + 0.25;
    const count = 3 + rng.int(0, 2);
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0 : i / (count - 1) - 0.5;
      const bx = cx + t * Math.min(tw - 0.8, 2.6);
      const bh = 0.45 + rng.next() * Math.min(0.75, rem - 0.35);
      const col = i % 2 === 0 ? m : m2;
      ctx.neon.addBox(bx, barY, cz + td * 0.18, 0.34, Math.min(bh, rem - 0.25), 0.22, col, { seed: spec.seed + 1840 + i });
      ctx.neon.addBox(bx, barY, cz - td * 0.18, 0.34, Math.min(bh, rem - 0.25), 0.22, col, { seed: spec.seed + 1850 + i });
    }
    ctx.lit.addBox(cx, roofY - 0.1, cz, Math.min(tw, 2.8), 0.14, 0.18, PALETTE.ink, { seed: spec.seed + 1860 });
    recordTop(ctx, spec, barY + Math.min(0.6, rem - 0.25));
  } else if (spec.sign) {
    // small underglow bar below the sign board
    ctx.neon.addBox(cx, roofY + 0.12, cz, Math.min(tw, 2.4), 0.1, 0.16, m, { seed: spec.seed + 1861 });
  }
  void colors;
  void accent2;
}

function addHarborExtras(ctx, spec, tiers, colors, rng) {
  const cx = spec.cx;
  const cz = spec.cz;
  const { w, d, baseY } = spec;
  const warm = glow(PALETTE.windowWarm, 2.05);
  const amber = glow(PALETTE.neonAmber, 1.9);
  const wire = PALETTE.ink;
  // Lantern strings on the south (+Z) and east (+X) facades
  for (const side of [2, 0]) {
    const len = (side === 2 ? w : d) - 1.1;
    if (len < 1.2) continue;
    const yWire = baseY + 1.86;
    const yLamp = baseY + 1.56;
    const count = Math.max(3, Math.floor(len / 0.85));
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0 : i / (count - 1) - 0.5;
      const along = t * len;
      const drop = Math.abs(t) * 0.28;
      const col = i % 3 === 0 ? amber : warm;
      if (side === 2) {
        ctx.neon.addBox(cx + along, yLamp - drop, cz + d / 2 + 0.16, 0.16, 0.2, 0.16, col, { seed: spec.seed + 1900 + i });
      } else {
        ctx.neon.addBox(cx + w / 2 + 0.16, yLamp - drop, cz + along, 0.16, 0.2, 0.16, col, { seed: spec.seed + 1910 + i });
      }
    }
    if (side === 2) {
      ctx.lit.addBeam([cx - len / 2, yWire, cz + d / 2 + 0.15], [cx + len / 2, yWire, cz + d / 2 + 0.15], 0.045, wire, { seed: spec.seed + 1920 });
    } else {
      ctx.lit.addBeam([cx + w / 2 + 0.15, yWire, cz - len / 2], [cx + w / 2 + 0.15, yWire, cz + len / 2], 0.045, wire, { seed: spec.seed + 1921 });
    }
  }
  // Corner mooring/bollard posts + barrels visual anchors near the base (within pad)
  const bollard = mixColor(PALETTE.ink, PALETTE.rust, 0.35);
  for (const sx of [-1, 1]) {
    bBox(ctx, spec, ctx.lit, cx + sx * (w / 2 - 0.35), baseY, cz + d / 2 + 0.18, 0.26, 0.55, 0.26, bollard, { seed: spec.seed + 1930 + sx });
  }
  void colors;
  void rng;
}

function addGardenExtras(ctx, spec, tiers, colors, rng) {
  const cx = spec.cx;
  const cz = spec.cz;
  const { w, d, baseY } = spec;
  // Flower boxes under the ground-floor band on two sides
  const flowerColors = [PALETTE.blossom, PALETTE.leaf, PALETTE.grass];
  for (const side of [2, 0]) {
    const len = (side === 2 ? w : d) - 1.0;
    if (len < 0.9) continue;
    const y = baseY + 1.86;
    const n = Math.max(1, Math.floor(len / 1.4));
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0 : i / (n - 1) - 0.5;
      const along = t * (len - 1.0);
      const col = flowerColors[(i + rng.int(0, 2)) % flowerColors.length];
      if (side === 2) {
        bBox(ctx, spec, ctx.lit, cx + along, y, cz + d / 2 + 0.16, 0.9, 0.2, 0.28, mixColor(PALETTE.rust, PALETTE.cream, 0.3), { seed: spec.seed + 2000 + i });
        bBox(ctx, spec, ctx.foliage, cx + along, y + 0.2, cz + d / 2 + 0.16, 0.8, 0.24, 0.24, col, { jitter: 0.14, seed: spec.seed + 2010 + i });
      } else {
        bBox(ctx, spec, ctx.lit, cx + w / 2 + 0.16, y, cz + along, 0.28, 0.2, 0.9, mixColor(PALETTE.rust, PALETTE.cream, 0.3), { seed: spec.seed + 2000 + i });
        bBox(ctx, spec, ctx.foliage, cx + w / 2 + 0.16, y + 0.2, cz + along, 0.24, 0.24, 0.8, col, { jitter: 0.14, seed: spec.seed + 2010 + i });
      }
    }
  }
  // Timber corner posts for greenhouse/terrace
  const timber = mixColor(PALETTE.rust, PALETTE.plum, 0.35);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      bBox(ctx, spec, ctx.lit, cx + sx * (w / 2 - 0.05), baseY, cz + sz * (d / 2 - 0.05), 0.28, Math.min(2.4, spec.h), 0.28, timber, {
        jitter: 0.06,
        seed: spec.seed + 2020 + sx + sz * 2,
      });
    }
  }
  void colors;
}

function addCentralExtras(ctx, spec, tiers, colors, rng) {
  const { w, d, baseY, cx, cz } = spec;
  // Entrance canopy on camera-facing sides
  const canColor = rng.chance(0.5) ? PALETTE.rust : colors.trim;
  for (const side of [2, 0]) {
    if (!rng.chance(0.75)) continue;
    const y = baseY + 2.55;
    if (side === 2) {
      const cw = Math.min(2.1, w - 1.6);
      bBox(ctx, spec, ctx.lit, cx, y, cz + d / 2 + 0.18, cw, 0.16, 0.36, canColor, { seed: spec.seed + 2100 });
      bBox(ctx, spec, ctx.lit, cx, y + 0.16, cz + d / 2 + 0.3, cw, 0.1, 0.14, colors.trim, { seed: spec.seed + 2101 });
      ctx.neon.addBox(cx, y + 0.06, cz + d / 2 + 0.37, cw * 0.8, 0.06, 0.06, NEON_GLOW.warm, { seed: spec.seed + 2102 });
    } else {
      const cd = Math.min(2.1, d - 1.6);
      bBox(ctx, spec, ctx.lit, cx + w / 2 + 0.18, y, cz, 0.36, 0.16, cd, canColor, { seed: spec.seed + 2103 });
      bBox(ctx, spec, ctx.lit, cx + w / 2 + 0.3, y + 0.16, cz, 0.14, 0.1, cd, colors.trim, { seed: spec.seed + 2104 });
      ctx.neon.addBox(cx + w / 2 + 0.37, y + 0.06, cz, 0.06, 0.06, cd * 0.8, NEON_GLOW.warm, { seed: spec.seed + 2105 });
    }
  }
  // Vertical glow slits on a facade for tall towers
  if (spec.h > 26) {
    const slitY = baseY + spec.h * 0.6;
    const slitH = Math.min(3.2, spec.h * 0.14);
    ctx.neon.addBox(cx + w / 2 + 0.08, slitY, cz, 0.12, slitH, 0.24, NEON_GLOW.cyan, { seed: spec.seed + 2110 });
    ctx.neon.addBox(cx, slitY, cz + d / 2 + 0.08, 0.24, slitH, 0.12, NEON_GLOW.warm, { seed: spec.seed + 2111 });
  }
  void tiers;
}

// ---------------------------------------------------------------------------
// Special harbor buildings
// ---------------------------------------------------------------------------

function buildClockTower(ctx, spec) {
  const { cx, cz, baseY } = spec;
  const rng = new RNG(spec.seed * 3 + 7);
  const colors = {
    body: mixColor(PALETTE.brick, PALETTE.rust, 0.35),
    body2: mixColor(PALETTE.cream, PALETTE.sand, 0.4),
    trim: PALETTE.cream,
    roof: mixColor(PALETTE.rust, PALETTE.slate, 0.35),
    pier: mixColor(PALETTE.brick, PALETTE.plum, 0.3),
  };
  const cfg = WIN_CFG.harbor;

  // Lower tower shaft
  const lower = { y0: baseY, y1: baseY + 5.4, w: 4.3, d: 4.3, tier: 0 };
  bBox(ctx, spec, ctx.lit, cx, lower.y0, cz, lower.w, lower.y1 - lower.y0, lower.d, colors.body, {
    jitter: 0.06,
    seed: spec.seed + 1,
    topColor: colors.trim,
  });
  // Corner piers
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      bBox(ctx, spec, ctx.lit, cx + sx * 1.96, lower.y0, cz + sz * 1.96, 0.56, 5.4, 0.56, colors.pier, { jitter: 0.05, seed: spec.seed + 10 + sx + sz * 2 });
    }
  }
  // Tall narrow windows + door
  for (let side = 0; side < 4; side++) {
    for (let c = 0; c < 2; c++) {
      const along = (c - 0.5) * 1.55;
      addPane(ctx, side, cx, cz, 4.3, 4.3, along, baseY + 0.8, 0.6, 1.5, WINDOW_WARM[(side + c) % WINDOW_WARM.length], spec.seed + 20 + side * 3 + c);
      addPane(ctx, side, cx, cz, 4.3, 4.3, along, baseY + 3.02, 0.6, 1.1, c === 0 ? WINDOW_WARM[2] : WINDOW_COOL[0], spec.seed + 30 + side * 3 + c);
    }
  }
  // Belt
  bBox(ctx, spec, ctx.lit, cx, lower.y1 - 0.15, cz, 4.5, 0.3, 4.5, colors.trim, { jitter: 0.04, seed: spec.seed + 40 });

  // Clock stage
  const stageY0 = lower.y1;
  const stageH = 2.9;
  const sw = 3.5;
  bBox(ctx, spec, ctx.lit, cx, stageY0, cz, sw, stageH, sw, colors.body2, { jitter: 0.05, seed: spec.seed + 50, topColor: colors.trim });
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      bBox(ctx, spec, ctx.lit, cx + sx * 1.58, stageY0, cz + sz * 1.58, 0.44, stageH, 0.44, colors.trim, { jitter: 0.04, seed: spec.seed + 55 + sx + sz * 2 });
    }
  }
  // Clock faces on four sides
  const clockY = stageY0 + 1.15;
  const clockSize = 1.45;
  for (let side = 0; side < 4; side++) {
    addPane(ctx, side, cx, cz, sw, sw, 0, clockY, clockSize, clockSize, WINDOW_WARM[1], spec.seed + 60 + side);
    // Hands (thin dark boxes slightly proud of the clock face)
    const off = sw / 2 + 0.13;
    for (let h = 0; h < 2; h++) {
      const hh = h === 0 ? 0.62 : 0.42;
      if (side === 0) {
        ctx.lit.addBox(cx + off, clockY + clockSize / 2 - hh, cz + (h === 0 ? 0.08 : -0.12), 0.06, hh, 0.09, PALETTE.ink, { seed: spec.seed + 70 + h });
        if (h === 1) ctx.lit.addBox(cx + off, clockY + clockSize / 2 - 0.2, cz, 0.06, 0.09, 0.42, PALETTE.ink, { seed: spec.seed + 72 });
      } else if (side === 1) {
        ctx.lit.addBox(cx - off, clockY + clockSize / 2 - hh, cz + (h === 0 ? 0.08 : -0.12), 0.06, hh, 0.09, PALETTE.ink, { seed: spec.seed + 70 + h });
        if (h === 1) ctx.lit.addBox(cx - off, clockY + clockSize / 2 - 0.2, cz, 0.06, 0.09, 0.42, PALETTE.ink, { seed: spec.seed + 73 });
      } else if (side === 2) {
        ctx.lit.addBox(cx + (h === 0 ? 0.08 : -0.12), clockY + clockSize / 2 - hh, cz + off, 0.09, hh, 0.06, PALETTE.ink, { seed: spec.seed + 70 + h });
        if (h === 1) ctx.lit.addBox(cx, clockY + clockSize / 2 - 0.2, cz + off, 0.42, 0.09, 0.06, PALETTE.ink, { seed: spec.seed + 74 });
      } else {
        ctx.lit.addBox(cx + (h === 0 ? 0.08 : -0.12), clockY + clockSize / 2 - hh, cz - off, 0.09, hh, 0.06, PALETTE.ink, { seed: spec.seed + 70 + h });
        if (h === 1) ctx.lit.addBox(cx, clockY + clockSize / 2 - 0.2, cz - off, 0.42, 0.09, 0.06, PALETTE.ink, { seed: spec.seed + 75 });
      }
    }
  }
  // Cornice / belfry
  const corY = stageY0 + stageH;
  bBox(ctx, spec, ctx.lit, cx, corY, cz, 4.0, 0.36, 4.0, colors.trim, { jitter: 0.04, seed: spec.seed + 80 });
  bBox(ctx, spec, ctx.lit, cx, corY + 0.36, cz, 3.1, 0.8, 3.1, colors.body, { jitter: 0.05, seed: spec.seed + 81 });
  // Stepped pyramid roof
  let y = corY + 1.16;
  const roofSteps = [
    [3.2, 0.7],
    [2.45, 0.62],
    [1.7, 0.58],
    [1.0, 0.55],
    [0.5, 0.4],
  ];
  roofSteps.forEach(([rw, rh], i) => {
    if (y + rh > spec.capTop - 0.55) return;
    bBox(ctx, spec, ctx.lit, cx, y, cz, rw, rh, rw, i % 2 === 0 ? colors.roof : mixColor(PALETTE.rust, PALETTE.brick, 0.5), {
      jitter: 0.06,
      seed: spec.seed + 90 + i,
    });
    y += rh;
  });
  // Finial + weathervane
  if (y + 0.6 <= spec.capTop - 0.3) {
    bBox(ctx, spec, ctx.lit, cx, y, cz, 0.16, 0.7, 0.16, PALETTE.ink, { seed: spec.seed + 96 });
    y += 0.7;
    bBox(ctx, spec, ctx.lit, cx, y - 0.2, cz, 0.7, 0.1, 0.1, PALETTE.ink, { seed: spec.seed + 97 });
  }
  addWarningLamp(ctx, spec, cx, y, cz, 0);
  void cfg;
  void rng;
}

function buildLighthouse(ctx, spec) {
  const { cx, cz, baseY } = spec;
  const cream = mixColor(PALETTE.cream, PALETTE.sand, 0.25);
  const red = mixColor(PALETTE.brick, PALETTE.rust, 0.35);
  const dark = mixColor(PALETTE.ink, PALETTE.slate, 0.35);
  // Tapered stacked bands
  const bands = [
    { w: 2.95, h: 1.45, color: red },
    { w: 2.75, h: 1.35, color: cream },
    { w: 2.55, h: 1.4, color: red },
    { w: 2.3, h: 1.35, color: cream },
    { w: 2.05, h: 1.4, color: red },
  ];
  let y = baseY;
  bands.forEach((b, i) => {
    bBox(ctx, spec, ctx.lit, cx, y, cz, b.w, b.h, b.w, b.color, { jitter: 0.06, seed: spec.seed + 10 + i });
    y += b.h;
  });
  // Tiny slit windows
  for (let i = 0; i < 4; i++) {
    const wy = baseY + 0.95 + i * 1.35;
    if (wy + 0.6 > y - 0.3) break;
    const ww = 2.95 - i * 0.28;
    addPane(ctx, 2, cx, cz, ww, ww, 0.15, wy, 0.42, 0.62, i % 2 ? WINDOW_WARM[2] : WINDOW_COOL[1], spec.seed + 30 + i);
    addPane(ctx, 0, cx, cz, ww, ww, -0.15, wy, 0.42, 0.62, WINDOW_WARM[1], spec.seed + 35 + i);
  }
  // Gallery deck
  const galleryY = y;
  bBox(ctx, spec, ctx.lit, cx, galleryY, cz, 3.15, 0.28, 3.15, dark, { jitter: 0.04, seed: spec.seed + 41 });
  // Railing posts
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      bBox(ctx, spec, ctx.lit, cx + sx * 1.44, galleryY + 0.28, cz + sz * 1.44, 0.12, 0.52, 0.12, dark, { seed: spec.seed + 43 + sx + sz * 2 });
    }
  }
  for (let side = 0; side < 4; side++) {
    if (side === 0) bBox(ctx, spec, ctx.lit, cx + 1.44, galleryY + 0.74, cz, 0.08, 0.08, 2.9, dark, { seed: spec.seed + 46 });
    else if (side === 1) bBox(ctx, spec, ctx.lit, cx - 1.44, galleryY + 0.74, cz, 0.08, 0.08, 2.9, dark, { seed: spec.seed + 47 });
    else if (side === 2) bBox(ctx, spec, ctx.lit, cx, galleryY + 0.74, cz + 1.44, 2.9, 0.08, 0.08, dark, { seed: spec.seed + 48 });
    else bBox(ctx, spec, ctx.lit, cx, galleryY + 0.74, cz - 1.44, 2.9, 0.08, 0.08, dark, { seed: spec.seed + 49 });
  }
  // Lamp room: bright glowing lantern panes with corner posts
  const lampY = galleryY + 0.28;
  const lampH = 1.45;
  const lw = 1.55;
  bBox(ctx, spec, ctx.lit, cx - lw / 2 + 0.05, lampY, cz - lw / 2 + 0.05, 0.16, lampH, 0.16, dark, { seed: spec.seed + 50 });
  bBox(ctx, spec, ctx.lit, cx + lw / 2 - 0.05, lampY, cz - lw / 2 + 0.05, 0.16, lampH, 0.16, dark, { seed: spec.seed + 51 });
  bBox(ctx, spec, ctx.lit, cx - lw / 2 + 0.05, lampY, cz + lw / 2 - 0.05, 0.16, lampH, 0.16, dark, { seed: spec.seed + 52 });
  bBox(ctx, spec, ctx.lit, cx + lw / 2 - 0.05, lampY, cz + lw / 2 - 0.05, 0.16, lampH, 0.16, dark, { seed: spec.seed + 53 });
  for (let side = 0; side < 4; side++) {
    addPane(ctx, side, cx, cz, lw, lw, 0, lampY + 0.12, lw - 0.28, lampH - 0.24, glow('#fff0c0', 2.2), spec.seed + 55 + side);
  }
  // Cone roof
  let ry = lampY + lampH;
  const roofColor = mixColor(PALETTE.rust, PALETTE.ink, 0.35);
  const steps = [
    [2.0, 0.36],
    [1.55, 0.32],
    [1.1, 0.3],
    [0.62, 0.28],
  ];
  steps.forEach(([rw, rh], i) => {
    if (ry + rh > spec.capTop - 0.45) return;
    bBox(ctx, spec, ctx.lit, cx, ry, cz, rw, rh, rw, i % 2 ? roofColor : mixColor(PALETTE.brick, PALETTE.rust, 0.4), {
      jitter: 0.05,
      seed: spec.seed + 60 + i,
    });
    ry += rh;
  });
  bBox(ctx, spec, ctx.lit, cx, ry, cz, 0.16, 0.35, 0.16, dark, { seed: spec.seed + 68 });
  addWarningLamp(ctx, spec, cx, ry + 0.35, cz, 1);
}

// ---------------------------------------------------------------------------
// Generic building entry point
// ---------------------------------------------------------------------------

function buildBuilding(ctx, spec) {
  if (spec.style === 'clock') {
    buildClockTower(ctx, spec);
    return;
  }
  if (spec.style === 'lighthouse') {
    buildLighthouse(ctx, spec);
    return;
  }
  const district = spec.district;
  const pal = DISTRICTS[district];
  const rng = new RNG(spec.seed * 37 + 11);
  const cfg = WIN_CFG[district];
  const facade = pick(rng, pal.facades);
  const trim = pick(rng, pal.trims);
  const roof = pick(rng, pal.roofs);
  const colors = {
    facade,
    trim,
    roof,
    pier: rng.chance(0.5) ? trim : mixColor(facade, PALETTE.ink, 0.28),
  };

  const tiers = makeTiers(spec);
  // Body + facade dressing per tier
  for (const t of tiers) {
    const bodyColor = t.tier === 0 ? facade : mixColor(facade, trim, 0.1 + t.tier * 0.06);
    bBox(ctx, spec, ctx.lit, spec.cx, t.y0, spec.cz, t.w, t.y1 - t.y0, t.d, bodyColor, {
      jitter: 0.055,
      seed: spec.seed + t.tier * 19,
      topColor: t.top ? roof : undefined,
    });
    dressTier(ctx, spec, t, colors, cfg, rng);
  }

  addGardenLedges(ctx, spec, tiers, rng);

  if (district === 'neon') addNeonExtras(ctx, spec, tiers, colors, rng);
  else if (district === 'harbor') addHarborExtras(ctx, spec, tiers, colors, rng);
  else if (district === 'garden') addGardenExtras(ctx, spec, tiers, colors, rng);
  else addCentralExtras(ctx, spec, tiers, colors, rng);

  buildRoof(ctx, spec, tiers[tiers.length - 1], colors, rng);
}

export function buildSpireAndBuildings(ctx, plan) {
  buildSpire(ctx);
  for (const spec of plan.buildings) {
    buildBuilding(ctx, spec);
  }
}
