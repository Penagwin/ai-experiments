import * as THREE from 'three';
import {
  ISLANDS,
  ISLAND_BY_ID,
  STATION_U,
  TRACK_CURVE,
  distanceToTrack,
  groundAt,
  islandEdge,
} from './layout.js';
import {
  BoxMeshBuilder,
  TAU,
  addVoxelSign,
  clamp,
  hdrColor,
  makeClockFaceTexture,
  mulberry32,
  valueNoise,
  voxelTextRows,
} from './utils.js';

// ---------------------------------------------------------------------------
// Palette
// ---------------------------------------------------------------------------
const HDR = {
  warm: [hdrColor(0xffb45c, 2.5), hdrColor(0xffcf82, 2.45), hdrColor(0xffe4b0, 2.3), hdrColor(0xff9a50, 2.4)],
  cool: [hdrColor(0x78e6ff, 2.35), hdrColor(0xa8d8ff, 2.25), hdrColor(0xd8f4ff, 2.2), hdrColor(0x62c9ff, 2.3)],
  pink: [hdrColor(0xff5fae, 2.55), hdrColor(0xff8fcb, 2.45), hdrColor(0xd27bff, 2.35), hdrColor(0xff7c9e, 2.4)],
  gold: [hdrColor(0xffc45c, 2.65), hdrColor(0xffd98c, 2.5), hdrColor(0xffac48, 2.55)],
  neonCyan: hdrColor(0x5fe8ff, 2.6),
  neonPink: hdrColor(0xff5fae, 2.7),
  neonGold: hdrColor(0xffc45c, 2.75),
  neonViolet: hdrColor(0xb184ff, 2.6),
  neonRed: hdrColor(0xff6054, 2.6),
  lantern: hdrColor(0xffc978, 2.7),
};

const GLASS = new THREE.Color(0x1e2a58);

const DECO_PALS = [
  { wall: 0xf3dfbc, wall2: 0xfbeacf, wall3: 0xe8c696, trim: 0xe7ad55, accent: 0x3f8f8a, roof: 0x2f6e79, plinth: 0x9f8e96, frame: 0x2f6e79 },
  { wall: 0xe98d73, wall2: 0xf4c3a2, wall3: 0xf7dfc0, trim: 0xffd27a, accent: 0x3d8584, roof: 0x315d72, plinth: 0x8e7d8c, frame: 0x3d8584 },
  { wall: 0xcdb6dc, wall2: 0xeadcf0, wall3: 0xf5ead8, trim: 0xffcc7a, accent: 0xc7607e, roof: 0x5a3f86, plinth: 0x8f83a0, frame: 0x5a3f86 },
  { wall: 0xf0cf87, wall2: 0xf7e2b4, wall3: 0xfaf0d6, trim: 0xfff0d0, accent: 0x3e8b8c, roof: 0x2f5d68, plinth: 0x9c8d90, frame: 0x2f5d68 },
  { wall: 0xf2c4b2, wall2: 0xfae2d2, wall3: 0xf6ecd9, trim: 0xd98d55, accent: 0x4d8f95, roof: 0x365a7e, plinth: 0xa18f96, frame: 0x4d8f95 },
];

const GLASS_PALS = [
  { body: 0x1c2654, body2: 0x253572, trim: 0x39508c, neon: HDR.neonCyan, lit: [...HDR.cool, ...HDR.warm] },
  { body: 0x272250, body2: 0x38306e, trim: 0x4c448c, neon: HDR.neonPink, lit: [...HDR.pink, ...HDR.warm] },
  { body: 0x1b2c52, body2: 0x284570, trim: 0x3d6390, neon: HDR.neonGold, lit: [...HDR.warm, ...HDR.cool] },
  { body: 0x2d214e, body2: 0x413166, trim: 0x5c4a8a, neon: HDR.neonViolet, lit: [...HDR.pink, ...HDR.cool, ...HDR.warm] },
];

const BRICK_PALS = [
  { wall: 0xc96752, roof: 0x2f5f70, trim: 0xf1d6ac, accent: 0x3d8c88, awning: 0xf2c46a },
  { wall: 0xe3b47e, roof: 0x8c4444, trim: 0xfff0d0, accent: 0xc95c52, awning: 0xd85e50 },
  { wall: 0xe8cda5, roof: 0x3c7a83, trim: 0xfff3db, accent: 0xd98d55, awning: 0x3f8f8a },
  { wall: 0xd9878e, roof: 0x384a7c, trim: 0xfff0dc, accent: 0x7c5ca8, awning: 0xffd27a },
  { wall: 0xc98a5f, roof: 0x2f5b6c, trim: 0xf8e2bc, accent: 0x4d8f8c, awning: 0x56a698 },
  { wall: 0xeee0c7, roof: 0x9b4d4d, trim: 0xfff6e3, accent: 0xce7c5d, awning: 0xe0745a },
  { wall: 0x9a7aad, roof: 0x364a7e, trim: 0xf5e4cf, accent: 0xd38a6a, awning: 0xffcf87 },
  { wall: 0x7fa7b4, roof: 0x7d4248, trim: 0xf5ead6, accent: 0x3e8b8c, awning: 0xf4bf6c },
];

const PASTEL_PALS = [
  { wall: 0xe9889c, accent: 0x3f8b8d, trim: 0xfff0dc, neon: HDR.neonCyan, lit: [...HDR.warm, ...HDR.cool] },
  { wall: 0x7cc4ad, accent: 0x355a8c, trim: 0xfff3df, neon: HDR.neonPink, lit: [...HDR.warm, ...HDR.pink] },
  { wall: 0x7fa9de, accent: 0xf2c46a, trim: 0xfff2dc, neon: HDR.neonGold, lit: [...HDR.warm, ...HDR.cool] },
  { wall: 0xf2cf7d, accent: 0x3e7d88, trim: 0xfff7e8, neon: HDR.neonCyan, lit: [...HDR.warm, ...HDR.cool] },
  { wall: 0xb596d8, accent: 0x36518b, trim: 0xfff0dd, neon: HDR.neonPink, lit: [...HDR.pink, ...HDR.warm] },
  { wall: 0xf2a07c, accent: 0x3b7f85, trim: 0xfff3e0, neon: HDR.neonGold, lit: [...HDR.warm, ...HDR.pink] },
  { wall: 0xe27a67, accent: 0x2f5c7c, trim: 0xfff0d8, neon: HDR.neonCyan, lit: [...HDR.warm, ...HDR.cool] },
];

const GARDEN_PALS = [
  { wall: 0xf1e0c2, wall2: 0xf8edd7, trim: 0xd9a65a, accent: 0xe58b6f, leaf: 0x5f9a62 },
  { wall: 0xe9cfa5, wall2: 0xf5e4c7, trim: 0xd09255, accent: 0x4c9690, leaf: 0x6aa565 },
  { wall: 0xf2d3c4, wall2: 0xf9e6d8, trim: 0xc98b5f, accent: 0x4b8f98, leaf: 0x5c9c68 },
  { wall: 0xd9d0e2, wall2: 0xeee8f2, trim: 0xdca85f, accent: 0xc7687f, leaf: 0x649e70 },
];

const LEAF_GREENS = [0x5c9455, 0x72a85b, 0x4f8a5a, 0x86b566, 0x3f7e58, 0x699a4a];
const LEAF_BLOSSOM = [0xffa9c4, 0xffc0d2, 0xf58fb4, 0xffe0e6, 0xe887b0, 0xffd0a8];
const LEAF_AUTUMN = [0xe07a55, 0xf09a58, 0xc95c52, 0xf3b267, 0xd86b6b];

const tempColor = new THREE.Color();
const tinted = (hex, mul = 1) => new THREE.Color(hex).multiplyScalar(mul);

// ---------------------------------------------------------------------------
// Low-level facade helpers
// ---------------------------------------------------------------------------

/** Places a box on the surface of a facade. `plane` is the surface coordinate. */
function faceBox(batch, axis, sign, plane, u, y, w, h, depth, color) {
  if (axis === 'z') batch.add(u, y, plane + (sign * depth) / 2, w, h, depth, color);
  else batch.add(plane + (sign * depth) / 2, y, u, depth, h, w, color);
}

/**
 * Regular grid of windows on one facade. Lit windows go to the glow batch (HDR),
 * unlit ones become dark glass voxels.
 */
function addWindowGrid(ctx, o) {
  const { solidBatch, glowBatch } = ctx;
  const { axis, sign, plane, uCenter, halfSpan, yStart, yEnd, floorH, bay, winW, winH, litProb, palette, rng } = o;
  const glass = o.glass || GLASS;
  const usable = Math.max(0.4, halfSpan * 2 - 1.0);
  const cols = Math.max(1, Math.floor(usable / bay));
  const spacing = Math.min(bay, usable / cols);
  const u0 = uCenter - (spacing * (cols - 1)) / 2;
  const rows = Math.max(1, Math.floor((yEnd - yStart) / floorH + 1e-4) + 1);
  const colBias = [];
  for (let c = 0; c < cols; c++) colBias.push(rng() < (o.colBias ?? 0.16) ? rng.range(0.2, 0.45) : rng.range(0.8, 1.12));
  for (let r = 0; r < rows; r++) {
    const y = yStart + r * floorH;
    const rowMul = rng() < (o.floorBias ?? 0.14) ? rng.range(0.25, 0.5) : 1.0;
    for (let c = 0; c < cols; c++) {
      const u = u0 + c * spacing;
      const p = clamp(litProb * rowMul * colBias[c], 0.03, 0.97);
      const lit = rng() < p;
      if (lit) {
        const base = palette[Math.floor(rng() * palette.length)];
        const col = base.clone().multiplyScalar(rng.range(0.8, 1.14));
        faceBox(glowBatch, axis, sign, plane, u, y, winW, winH, 0.16, col);
      } else {
        const col = glass.clone().multiplyScalar(rng.range(0.8, 1.15));
        faceBox(solidBatch, axis, sign, plane, u, y, winW, winH, 0.12, col);
      }
      if (o.sill) {
        faceBox(solidBatch, axis, sign, plane, u, y - winH / 2 - 0.15, winW + 0.36, 0.18, 0.34, o.sill);
      }
      if (o.mullion) {
        faceBox(solidBatch, axis, sign, plane, u + winW * 0.5 + (spacing - winW) * 0.5, y, 0.16, floorH * 0.9, 0.26, o.mullion);
      }
    }
  }
}

/** Four-sided decorative ground floor with shop windows and striped awnings. */
function addGroundFloor(ctx, o) {
  const { solidBatch, glowBatch } = ctx;
  const { cx, cz, baseY, w, d, fh, rng, bodyColor, plinthColor, awningColorA, awningColorB, trimColor, shopPalette } = o;
  // plinth
  solidBatch.add(cx, baseY + 0.22, cz, w + 0.7, 0.44, d + 0.7, tinted(plinthColor));
  const faces = [
    { axis: 'z', sign: 1, plane: cz + d / 2, uCenter: cx, half: w / 2 },
    { axis: 'z', sign: -1, plane: cz - d / 2, uCenter: cx, half: w / 2 },
    { axis: 'x', sign: 1, plane: cx + w / 2, uCenter: cz, half: d / 2 },
    { axis: 'x', sign: -1, plane: cx - w / 2, uCenter: cz, half: d / 2 },
  ];
  const palette = shopPalette || [...HDR.warm, ...HDR.gold];
  for (const f of faces) {
    const n = Math.max(1, Math.floor((f.half * 2 - 1.2) / 2.2));
    const spacing = Math.min(2.2, (f.half * 2 - 1.2) / n);
    const u0 = f.uCenter - (spacing * (n - 1)) / 2;
    for (let i = 0; i < n; i++) {
      const u = u0 + i * spacing;
      const lit = rng() < 0.68;
      if (lit) {
        const col = palette[Math.floor(rng() * palette.length)].clone().multiplyScalar(rng.range(0.78, 1.08));
        faceBox(glowBatch, f.axis, f.sign, f.plane, u, baseY + fh * 0.52, 1.55, 1.65, 0.18, col);
      } else {
        faceBox(solidBatch, f.axis, f.sign, f.plane, u, baseY + fh * 0.52, 1.5, 1.6, 0.12, GLASS.clone());
      }
      // door jambs at the sides of shops
      faceBox(solidBatch, f.axis, f.sign, f.plane, u - 0.92, baseY + fh * 0.52, 0.2, 2.1, 0.2, tinted(trimColor));
      faceBox(solidBatch, f.axis, f.sign, f.plane, u + 0.92, baseY + fh * 0.52, 0.2, 2.1, 0.2, tinted(trimColor));
    }
    // striped awning just below the first floor belt
    const awningW = f.half * 2 - 0.7;
    if (awningW > 1.2) {
      const stripes = Math.max(2, Math.round(awningW / 1.1));
      const sw = awningW / stripes;
      for (let s = 0; s < stripes; s++) {
        const u = f.uCenter - awningW / 2 + sw * (s + 0.5);
        const col = (s % 2 === 0 ? awningColorA : awningColorB) || 0xf2c46a;
        faceBox(solidBatch, f.axis, f.sign, f.plane + f.sign * 0.34, u, baseY + fh - 0.38, sw * 0.96, 0.24, 0.95, tinted(col));
        // scalloped edge
        faceBox(solidBatch, f.axis, f.sign, f.plane + f.sign * 0.74, u, baseY + fh - 0.56, sw * 0.96, 0.2, 0.18, tinted(col, 0.82));
      }
    }
  }
}

/** Builds a stepped voxel hip roof. Returns top Y. */
function addHipRoof(solidBatch, cx, cz, yTop, w, d, roofColor, rng, trimColor) {
  let ww = w + 1.2;
  let dd = d + 1.2;
  let y = yTop;
  // eave slab
  solidBatch.add(cx, y + 0.22, cz, ww, 0.44, dd, tinted(roofColor, 0.82));
  y += 0.44;
  const layers = 3 + (ww > 8 ? 1 : 0);
  for (let i = 0; i < layers; i++) {
    const shrink = i === 0 ? 0.9 : 1.8;
    ww = Math.max(1.2, ww - shrink);
    dd = Math.max(1.2, dd - shrink);
    const h = i === layers - 1 ? 0.9 : 0.72;
    const c = tinted(roofColor, 0.95 + 0.09 * i + rng.range(-0.04, 0.04));
    solidBatch.add(cx, y + h / 2, cz, ww, h, dd, c);
    y += h;
  }
  // gold ridge cap
  const capW = Math.max(0.8, ww - 0.6);
  solidBatch.add(cx, y + 0.2, cz, capW, 0.4, Math.max(0.8, dd * 0.55), tinted(trimColor || 0xffd27a, 0.95));
  return y + 0.4;
}

/** Warm-lit planter box with a little shrub. */
function addPlanter(solidBatch, x, y, z, w, d, rng, leafHex = 0x5f9a62) {
  solidBatch.add(x, y + 0.22, z, w, 0.44, d, tinted(0x9a7a70, rng.range(0.9, 1.1)));
  const n = Math.max(1, Math.round(w / 0.9));
  for (let i = 0; i < n; i++) {
    const lx = x - w / 2 + (i + 0.5) * (w / n);
    const s = rng.range(0.55, 0.82);
    const c = tinted(rng.pick([leafHex, 0x6ca45c, 0x4f8a5a]), rng.range(0.85, 1.12));
    solidBatch.add(lx, y + 0.5 + s * 0.35, z + rng.range(-0.12, 0.12), s, s, Math.min(d * 0.78, s), c);
  }
}

/** Small voxel tree. `blossom` picks pink/white foliage. */
export function addTree(solidBatch, x, baseY, z, rng, opts = {}) {
  const scale = opts.scale ?? rng.range(0.82, 1.16);
  const style = opts.style || rng.pick(['round', 'round', 'round', 'tall', 'blossom']);
  let trunkH = 2.6 * scale;
  let leafHexes = LEAF_GREENS;
  if (style === 'tall') {
    trunkH = 1.8 * scale;
    leafHexes = LEAF_GREENS;
  } else if (style === 'blossom') {
    trunkH = 2.2 * scale;
    leafHexes = LEAF_BLOSSOM;
  } else if (style === 'autumn') {
    leafHexes = LEAF_AUTUMN;
  }
  const trunkC = tinted(rng.pick([0x6d4a3f, 0x7c5545, 0x5f403c]), rng.range(0.9, 1.08));
  const tw = 0.5 * scale;
  solidBatch.add(x, baseY + trunkH / 2, z, tw, trunkH, tw, trunkC);
  if (style === 'tall') {
    const layers = 4;
    for (let i = 0; i < layers; i++) {
      const t = i / (layers - 1);
      const w = (2.3 - Math.abs(t - 0.35) * 2.2) * scale;
      const c = tinted(rng.pick(leafHexes), rng.range(0.85, 1.12));
      solidBatch.add(x, baseY + trunkH + 0.5 * scale + i * 1.05 * scale, z, w, 1.2 * scale, w, c, rng.range(-0.12, 0.12));
    }
    // tip
    solidBatch.add(x, baseY + trunkH + 0.5 * scale + layers * 1.05 * scale, z, 0.7 * scale, 1.0 * scale, 0.7 * scale, tinted(rng.pick(leafHexes), 1.05));
  } else {
    const crownY = baseY + trunkH + 1.0 * scale;
    const blobs = 4 + (rng() < 0.4 ? 1 : 0);
    solidBatch.add(x, crownY, z, 2.1 * scale, 1.7 * scale, 2.1 * scale, tinted(rng.pick(leafHexes), rng.range(0.86, 1.1)), rng.range(-0.2, 0.2));
    for (let i = 0; i < blobs; i++) {
      const ang = (i / blobs) * TAU + rng.range(-0.4, 0.4);
      const r = rng.range(0.78, 1.15) * scale;
      const s = rng.range(1.1, 1.55) * scale;
      solidBatch.add(
        x + Math.cos(ang) * r,
        crownY + rng.range(-0.55, 0.45) * scale,
        z + Math.sin(ang) * r,
        s, s * rng.range(0.82, 1.05), s,
        tinted(rng.pick(leafHexes), rng.range(0.82, 1.12)),
        rng.range(-0.35, 0.35)
      );
    }
    solidBatch.add(x + rng.range(-0.3, 0.3), crownY + 1.2 * scale, z + rng.range(-0.3, 0.3), 1.35 * scale, 1.05 * scale, 1.35 * scale, tinted(rng.pick(leafHexes), 1.08), rng.range(-0.3, 0.3));
  }
}

/** Street lamp: dark post, curved arm, glowing lantern cube. */
export function addLamp(ctx, x, baseY, z, rng, opts = {}) {
  const { solidBatch, glowBatch } = ctx;
  const h = opts.h ?? 3.4;
  const rot = opts.rot ?? rng.range(0, TAU);
  const metal = tinted(0x2c2949, rng.range(0.9, 1.1));
  solidBatch.add(x, baseY + 0.2, z, 0.55, 0.4, 0.55, metal);
  solidBatch.add(x, baseY + h / 2, z, 0.26, h, 0.26, metal);
  const dx = Math.cos(rot) * 0.45;
  const dz = Math.sin(rot) * 0.45;
  solidBatch.add(x + dx, baseY + h + 0.02, z + dz, 0.85, 0.2, 0.85, metal, rot);
  const gl = (opts.glow || HDR.lantern).clone().multiplyScalar(rng.range(0.88, 1.08));
  glowBatch.add(x + dx * 1.25, baseY + h - 0.34, z + dz * 1.25, 0.52, 0.62, 0.52, gl);
  solidBatch.add(x + dx * 1.25, baseY + h - 0.02, z + dz * 1.25, 0.72, 0.16, 0.72, metal, rot);
}

/** Tiny voxel pedestrian. */
function addPerson(ctx, x, baseY, z, rng) {
  const { solidBatch } = ctx;
  const body = tinted(rng.pick([0xe25d58, 0x3f8f8a, 0xf2c46a, 0x6a70c8, 0xe58aa8, 0x5b9bd5, 0xf2a07c, 0x7c5ca8, 0xf5ead6]), rng.range(0.85, 1.1));
  const h = rng.range(0.8, 0.95);
  const yaw = rng.range(0, TAU);
  solidBatch.add(x, baseY + h, z, 0.46, 0.9, 0.36, body, yaw);
  solidBatch.add(x, baseY + h * 2 + 0.06, z, 0.36, 0.36, 0.36, tinted(rng.pick([0xf2c9a5, 0xd9a37a, 0x9c6b52, 0xf5d7bb]), 1), yaw);
  if (rng() < 0.3) solidBatch.add(x, baseY + h * 2 + 0.3, z, 0.5, 0.16, 0.5, body, yaw);
}

/** Voxel market stall with a striped canopy. */
function addStall(ctx, x, baseY, z, rng, rot = 0) {
  const { solidBatch, glowBatch } = ctx;
  const cA = rng.pick([0xe25d58, 0x3f8f8a, 0xe58aa8, 0xf2c46a]);
  const cB = 0xfff0d8;
  const wood = tinted(0x8c5a45, 0.95);
  const cos = Math.cos(rot), sin = Math.sin(rot);
  const local = (u, v) => [x + u * cos + v * sin, z - u * sin + v * cos];
  for (const [u, v] of [[-1.4, -1.0], [1.4, -1.0], [-1.4, 1.0], [1.4, 1.0]]) {
    const [px, pz] = local(u, v);
    solidBatch.add(px, baseY + 1.4, pz, 0.24, 2.8, 0.24, wood);
  }
  const [cx, cz] = local(0, 0);
  solidBatch.add(cx, baseY + 1.0, cz, 3.2, 0.3, 2.2, tinted(0xb98a62), rot);
  // goods
  for (let i = 0; i < 5; i++) {
    const [gx, gz] = local(-1.2 + i * 0.6, rng.range(-0.7, 0.7));
    solidBatch.add(gx, baseY + 1.32, gz, 0.4, 0.36, 0.4, tinted(rng.pick([0xf2c46a, 0xe25d58, 0x6fae62, 0xfff0d8, 0xd27bff, 0xf2a07c]), rng.range(0.85, 1.1)));
  }
  for (let i = 0; i < 6; i++) {
    const [ax, az] = local(-1.5 + i * 0.6, 0);
    solidBatch.add(ax, baseY + 2.88, az, 0.61, 0.26, 2.9, tinted(i % 2 ? cA : cB, rng.range(0.92, 1.06)), rot);
  }
  // hanging lantern
  const [lx, lz] = local(0, 1.35);
  glowBatch.add(lx, baseY + 2.45, lz, 0.36, 0.42, 0.36, HDR.lantern.clone().multiplyScalar(rng.range(0.9, 1.08)));
}

/** Catenary string of little glowing lanterns between two points. */
function addLanternString(ctx, a, b, sag, count, rng, colors) {
  const { solidBatch, glowBatch } = ctx;
  const rope = tinted(0x2a2648, 0.95);
  let prev = null;
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const p = new THREE.Vector3().lerpVectors(a, b, t);
    p.y -= sag * 4 * t * (1 - t);
    if (prev) solidBatch.addBeam(prev, p, 0.07, rope);
    if (i > 0 && i < count) {
      const c = rng.pick(colors).clone().multiplyScalar(rng.range(0.85, 1.08));
      glowBatch.add(p.x, p.y - 0.24, p.z, 0.3, 0.38, 0.3, c);
      solidBatch.add(p.x, p.y - 0.05, p.z, 0.16, 0.16, 0.16, rope);
      if (i % 2 === 0) solidBatch.add(p.x, p.y - 0.5, p.z, 0.1, 0.2, 0.1, tinted(0xd7a45a, 0.9));
    }
    prev = p;
  }
}

// ---------------------------------------------------------------------------
// Dynamic clocks
// ---------------------------------------------------------------------------
function createClockSystem(scene, solidBatch) {
  const clocks = [];
  const faceTex = makeClockFaceTexture('#ffb45c');
  const faceMat = new THREE.MeshBasicMaterial({
    map: faceTex,
    transparent: true,
    toneMapped: true,
    color: new THREE.Color(1.12, 1.06, 0.98),
    depthWrite: false,
  });
  const handMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.25 });
  const handCache = new Map();

  function handGeometry(radius, kind) {
    const key = `${radius.toFixed(2)}-${kind}`;
    if (handCache.has(key)) return handCache.get(key);
    const b = new BoxMeshBuilder({ ao: false });
    const dark = new THREE.Color(0x241b3f);
    const gold = new THREE.Color(0xffc45c);
    if (kind === 'hour') {
      b.box(0, radius * 0.26, 0, radius * 0.14, radius * 0.52, 0.16, dark);
      b.box(0, radius * 0.58, 0, radius * 0.22, radius * 0.2, 0.16, dark, { ry: Math.PI / 4 });
    } else {
      b.box(0, radius * 0.38, 0, radius * 0.1, radius * 0.76, 0.14, dark);
      b.box(0, radius * 0.78, 0, radius * 0.16, radius * 0.14, 0.14, dark, { ry: Math.PI / 4 });
    }
    b.box(0, 0, 0.05, radius * 0.2, radius * 0.2, 0.2, gold);
    const g = b.buildGeometry();
    handCache.set(key, g);
    return g;
  }

  /**
   * Adds a clock to a facade. (x,y,z) is the surface point, rotY turns local +z outward.
   */
  function addClock(x, y, z, radius, rotY, { backing = 0x2a2147 } = {}) {
    // square backing plate on the facade
    const plateW = radius * 2.35;
    solidBatch.add(x + Math.sin(rotY) * 0.06, y, z + Math.cos(rotY) * 0.06, plateW, plateW, 0.34, tinted(backing), rotY);
    // gold corner studs
    const g = new THREE.Group();
    g.position.set(x + Math.sin(rotY) * 0.3, y, z + Math.cos(rotY) * 0.3);
    g.rotation.y = rotY;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2.15, radius * 2.15), faceMat);
    face.position.z = 0.02;
    g.add(face);
    const hour = new THREE.Mesh(handGeometry(radius, 'hour'), handMat);
    const minute = new THREE.Mesh(handGeometry(radius, 'minute'), handMat);
    hour.position.z = 0.1;
    minute.position.z = 0.16;
    g.add(hour, minute);
    scene.add(g);
    clocks.push({ group: g, hour, minute });
  }

  function update(time) {
    // Simulated local time starts at 19:42 and advances one minute per second.
    const totalMinutes = 19 * 60 + 42 + time;
    const minuteA = -((totalMinutes % 60) / 60) * TAU;
    const hourA = -(((totalMinutes / 60) % 12) / 12) * TAU;
    for (const c of clocks) {
      c.minute.rotation.z = minuteA;
      c.hour.rotation.z = hourA;
    }
  }

  return { addClock, update, clocks };
}

// ---------------------------------------------------------------------------
// Central spire
// ---------------------------------------------------------------------------
const SPIRE = { x: 0, z: -4 };

function buildSpire(ctx, clocks) {
  const { solidBatch, glowBatch } = ctx;
  const { x: sx, z: sz } = SPIRE;
  const C = {
    stone: 0xcbb495, stoneDark: 0x968596, cream: 0xf4e0bd, ivory: 0xfff0d4, sand: 0xe4bf8f,
    gold: 0xecb35a, brightGold: 0xffd27a, teal: 0x3f8f8a, verdigris: 0x5aa99c, darkTeal: 0x2c5d6c,
    navy: 0x2a2b5c, slate: 0x4a4568, plum: 0x493567, rose: 0xd9878e,
  };

  // --- Stepped base --------------------------------------------------------
  solidBatch.add(sx, 1.0, sz, 18.0, 2.0, 18.0, tinted(C.stoneDark));
  solidBatch.add(sx, 2.2, sz, 17.0, 0.5, 17.0, tinted(C.brightGold, 0.95));
  solidBatch.add(sx, 4.0, sz, 15.8, 3.1, 15.8, tinted(C.stone));
  solidBatch.add(sx, 5.7, sz, 16.4, 0.45, 16.4, tinted(C.gold));
  solidBatch.add(sx, 7.0, sz, 14.2, 2.4, 14.2, tinted(C.cream));
  solidBatch.add(sx, 8.4, sz, 14.8, 0.45, 14.8, tinted(C.teal));
  // stairs and portals on four sides (y 2..8.4)
  for (const [rotY, face] of [[0, 'z+'], [Math.PI / 2, 'x+'], [Math.PI, 'z-'], [-Math.PI / 2, 'x-']]) {
    const dx = Math.sin(rotY), dz = Math.cos(rotY);
    // broad lower steps ascending from the plaza
    for (let s = 0; s < 4; s++) {
      const dist = 9.95 - s * 0.68;
      const h = 0.36 + s * 0.48;
      solidBatch.add(sx + dx * dist, 0.08 + h / 2, sz + dz * dist, face[0] === 'z' ? 6.2 - s * 0.15 : 1.0, h, face[0] === 'z' ? 1.0 : 6.2 - s * 0.15, tinted(C.stone, 0.88 + s * 0.03), rotY);
    }
    // portal frame
    const py = 5.6;
    const pf = 8.05;
    for (const off of [-2.0, 2.0]) {
      solidBatch.add(sx + dx * pf + (face[0] === 'z' ? off : 0), py, sz + dz * pf + (face[0] === 'x' ? off : 0), face[0] === 'z' ? 0.7 : 0.6, 4.2, face[0] === 'z' ? 0.6 : 0.7, tinted(C.brightGold), rotY);
    }
    solidBatch.add(sx + dx * pf, 7.55, sz + dz * pf, face[0] === 'z' ? 5.0 : 0.7, 0.65, face[0] === 'z' ? 0.7 : 5.0, tinted(C.teal), rotY);
    // glowing doorway
    const door = HDR.neonCyan.clone().multiplyScalar(0.7);
    solidBatch.add(sx + dx * (pf - 0.25), py - 0.25, sz + dz * (pf - 0.25), face[0] === 'z' ? 2.9 : 0.3, 3.6, face[0] === 'z' ? 0.3 : 2.9, tinted(C.navy), rotY);
    glowBatch.add(sx + dx * (pf - 0.1), py - 0.25, sz + dz * (pf - 0.1), face[0] === 'z' ? 2.1 : 0.14, 2.9, face[0] === 'z' ? 0.14 : 2.1, door, rotY);
    // split door glow with a gold mullion
    solidBatch.add(sx + dx * (pf + 0.02), py - 0.25, sz + dz * (pf + 0.02), face[0] === 'z' ? 0.22 : 0.16, 2.9, face[0] === 'z' ? 0.16 : 0.22, tinted(C.brightGold), rotY);
  }

  // --- Tier A: 12x12, y 8.4 .. 38.4 ----------------------------------------
  const yA0 = 8.4, yA1 = 38.4;
  solidBatch.add(sx, (yA0 + yA1) / 2, sz, 12.0, yA1 - yA0, 12.0, tinted(C.cream));
  // corner pilasters
  for (const cx of [-1, 1]) for (const cz of [-1, 1]) {
    solidBatch.add(sx + cx * 5.65, (yA0 + yA1) / 2, sz + cz * 5.65, 1.45, yA1 - yA0 + 0.2, 1.45, tinted(C.sand));
    solidBatch.add(sx + cx * 5.82, yA0 + 3.2, sz + cz * 5.82, 1.2, 0.5, 1.2, tinted(C.gold));
    solidBatch.add(sx + cx * 5.82, yA1 - 2.0, sz + cz * 5.82, 1.2, 0.5, 1.2, tinted(C.gold));
  }
  // face decoration: glowing vertical slots and flute strips, all 4 sides
  const faces = [
    { axis: 'z', sign: 1, plane: sz + 6 },
    { axis: 'z', sign: -1, plane: sz - 6 },
    { axis: 'x', sign: 1, plane: sx + 6 },
    { axis: 'x', sign: -1, plane: sx - 6 },
  ];
  for (const f of faces) {
    const uC = f.axis === 'z' ? sx : sz;
    // two tall cyan light slots
    for (const off of [-1.55, 1.55]) {
      faceBox(glowBatch, f.axis, f.sign, f.plane, uC + off, yA0 + 13.2, 0.62, 20.0, 0.16, HDR.cool[1].clone().multiplyScalar(0.88));
      faceBox(solidBatch, f.axis, f.sign, f.plane, uC + off - 0.62, yA0 + 13.2, 0.28, 21.0, 0.26, tinted(C.sand));
      faceBox(solidBatch, f.axis, f.sign, f.plane, uC + off + 0.62, yA0 + 13.2, 0.28, 21.0, 0.26, tinted(C.sand));
    }
    // gold bands
    for (const yy of [yA0 + 4.6, yA0 + 10.6, yA0 + 22.0, yA1 - 1.3]) {
      faceBox(solidBatch, f.axis, f.sign, f.plane, uC, yy, 8.2, 0.42, 0.34, tinted(yy === yA0 + 4.6 ? C.gold : C.brightGold, 0.96));
    }
    // small window rows between bands
    for (const yy of [yA0 + 7.4, yA0 + 13.6, yA0 + 19.0, yA0 + 25.2]) {
      for (const off of [-3.0, -1.55, 0, 1.55, 3.0]) {
        if (Math.abs(off) === 1.55 && yy < yA0 + 23) continue; // slots run here
        faceBox(solidBatch, f.axis, f.sign, f.plane + f.sign * 0.1, uC + off, yy, 0.75, 1.2, 0.14, GLASS.clone());
      }
    }
  }
  // Grand balcony / observation deck at y = 24.2
  const balY = yA0 + 15.8;
  solidBatch.add(sx, balY, sz, 15.4, 0.85, 15.4, tinted(C.darkTeal));
  solidBatch.add(sx, balY + 0.55, sz, 15.8, 0.25, 15.8, tinted(C.brightGold, 0.95));
  for (let i = -7; i <= 7; i++) {
    for (const side of [-1, 1]) {
      if (Math.abs(i) > 2) {
        solidBatch.add(sx + i, balY + 1.35, sz + side * 7.5, 0.36, 1.35, 0.36, tinted(i % 2 ? C.gold : C.cream), 0);
        solidBatch.add(sx + side * 7.5, balY + 1.35, sz + i, 0.36, 1.35, 0.36, tinted(i % 2 ? C.gold : C.cream), 0);
      }
    }
  }
  // corner lantern posts on balcony
  for (const cx of [-1, 1]) for (const cz of [-1, 1]) {
    solidBatch.add(sx + cx * 7.2, balY + 1.7, sz + cz * 7.2, 0.9, 2.0, 0.9, tinted(C.darkTeal));
    glowBatch.add(sx + cx * 7.2, balY + 3.1, sz + cz * 7.2, 0.78, 0.78, 0.78, HDR.lantern.clone().multiplyScalar(1.02));
    solidBatch.add(sx + cx * 7.2, balY + 3.62, sz + cz * 7.2, 1.05, 0.25, 1.05, tinted(C.brightGold));
  }

  // --- Tier B: 10x10, y 38.4 .. 58.4 --------------------------------------
  const yB0 = yA1, yB1 = 58.4;
  solidBatch.add(sx, (yB0 + yB1) / 2, sz, 10.0, yB1 - yB0, 10.0, tinted(C.ivory));
  for (const cx of [-1, 1]) for (const cz of [-1, 1]) {
    solidBatch.add(sx + cx * 4.65, (yB0 + yB1) / 2 + 1.5, sz + cz * 4.65, 1.25, yB1 - yB0 + 3.0, 1.25, tinted(C.sand));
    // little corner turrets rising above tier B
    solidBatch.add(sx + cx * 4.65, yB1 + 2.0, sz + cz * 4.65, 1.7, 3.4, 1.7, tinted(C.cream));
    solidBatch.add(sx + cx * 4.65, yB1 + 4.1, sz + cz * 4.65, 2.0, 0.55, 2.0, tinted(C.teal));
    solidBatch.add(sx + cx * 4.65, yB1 + 5.1, sz + cz * 4.65, 1.25, 1.5, 1.25, tinted(C.teal));
    solidBatch.add(sx + cx * 4.65, yB1 + 6.3, sz + cz * 4.65, 0.6, 1.2, 0.6, tinted(C.brightGold));
    glowBatch.add(sx + cx * 4.65, yB1 + 7.2, sz + cz * 4.65, 0.42, 0.42, 0.42, HDR.neonGold.clone());
  }
  for (const f of faces) {
    const uC = f.axis === 'z' ? sx : sz;
    const plane = f.axis === 'z' ? sz + f.sign * 5 : sx + f.sign * 5;
    // paired narrow lit windows and golden vertical stripes
    for (const off of [-2.7, 2.7]) {
      faceBox(solidBatch, f.axis, f.sign, plane, uC + off, (yB0 + yB1) / 2, 0.55, yB1 - yB0 - 2.3, 0.2, tinted(C.gold));
    }
    for (const off of [-1.15, 1.15]) {
      faceBox(glowBatch, f.axis, f.sign, plane, uC + off, (yB0 + yB1) / 2 - 1.0, 0.6, 12.2, 0.14, HDR.warm[1].clone().multiplyScalar(0.9));
      faceBox(solidBatch, f.axis, f.sign, plane, uC + off, yB1 - 4.2, 0.62, 1.1, 0.16, GLASS.clone());
    }
    // belt bands
    faceBox(solidBatch, f.axis, f.sign, plane, uC, yB0 + 0.5, 8.8, 0.5, 0.36, tinted(C.teal));
    faceBox(solidBatch, f.axis, f.sign, plane, uC, yB0 + 8.2, 8.6, 0.38, 0.3, tinted(C.gold));
    faceBox(solidBatch, f.axis, f.sign, plane, uC, yB1 - 0.45, 9.6, 0.6, 0.5, tinted(C.teal));
    // central golden medallion
    faceBox(solidBatch, f.axis, f.sign, plane, uC, yB0 + 8.2, 1.5, 1.5, 0.42, tinted(C.brightGold), 0);
  }
  // small balcony at tier B top
  solidBatch.add(sx, yB1 + 0.1, sz, 12.2, 0.5, 12.2, tinted(C.teal));
  solidBatch.add(sx, yB1 + 0.42, sz, 12.5, 0.2, 12.5, tinted(C.brightGold));

  // --- Tier C: clock collar 9x9, y 58.4 .. 69.4 ---------------------------
  const yC0 = yB1, yC1 = 69.4;
  solidBatch.add(sx, (yC0 + yC1) / 2 + 0.4, sz, 9.0, yC1 - yC0, 9.0, tinted(C.sand));
  for (const cx of [-1, 1]) for (const cz of [-1, 1]) {
    solidBatch.add(sx + cx * 4.1, (yC0 + yC1) / 2 + 0.4, sz + cz * 4.1, 1.15, yC1 - yC0 + 0.8, 1.15, tinted(C.cream));
  }
  solidBatch.add(sx, yC1 + 0.3, sz, 10.4, 0.7, 10.4, tinted(C.teal));
  solidBatch.add(sx, yC1 + 0.76, sz, 10.8, 0.25, 10.8, tinted(C.brightGold));
  const clockY = (yC0 + yC1) / 2 + 0.55;
  const cOff = 4.5;
  clocks.addClock(sx, clockY, sz + cOff, 2.9, 0, { backing: 0x2a2147 });
  clocks.addClock(sx, clockY, sz - cOff, 2.9, Math.PI, { backing: 0x2a2147 });
  clocks.addClock(sx + cOff, clockY, sz, 2.9, Math.PI / 2, { backing: 0x2a2147 });
  clocks.addClock(sx - cOff, clockY, sz, 2.9, -Math.PI / 2, { backing: 0x2a2147 });
  for (const f of faces) {
    const uC = f.axis === 'z' ? sx : sz;
    const plane = f.axis === 'z' ? sz + f.sign * 4.5 : sx + f.sign * 4.5;
    // glowing bars above and below the clock plate
    faceBox(glowBatch, f.axis, f.sign, plane, uC, yC1 - 1.2, 4.4, 0.32, 0.16, HDR.neonCyan.clone().multiplyScalar(0.8));
    faceBox(glowBatch, f.axis, f.sign, plane, uC, yC0 + 1.5, 3.4, 0.26, 0.16, HDR.warm[1].clone().multiplyScalar(0.8));
  }

  // --- Tier D: 7x7, y 69.4 .. 81.4 ----------------------------------------
  const yD0 = yC1 + 0.9, yD1 = 81.4;
  solidBatch.add(sx, (yD0 + yD1) / 2, sz, 7.0, yD1 - yD0, 7.0, tinted(C.ivory));
  for (const cx of [-1, 1]) for (const cz of [-1, 1]) {
    solidBatch.add(sx + cx * 3.25, (yD0 + yD1) / 2, sz + cz * 3.25, 0.95, yD1 - yD0 + 0.4, 0.95, tinted(C.cream));
  }
  for (const f of faces) {
    const uC = f.axis === 'z' ? sx : sz;
    const plane = f.axis === 'z' ? sz + f.sign * 3.5 : sx + f.sign * 3.5;
    for (const off of [-1.35, 1.35]) {
      faceBox(glowBatch, f.axis, f.sign, plane, uC + off, (yD0 + yD1) / 2, 0.48, 7.4, 0.15, HDR.cool[0].clone().multiplyScalar(0.95));
    }
    faceBox(solidBatch, f.axis, f.sign, plane, uC, yD1 - 1.0, 6.1, 0.4, 0.32, tinted(C.gold));
    faceBox(solidBatch, f.axis, f.sign, plane, uC, yD0 + 0.9, 6.1, 0.4, 0.32, tinted(C.teal));
  }
  // small halo balcony at top of tier D
  solidBatch.add(sx, yD1 + 0.2, sz, 8.6, 0.5, 8.6, tinted(C.teal));
  solidBatch.add(sx, yD1 + 0.52, sz, 8.9, 0.22, 8.9, tinted(C.brightGold));

  // --- Crown: 5x5 -> 3x3 -> needle, y 81.4 .. 108 -------------------------
  let y = yD1 + 0.6;
  solidBatch.add(sx, y + 1.8, sz, 5.2, 3.6, 5.2, tinted(C.cream));
  for (const f of faces) {
    const uC = f.axis === 'z' ? sx : sz;
    const plane = f.axis === 'z' ? sz + f.sign * 2.6 : sx + f.sign * 2.6;
    faceBox(glowBatch, f.axis, f.sign, plane, uC, y + 1.8, 1.15, 2.1, 0.16, HDR.warm[2].clone().multiplyScalar(0.92));
  }
  y += 3.6;
  solidBatch.add(sx, y + 0.3, sz, 6.0, 0.6, 6.0, tinted(C.teal));
  solidBatch.add(sx, y + 0.64, sz, 6.3, 0.22, 6.3, tinted(C.brightGold));
  y += 0.8;
  solidBatch.add(sx, y + 1.5, sz, 3.4, 3.0, 3.4, tinted(C.sand));
  for (const cx of [-1, 1]) for (const cz of [-1, 1]) {
    solidBatch.add(sx + cx * 1.75, y + 2.1, sz + cz * 1.75, 0.75, 4.2, 0.75, tinted(C.teal));
    solidBatch.add(sx + cx * 1.75, y + 4.35, sz + cz * 1.75, 0.55, 1.0, 0.55, tinted(C.brightGold));
  }
  y += 3.0;
  solidBatch.add(sx, y + 1.0, sz, 4.1, 0.5, 4.1, tinted(C.teal));
  solidBatch.add(sx, y + 1.35, sz, 2.2, 0.9, 2.2, tinted(C.brightGold));
  y += 1.8;
  // needle
  solidBatch.add(sx, y + 2.4, sz, 1.5, 4.8, 1.5, tinted(C.ivory));
  solidBatch.add(sx, y + 4.9, sz, 1.9, 0.42, 1.9, tinted(C.teal));
  solidBatch.add(sx, y + 7.2, sz, 1.0, 4.4, 1.0, tinted(C.brightGold));
  solidBatch.add(sx, y + 9.8, sz, 0.55, 2.0, 0.55, tinted(C.teal));
  const tipY = y + 11.4;
  glowBatch.add(sx, tipY + 0.45, sz, 0.72, 0.72, 0.72, HDR.neonGold.clone().multiplyScalar(1.15));
  solidBatch.add(sx, tipY - 0.15, sz, 1.05, 0.32, 1.05, tinted(C.teal));

  return { tipY };
}

// ---------------------------------------------------------------------------
// Building archetypes
// ---------------------------------------------------------------------------

function buildDeco(ctx, o) {
  const { solidBatch, glowBatch } = ctx;
  const { x, z, baseY, w, d, floors, rng } = o;
  const pal = o.pal || rng.pick(DECO_PALS);
  const fh = 3.1;
  const f0 = Math.max(2, Math.round(floors * 0.5));
  const f1 = Math.max(1, Math.round(floors * 0.3));
  const f2 = Math.max(1, floors - f0 - f1);
  const tiers = [
    { w, d, y: baseY, floors: f0, ground: true, color: pal.wall },
    { w: Math.max(4, w - 2), d: Math.max(4, d - 2), y: baseY + f0 * fh, floors: f1, ground: false, color: pal.wall2 },
    { w: Math.max(3.4, w - 4), d: Math.max(3.4, d - 4), y: baseY + (f0 + f1) * fh, floors: f2, ground: false, color: pal.wall3 },
  ];
  const darkGlass = new THREE.Color(0x22305c);
  let tierIndex = 0;
  for (const t of tiers) {
    const h = t.floors * fh;
    solidBatch.add(x, t.y + h / 2, z, t.w, h, t.d, tinted(t.color));
    if (t.ground) {
      addGroundFloor(ctx, {
        cx: x, cz: z, baseY, w: t.w, d: t.d, fh, rng,
        plinthColor: pal.plinth, trimColor: pal.trim, awningColorA: pal.accent, awningColorB: 0xfff0d8,
      });
    }
    // corner piers + belt course
    for (const cx of [-1, 1]) for (const cz of [-1, 1]) {
      solidBatch.add(x + cx * (t.w / 2 - 0.15), t.y + h / 2, z + cz * (t.d / 2 - 0.15), 0.85, h, 0.85, tinted(tierIndex === 0 ? pal.trim : pal.accent, 0.95));
    }
    solidBatch.add(x, t.y + h - 0.26, z, t.w + 0.5, 0.52, t.d + 0.5, tinted(tierIndex === 2 ? pal.trim : pal.accent, 0.96));
    const yStart = t.ground ? t.y + fh * 1.48 : t.y + fh * 0.58;
    const yEnd = t.y + h - fh * 0.46;
    const faceDefs = [
      { axis: 'z', sign: 1, plane: z + t.d / 2, uCenter: x, halfSpan: t.w / 2 - 0.48 },
      { axis: 'z', sign: -1, plane: z - t.d / 2, uCenter: x, halfSpan: t.w / 2 - 0.48 },
      { axis: 'x', sign: 1, plane: x + t.w / 2, uCenter: z, halfSpan: t.d / 2 - 0.48 },
      { axis: 'x', sign: -1, plane: x - t.w / 2, uCenter: z, halfSpan: t.d / 2 - 0.48 },
    ];
    for (const f of faceDefs) {
      addWindowGrid(ctx, {
        ...f, yStart, yEnd, floorH: fh, bay: t.w >= 8 ? 2.15 : 1.95, winW: 0.86, winH: 1.45,
        litProb: 0.58, palette: [...HDR.warm, HDR.warm[1], HDR.warm[2], HDR.cool[0]], rng, glass: darkGlass,
        sill: tinted(pal.trim, 0.92), colBias: 0.14, floorBias: 0.12,
      });
    }
    tierIndex++;
  }
  const topTier = tiers[2];
  const yTop = topTier.y + topTier.floors * fh;
  // crown
  solidBatch.add(x, yTop + 0.5, z, topTier.w - 0.6, 1.0, topTier.d - 0.6, tinted(pal.accent));
  solidBatch.add(x, yTop + 1.15, z, topTier.w - 1.4, 0.4, topTier.d - 1.4, tinted(pal.trim));
  solidBatch.add(x, yTop + 2.0, z, 2.3, 1.6, 2.3, tinted(pal.roof));
  solidBatch.add(x, yTop + 3.3, z, 1.5, 1.1, 1.5, tinted(pal.trim));
  solidBatch.add(x, yTop + 4.6, z, 0.8, 1.8, 0.8, tinted(pal.roof));
  glowBatch.add(x, yTop + 5.8, z, 0.58, 0.58, 0.58, (o.beacon || HDR.neonGold).clone());
  solidBatch.add(x, yTop + 6.5, z, 0.24, 1.2, 0.24, tinted(0x2c2949));

  // Rooftop sign on the tier-0 street facade near its top
  if (o.sign) {
    const maxW = w - 1.6;
    const px = Math.min(o.signPx || 0.52, maxW / (o.sign.length * 6 - 1));
    const sy = baseY + f0 * fh - 1.65;
    if (o.signSide === 'x') {
      addVoxelSign(glowBatch, o.sign, x + w / 2 + 0.22, sy, z, px, (o.signColor || HDR.neonPink).clone(), 'x+', 2.3, 0.2);
      // dark backing bar
      solidBatch.add(x + w / 2 + 0.08, sy, z, 0.16, 7 * px + 0.7, (o.sign.length * 6 - 1) * px + 0.8, tinted(0x211b3c));
    } else {
      addVoxelSign(glowBatch, o.sign, x, sy, z + d / 2 + 0.22, px, (o.signColor || HDR.neonPink).clone(), 'z+', 2.3, 0.2);
      solidBatch.add(x, sy, z + d / 2 + 0.08, (o.sign.length * 6 - 1) * px + 0.8, 7 * px + 0.7, 0.16, tinted(0x211b3c));
    }
  }
}

function buildGlass(ctx, o) {
  const { solidBatch, glowBatch } = ctx;
  const { x, z, baseY, w, d, floors, rng } = o;
  const pal = o.pal || rng.pick(GLASS_PALS);
  const fh = 3.0;
  const f0 = Math.max(2, Math.round(floors * 0.62));
  const f1 = Math.max(1, floors - f0);
  const h0 = f0 * fh;
  solidBatch.add(x, baseY + h0 / 2, z, w, h0, d, tinted(pal.body));
  addGroundFloor(ctx, {
    cx: x, cz: z, baseY, w, d, fh, rng, plinthColor: 0x34345e, trimColor: pal.trim,
    awningColorA: pal.neonHex || 0x3f8f8a, awningColorB: 0x2a2b55, shopPalette: pal.lit,
  });
  const darkGlass = tinted(pal.body2, 0.8);
  // subtle vertical piers
  for (const cx of [-1, 1]) for (const cz of [-1, 1]) {
    solidBatch.add(x + cx * (w / 2 - 0.2), baseY + h0 / 2, z + cz * (d / 2 - 0.2), 0.75, h0, 0.75, tinted(pal.trim, 0.95));
  }
  const faces0 = [
    { axis: 'z', sign: 1, plane: z + d / 2, uCenter: x, halfSpan: w / 2 - 0.3 },
    { axis: 'z', sign: -1, plane: z - d / 2, uCenter: x, halfSpan: w / 2 - 0.3 },
    { axis: 'x', sign: 1, plane: x + w / 2, uCenter: z, halfSpan: d / 2 - 0.3 },
    { axis: 'x', sign: -1, plane: x - w / 2, uCenter: z, halfSpan: d / 2 - 0.3 },
  ];
  for (const f of faces0) {
    addWindowGrid(ctx, {
      ...f, yStart: baseY + fh * 1.55, yEnd: baseY + h0 - fh * 0.45, floorH: fh, bay: 1.5, winW: 1.08, winH: 1.86,
      litProb: 0.68, palette: pal.lit, rng, glass: darkGlass, colBias: 0.13, floorBias: 0.12, mullion: tinted(pal.trim, 0.9),
    });
    // floor bands every third level
    for (let fl = 3; fl < f0; fl += 3) {
      faceBox(solidBatch, f.axis, f.sign, f.plane, f.uCenter, baseY + fl * fh, f.halfSpan * 2, 0.2, 0.26, tinted(pal.trim, 0.95));
    }
  }
  // tier 2
  let yTop;
  if (f1 > 0 && w >= 7) {
    const w1 = w - 2.0, d1 = d - 2.0;
    const y1 = baseY + h0;
    const h1 = f1 * fh;
    solidBatch.add(x, y1 + h1 / 2, z, w1, h1, d1, tinted(pal.body2));
    for (const f of [
      { axis: 'z', sign: 1, plane: z + d1 / 2, uCenter: x, halfSpan: w1 / 2 - 0.3 },
      { axis: 'z', sign: -1, plane: z - d1 / 2, uCenter: x, halfSpan: w1 / 2 - 0.3 },
      { axis: 'x', sign: 1, plane: x + w1 / 2, uCenter: z, halfSpan: d1 / 2 - 0.3 },
      { axis: 'x', sign: -1, plane: x - w1 / 2, uCenter: z, halfSpan: d1 / 2 - 0.3 },
    ]) {
      addWindowGrid(ctx, {
        ...f, yStart: y1 + fh * 0.55, yEnd: y1 + h1 - fh * 0.45, floorH: fh, bay: 1.5, winW: 1.08, winH: 1.86,
        litProb: 0.7, palette: pal.lit, rng, glass: darkGlass, colBias: 0.12, mullion: tinted(pal.trim, 0.9),
      });
    }
    yTop = y1 + h1;
    solidBatch.add(x, y1 + 0.1, z, w + 0.2, 0.5, d + 0.2, tinted(pal.trim));
    // neon trim on the setback roof corners
    for (const cx of [-1, 1]) for (const cz of [-1, 1]) {
      glowBatch.add(x + cx * (w1 / 2 - 0.05), yTop + 0.35, z + cz * (d1 / 2 - 0.05), 0.28, 0.5, 0.28, pal.neon.clone().multiplyScalar(0.95));
    }
  } else {
    yTop = baseY + h0;
  }
  const topW = f1 > 0 && w >= 7 ? w - 2.0 : w;
  const topD = f1 > 0 && w >= 7 ? d - 2.0 : d;
  // crown: penthouse + neon frame + mast
  solidBatch.add(x, yTop + 0.35, z, topW + 0.5, 0.7, topD + 0.5, tinted(pal.trim, 0.92));
  solidBatch.add(x, yTop + 1.25, z, topW * 0.58, 1.1, topD * 0.58, tinted(pal.body2, 0.95));
  // neon outline
  const ny = yTop + 1.86;
  for (const s of [-1, 1]) {
    glowBatch.add(x, ny, z + s * (topD * 0.3), topW * 0.62, 0.2, 0.2, pal.neon.clone().multiplyScalar(0.95));
    glowBatch.add(x + s * (topW * 0.31), ny, z, 0.2, 0.2, topD * 0.62, pal.neon.clone().multiplyScalar(0.95));
  }
  // vertical neon edge strips down the corner of the tower
  const stripBase = baseY + fh * 1.5;
  const stripTop = (f1 > 0 && w >= 7 ? baseY + h0 : yTop) - 0.6;
  for (const cx of [-1, 1]) for (const cz of [-1, 1]) {
    glowBatch.add(x + cx * (w / 2 - 0.02), (stripBase + stripTop) / 2, z + cz * (d / 2 - 0.02), 0.24, stripTop - stripBase, 0.24, pal.neon.clone().multiplyScalar(0.92));
  }
  // mast
  solidBatch.add(x, yTop + 3.2, z, 0.42, 2.6, 0.42, tinted(0x2a294a));
  glowBatch.add(x, yTop + 4.65, z, 0.58, 0.58, 0.58, (o.beacon || HDR.neonRed).clone());
  solidBatch.add(x, yTop + 5.3, z, 0.18, 1.4, 0.18, tinted(0x2a294a));
  // small sign plate on the upper tower
  if (o.sign) {
    const px = Math.min(0.5, (topW - 1.4) / (o.sign.length * 6 - 1));
    const sy = baseY + h0 * 0.78;
    if (o.signSide === 'x') {
      addVoxelSign(glowBatch, o.sign, x + w / 2 + 0.22, sy, z, px, pal.neon.clone().multiplyScalar(0.95), 'x+', 1, 0.2);
    } else {
      addVoxelSign(glowBatch, o.sign, x, sy, z + d / 2 + 0.22, px, pal.neon.clone().multiplyScalar(0.95), 'z+', 1, 0.2);
    }
  }
}

function buildBrick(ctx, o) {
  const { solidBatch, glowBatch } = ctx;
  const { x, z, baseY, w, d, floors, rng } = o;
  const pal = o.pal || rng.pick(BRICK_PALS);
  const fh = 3.1;
  const h = floors * fh;
  solidBatch.add(x, baseY + h / 2, z, w, h, d, tinted(pal.wall));
  addGroundFloor(ctx, {
    cx: x, cz: z, baseY, w, d, fh, rng, plinthColor: 0x8f7f86, trimColor: pal.trim,
    awningColorA: pal.awning, awningColorB: 0xfff0d8,
  });
  // corner quoins
  for (const cx of [-1, 1]) for (const cz of [-1, 1]) {
    for (let yy = baseY + fh + 0.6; yy < baseY + h - 0.5; yy += 2.4) {
      solidBatch.add(x + cx * (w / 2 - 0.12), yy, z + cz * (d / 2 - 0.12), 0.7, 0.5, 0.7, tinted(pal.trim, rng.range(0.9, 1.05)));
    }
  }
  // belt course
  solidBatch.add(x, baseY + h - 0.25, z, w + 0.5, 0.5, d + 0.5, tinted(pal.trim, 0.96));
  solidBatch.add(x, baseY + fh - 0.25, z, w + 0.35, 0.4, d + 0.35, tinted(pal.trim, 0.92));
  const darkGlass = new THREE.Color(0x25315e);
  const faces = [
    { axis: 'z', sign: 1, plane: z + d / 2, uCenter: x, halfSpan: w / 2 - 0.45 },
    { axis: 'z', sign: -1, plane: z - d / 2, uCenter: x, halfSpan: w / 2 - 0.45 },
    { axis: 'x', sign: 1, plane: x + w / 2, uCenter: z, halfSpan: d / 2 - 0.45 },
    { axis: 'x', sign: -1, plane: x - w / 2, uCenter: z, halfSpan: d / 2 - 0.45 },
  ];
  for (const f of faces) {
    addWindowGrid(ctx, {
      ...f, yStart: baseY + fh * 1.52, yEnd: baseY + h - fh * 0.48, floorH: fh, bay: 1.95, winW: 0.72, winH: 1.25,
      litProb: 0.46, palette: [...HDR.warm, HDR.warm[1], HDR.warm[2], HDR.cool[0]], rng, glass: darkGlass,
      sill: tinted(pal.trim), colBias: 0.18, floorBias: 0.16,
    });
  }
  // balconies with flower boxes on the visible sides
  if (floors >= 3) {
    for (const f of [faces[0], faces[2]]) {
      for (let fl = 1; fl < floors - 1; fl++) {
        if (rng() > 0.62) continue;
        const u = f.uCenter + rng.range(-0.6, 0.6);
        const yy = baseY + fl * fh + 0.22;
        faceBox(solidBatch, f.axis, f.sign, f.plane + f.sign * 0.42, u, yy, 2.1, 0.22, 0.95, tinted(pal.trim, 0.95));
        faceBox(solidBatch, f.axis, f.sign, f.plane + f.sign * 0.84, u, yy + 0.45, 2.0, 0.55, 0.2, tinted(0x3e3340, 0.8));
        // flowers / plants
        const fc = rng.pick([0x6aa565, 0xf08aa4, 0xe25d58, 0xf2c46a, 0x5c9455]);
        faceBox(solidBatch, f.axis, f.sign, f.plane + f.sign * 0.84, u - 0.55, yy + 0.55, 0.6, 0.55, 0.55, tinted(fc, rng.range(0.9, 1.1)));
        faceBox(solidBatch, f.axis, f.sign, f.plane + f.sign * 0.84, u + 0.5, yy + 0.52, 0.7, 0.5, 0.55, tinted(fc, rng.range(0.9, 1.1)));
      }
    }
  }
  const yTop = baseY + h;
  // roof
  const roofTop = addHipRoof(solidBatch, x, z, yTop, w, d, pal.roof, rng, pal.trim);
  // dormer on the +z roof slope
  if (w >= 5 && rng() < 0.85) {
    const dy = yTop + 1.25;
    solidBatch.add(x + rng.range(-w * 0.18, w * 0.18), dy, z + d * 0.18, 1.5, 1.25, 1.4, tinted(pal.wall));
    solidBatch.add(x + rng.range(-0.05, 0.05), dy + 0.02, z + d * 0.18 + 0.72, 0.8, 0.85, 0.14, rng() < 0.65 ? HDR.warm[1].clone().multiplyScalar(1.1) : darkGlass.clone());
    solidBatch.add(x, dy + 0.86, z + d * 0.18, 1.9, 0.32, 1.8, tinted(pal.roof, 0.85));
  }
  // chimney(s)
  if (rng() < 0.8) {
    const cx = x + rng.pick([-1, 1]) * w * 0.24;
    const cz = z - d * 0.14;
    solidBatch.add(cx, roofTop - 0.1 + 0.8, cz, 0.95, 2.6, 0.95, tinted(pal.wall, 0.86));
    solidBatch.add(cx, roofTop + 1.25, cz, 1.15, 0.3, 1.15, tinted(pal.trim, 0.8));
    if (rng() < 0.6) solidBatch.add(cx, roofTop + 1.7, cz, 0.55, 0.6, 0.55, tinted(0x4a4568));
  }
  // rooftop water tank on some
  if (rng() < 0.35 && w >= 6) {
    const tx = x + w * 0.24;
    const tz = z - d * 0.18;
    solidBatch.add(tx, roofTop + 1.4, tz, 1.9, 0.3, 1.9, tinted(0x5a4658));
    solidBatch.add(tx, roofTop + 2.3, tz, 1.5, 1.5, 1.5, tinted(0x9c6b55));
    solidBatch.add(tx, roofTop + 3.15, tz, 1.7, 0.3, 1.7, tinted(0x6b4a52));
  }
}

function buildPastel(ctx, o) {
  const { solidBatch, glowBatch } = ctx;
  const { x, z, baseY, w, d, floors, rng } = o;
  const pal = o.pal || rng.pick(PASTEL_PALS);
  const fh = 3.15;
  const topInset = floors >= 5 ? 0.7 : 0;
  const h = floors * fh;
  solidBatch.add(x, baseY + h / 2, z, w, h, d, tinted(pal.wall));
  addGroundFloor(ctx, {
    cx: x, cz: z, baseY, w, d, fh, rng, plinthColor: 0x938496, trimColor: pal.trim,
    awningColorA: pal.accent, awningColorB: 0xfff0d8, shopPalette: pal.lit,
  });
  // decorative vertical pilasters in trim colour
  for (const cx of [-1, 1]) for (const cz of [-1, 1]) {
    solidBatch.add(x + cx * (w / 2 - 0.16), baseY + h / 2, z + cz * (d / 2 - 0.16), 0.7, h, 0.7, tinted(pal.trim, 0.97));
  }
  const darkGlass = new THREE.Color(0x24305e);
  const faces = [
    { axis: 'z', sign: 1, plane: z + d / 2, uCenter: x, halfSpan: w / 2 - 0.45 },
    { axis: 'z', sign: -1, plane: z - d / 2, uCenter: x, halfSpan: w / 2 - 0.45 },
    { axis: 'x', sign: 1, plane: x + w / 2, uCenter: z, halfSpan: d / 2 - 0.45 },
    { axis: 'x', sign: -1, plane: x - w / 2, uCenter: z, halfSpan: d / 2 - 0.45 },
  ];
  for (const f of faces) {
    addWindowGrid(ctx, {
      ...f, yStart: baseY + fh * 1.48, yEnd: baseY + h - fh * 0.5, floorH: fh, bay: 2.05, winW: 1.12, winH: 1.42,
      litProb: 0.6, palette: pal.lit, rng, glass: darkGlass, sill: tinted(pal.trim), colBias: 0.14, floorBias: 0.13,
    });
  }
  // roof cornice and parapet
  solidBatch.add(x, baseY + h + 0.25, z, w + 0.7, 0.5, d + 0.7, tinted(pal.trim));
  solidBatch.add(x, baseY + h + 0.72, z, w + 0.2, 0.45, d + 0.2, tinted(pal.accent, 0.95));
  // parapet blocks around roof
  const yTop = baseY + h + 0.9;
  // neon roof edge (alternating segments)
  if (rng() < 0.58) {
    for (const s of [-1, 1]) {
      glowBatch.add(x, yTop + 0.2, z + s * (d / 2 - 0.12), w * 0.86, 0.19, 0.19, pal.neon.clone().multiplyScalar(0.95));
      glowBatch.add(x + s * (w / 2 - 0.12), yTop + 0.2, z, 0.19, 0.19, d * 0.86, pal.neon.clone().multiplyScalar(0.95));
    }
  }
  // rooftop billboard or terrace
  if (o.billboard) {
    const text = o.billboard;
    const px = Math.min(0.56, (w - 1.2) / (text.length * 6 - 1));
    const signW = (text.length * 6 - 1) * px;
    const boardW = signW + 1.4;
    const boardH = 7 * px + 1.2;
    const by = yTop + 2.0 + boardH / 2;
    const facingX = rng() < 0.45;
    if (facingX) {
      // billboard facing +x
      for (const off of [-boardW * 0.32, boardW * 0.32]) {
        solidBatch.add(x + 0.2, yTop + 1.65, z + off, 0.3, 3.3, 0.3, tinted(0x2d2a4e));
      }
      solidBatch.add(x + 0.3, by, z, 0.4, boardH, boardW, tinted(0x211b3c));
      addVoxelSign(glowBatch, text, x + 0.56, by, z, px, pal.neon.clone().multiplyScalar(1.02), 'x+', 1, 0.2);
      // border
      glowBatch.add(x + 0.54, by + boardH / 2 - 0.22, z, 0.16, 0.18, boardW, pal.neon.clone().multiplyScalar(0.9));
      glowBatch.add(x + 0.54, by - boardH / 2 + 0.22, z, 0.16, 0.18, boardW, pal.neon.clone().multiplyScalar(0.9));
    } else {
      for (const off of [-boardW * 0.32, boardW * 0.32]) {
        solidBatch.add(x + off, yTop + 1.65, z + 0.2, 0.3, 3.3, 0.3, tinted(0x2d2a4e));
      }
      solidBatch.add(x, by, z + 0.3, boardW, boardH, 0.4, tinted(0x211b3c));
      addVoxelSign(glowBatch, text, x, by, z + 0.56, px, pal.neon.clone().multiplyScalar(1.02), 'z+', 1, 0.2);
      glowBatch.add(x, by + boardH / 2 - 0.22, z + 0.54, boardW, 0.18, 0.16, pal.neon.clone().multiplyScalar(0.9));
      glowBatch.add(x, by - boardH / 2 + 0.22, z + 0.54, boardW, 0.18, 0.16, pal.neon.clone().multiplyScalar(0.9));
    }
  } else {
    // rooftop terrace: planter, small pergola, water tank
    const kind = rng();
    if (kind < 0.45) {
      addPlanter(solidBatch, x, yTop, z + d * 0.18, w * 0.6, 1.1, rng, 0x5f9a62);
    } else if (kind < 0.8) {
      solidBatch.add(x - w * 0.18, yTop + 1.0, z - d * 0.1, 1.7, 2.0, 1.7, tinted(0x9c6b55));
      solidBatch.add(x - w * 0.18, yTop + 2.15, z - d * 0.1, 1.95, 0.3, 1.95, tinted(pal.accent, 0.85));
      solidBatch.add(x + w * 0.22, yTop + 0.5, z + d * 0.12, 1.2, 1.0, 1.0, tinted(0xd6c9d6));
    }
    // little antenna
    solidBatch.add(x + w * 0.28, yTop + 1.5, z - d * 0.25, 0.2, 3.0, 0.2, tinted(0x2c2949));
    glowBatch.add(x + w * 0.28, yTop + 3.05, z - d * 0.25, 0.35, 0.35, 0.35, HDR.neonRed.clone().multiplyScalar(0.9));
  }
}

function buildGardenTower(ctx, o) {
  const { solidBatch, glowBatch } = ctx;
  const { x, z, baseY, w, d, floors, rng } = o;
  const pal = o.pal || rng.pick(GARDEN_PALS);
  const fh = 3.05;
  const splits = floors >= 9 ? [0.4, 0.28, 0.2, 0.12] : floors >= 6 ? [0.46, 0.32, 0.22] : [0.62, 0.38];
  const tierFloors = splits.map((s) => Math.max(1, Math.round(floors * s)));
  let y = baseY;
  let tw = w, td = d;
  const darkGlass = new THREE.Color(0x23325c);
  let topW = tw, topD = td;
  for (let i = 0; i < tierFloors.length; i++) {
    const fl = tierFloors[i];
    const h = fl * fh;
    const wallHex = i % 2 === 0 ? pal.wall : pal.wall2;
    solidBatch.add(x, y + h / 2, z, tw, h, td, tinted(wallHex));
    if (i === 0) {
      addGroundFloor(ctx, {
        cx: x, cz: z, baseY, w: tw, d: td, fh, rng, plinthColor: 0x9b8a8a, trimColor: pal.trim,
        awningColorA: pal.accent, awningColorB: 0xfff0d8,
      });
      solidBatch.add(x, y + h - 0.25, z, tw + 0.5, 0.5, td + 0.5, tinted(pal.trim, 0.95));
    } else {
      solidBatch.add(x, y + h - 0.22, z, tw + 0.45, 0.45, td + 0.45, tinted(pal.trim, 0.95));
    }
    for (const f of [
      { axis: 'z', sign: 1, plane: z + td / 2, uCenter: x, halfSpan: tw / 2 - 0.42 },
      { axis: 'z', sign: -1, plane: z - td / 2, uCenter: x, halfSpan: tw / 2 - 0.42 },
      { axis: 'x', sign: 1, plane: x + tw / 2, uCenter: z, halfSpan: td / 2 - 0.42 },
      { axis: 'x', sign: -1, plane: x - tw / 2, uCenter: z, halfSpan: td / 2 - 0.42 },
    ]) {
      addWindowGrid(ctx, {
        ...f, yStart: i === 0 ? y + fh * 1.5 : y + fh * 0.55, yEnd: y + h - fh * 0.5, floorH: fh,
        bay: 2.0, winW: 0.86, winH: 1.4, litProb: 0.55, palette: [...HDR.warm, HDR.warm[1], HDR.warm[2], HDR.cool[1]], rng,
        glass: darkGlass, sill: tinted(pal.trim, 0.95), colBias: 0.15, floorBias: 0.12,
      });
    }
    y += h;
    topW = tw;
    topD = td;
    // garden terrace on this tier's roof
    if (i < tierFloors.length - 1) {
      const nextW = Math.max(3.4, tw - 2.6);
      const nextD = Math.max(3.4, td - 2.6);
      // planters along the exposed ledges (south and east are the camera-facing sides)
      const ledge = Math.max(1.1, (td - nextD) / 2 - 0.25);
      addPlanter(solidBatch, x, y + 0.05, z + td / 2 - ledge * 0.55, tw - 0.9, ledge * 0.8, rng, pal.leaf);
      addPlanter(solidBatch, x + tw / 2 - ledge * 0.55, y + 0.05, z, ledge * 0.8, td - 0.9, rng, pal.leaf);
      addPlanter(solidBatch, x - tw / 2 + ledge * 0.55, y + 0.05, z, ledge * 0.8, td - 0.9, rng, pal.leaf);
      // a small terrace tree on the south-east corner
      if (tw >= 6.5) {
        const tx = x + tw * 0.28, tz = z + td * 0.28;
        addTree(solidBatch, tx, y + 0.08, tz, rng, { scale: 0.56, style: rng() < 0.35 ? 'blossom' : 'round' });
      }
      // glowing terrace lanterns
      glowBatch.add(x - tw * 0.36, y + 0.55, z + td * 0.36, 0.38, 0.5, 0.38, HDR.lantern.clone().multiplyScalar(0.95));
      tw = nextW;
      td = nextD;
    }
  }
  // roof garden
  addTree(solidBatch, x + topW * 0.22, y + 0.1, z + topD * 0.16, rng, { scale: 0.68, style: rng() < 0.4 ? 'blossom' : 'round' });
  addPlanter(solidBatch, x - topW * 0.18, y + 0.08, z - topD * 0.2, topW * 0.45, 1.0, rng, pal.leaf);
  // pergola with lanterns
  solidBatch.add(x - topW * 0.14, y + 1.35, z + topD * 0.2, 0.22, 2.6, 0.22, tinted(0x8c5a45));
  solidBatch.add(x + topW * 0.12, y + 1.35, z + topD * 0.2, 0.22, 2.6, 0.22, tinted(0x8c5a45));
  solidBatch.add(x, y + 2.7, z + topD * 0.2, topW * 0.4 + 0.4, 0.22, 1.2, tinted(pal.trim, 0.9));
  glowBatch.add(x, y + 2.35, z + topD * 0.2, 0.38, 0.4, 0.38, HDR.lantern.clone());
  glowBatch.add(x, y + 2.35, z + topD * 0.2 - 0.55, 0.34, 0.36, 0.34, HDR.lantern.clone().multiplyScalar(0.92));
}

const SIGN_TEXTS = {
  tower: ['SKY HOTEL', 'AURELIA', 'GRAND', 'OBSERVATORY', 'CLOUDLINE', 'CARLTON', 'STARLIGHT', 'REGENCY'],
  pastel: ['CAFE', 'HOTEL', 'BOOKS', 'TEA', 'BAKERY', 'RECORDS', 'ARCADE', 'FLOWERS', 'CINEMA', 'MARKET', 'SKY MALL', 'NOODLES', 'ATELIER'],
};

// ---------------------------------------------------------------------------
// City placement
// ---------------------------------------------------------------------------
function makePlacer() {
  const rects = [];
  const circles = [];
  const overlaps = (ax, az, ahw, ahd, bx, bz, bhw, bhd, pad) =>
    Math.abs(ax - bx) < ahw + bhw + pad && Math.abs(az - bz) < ahd + bhd + pad;
  return {
    rects,
    circles,
    addRect(x, z, hw, hd, data = {}) {
      const r = { x, z, hw, hd, ...data };
      rects.push(r);
      return r;
    },
    addCircle(x, z, r, data = {}) {
      const c = { x, z, r, ...data };
      circles.push(c);
      return c;
    },
    rectFree(x, z, hw, hd, pad = 1.55, ignore = null) {
      for (const r of rects) {
        if (r === ignore) continue;
        if (overlaps(x, z, hw, hd, r.x, r.z, r.hw, r.hd, pad)) return false;
      }
      for (const c of circles) {
        const cx = clamp(c.x, x - hw - pad * 0.5, x + hw + pad * 0.5);
        const cz = clamp(c.z, z - hd - pad * 0.5, z + hd + pad * 0.5);
        if (Math.hypot(cx - c.x, cz - c.z) < c.r) return false;
      }
      return true;
    },
    nearCircle(x, z, margin = 0) {
      for (const c of circles) {
        if (Math.hypot(x - c.x, z - c.z) < c.r + margin) return c;
      }
      return null;
    },
  };
}

function buildMainCity(ctx, clocks) {
  const { solidBatch, glowBatch } = ctx;
  const main = ISLAND_BY_ID.main;
  const baseY = main.top;
  const rng = mulberry32(0x51a7e);
  const festColors = [HDR.lantern, HDR.warm[1], HDR.pink[1], HDR.neonGold, HDR.cool[0], HDR.warm[0]];
  const placer = makePlacer();
  const trackPad = 2.1;

  // Reserved zones (just for the placer: rectangles that buildings must avoid)
  const reserveRect = (x, z, hw, hd) => placer.addRect(x, z, hw, hd, { reserved: true });

  // --- Plaza paving + rings ------------------------------------------------
  const PZ = { x: 0, z: -4, r: 12.8 };
  const stonePalette = [0xd9c19f, 0xc9ad8c, 0xe6d2b2, 0xbfa58c, 0xd0b6a0, 0xb99e94];
  for (let gx = Math.floor(PZ.x - PZ.r); gx <= Math.ceil(PZ.x + PZ.r); gx++) {
    for (let gz = Math.floor(PZ.z - PZ.r); gz <= Math.ceil(PZ.z + PZ.r); gz++) {
      const d = Math.hypot(gx - PZ.x, gz - PZ.z);
      if (d > PZ.r) continue;
      const ring = Math.floor(d);
      let hex;
      if (ring % 5 === 4) hex = 0x9b8aa5; // slate ribbons
      else if (ring % 5 === 2) hex = 0xe3cda9;
      else hex = stonePalette[Math.floor(valueNoise(gx * 0.55 + 3, gz * 0.55, 77) * stonePalette.length) % stonePalette.length];
      // radial sun-ray tiles
      const ang = Math.atan2(gz - PZ.z, gx - PZ.x);
      if (ring > 9 && Math.floor((ang / TAU + 0.5) * 20) % 2 === 0) hex = 0xc7a88b;
      if (ring > 9 && Math.floor((ang / TAU + 0.5) * 20) % 2 === 1) hex = 0xecd8b8;
      solidBatch.add(gx, baseY + 0.055, gz, 1.0, 0.11, 1.0, tinted(hex, rng.range(0.94, 1.05)));
    }
  }
  // glowing inlay ring segments at radius 14.2
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * TAU;
    const rr = 11.85;
    glowBatch.add(PZ.x + Math.cos(a) * rr, baseY + 0.14, PZ.z + Math.sin(a) * rr, 1.15, 0.1, 0.22, HDR.neonGold.clone().multiplyScalar(0.6), -a + Math.PI / 2);
  }

  // --- Spire -----------------------------------------------------------------
  const spire = buildSpire(ctx, clocks);
  // hero spire sign above the south portal
  addVoxelSign(glowBatch, 'AURELIA', PZ.x, 10.05, SPIRE.z + 6.24, 0.25, HDR.neonGold.clone().multiplyScalar(1.08), 'z+', 1, 0.2);
  solidBatch.add(PZ.x, 10.05, SPIRE.z + 6.14, (7 * 6 - 1) * 0.25 + 0.62, 7 * 0.25 + 0.62, 0.16, tinted(0x2a2147));

  // Reserve central plaza for buildings
  placer.addCircle(PZ.x, PZ.z, PZ.r + 0.5, { reserved: true });
  // station footprint and forecourt
  reserveRect(6.0, 25.5, 14.5, 8.0);
  // pond + canal + east park
  placer.addCircle(22.0, 8.0, 6.9, { reserved: true });
  reserveRect(28.2, 8.0, 5.4, 3.5);
  placer.addCircle(23.5, -12.5, 5.5, { reserved: true }); // east overlook garden
  reserveRect(-9.0, 14.5, 4.4, 3.7); // little market square

  // --- Hero buildings --------------------------------------------------------
  const buildAndPlace = (style, spec) => {
    const { x, z, w, d, floors, rng: brng } = spec;
    if (style === 'deco') buildDeco(ctx, { ...spec, baseY, rng: brng });
    else if (style === 'glass') buildGlass(ctx, { ...spec, baseY, rng: brng });
    else if (style === 'brick') buildBrick(ctx, { ...spec, baseY, rng: brng });
    else if (style === 'pastel') buildPastel(ctx, { ...spec, baseY, rng: brng });
    else if (style === 'garden') buildGardenTower(ctx, { ...spec, baseY, rng: brng });
    // sidewalk apron
    solidBatch.add(x, baseY + 0.045, z, w + 0.88, 0.09, d + 0.88, tinted(rng.pick([0xc7b091, 0xbba289, 0xd3bb9c]), rng.range(0.92, 1.04)));
    placer.addRect(x, z, w / 2, d / 2, { reserved: false, hero: !!spec.hero });
    return { x, z, w, d, floors };
  };

  const heroDefs = [
    { style: 'deco', hero: 'star', x: 20.5, z: 0.5, w: 7.8, d: 7.6, floors: 12, pal: DECO_PALS[0], sign: 'STAR HOTEL', signColor: HDR.neonPink, signSide: 'z', seed: 101 },
    { style: 'deco', hero: 'aurelia', x: -19.5, z: 5.5, w: 7.0, d: 7.0, floors: 10, pal: DECO_PALS[1], sign: 'AURELIA', signColor: HDR.neonCyan, signSide: 'z', seed: 102 },
    { style: 'glass', hero: 'cloudline', x: 12.5, z: -18.6, w: 6.8, d: 6.8, floors: 15, pal: GLASS_PALS[0], sign: 'CLOUDLINE', signColor: HDR.neonCyan, signSide: 'z', seed: 103 },
    { style: 'deco', hero: 'hillcrest', x: -20.5, z: -16.5, w: 7.4, d: 6.8, floors: 11, pal: DECO_PALS[2], sign: 'GRAND', signColor: HDR.neonGold, signSide: 'x', seed: 104 },
    { style: 'glass', hero: 'nebula', x: -7.5, z: -20.5, w: 6.4, d: 6.4, floors: 12, pal: GLASS_PALS[1], seed: 105 },
    { style: 'garden', hero: 'terrace', x: -12.5, z: 12.0, w: 6.8, d: 6.4, floors: 7, pal: GARDEN_PALS[0], seed: 106 },
    { style: 'pastel', hero: 'cinema', x: 7.5, z: 10.5, w: 6.2, d: 5.4, floors: 5, pal: PASTEL_PALS[0], billboard: 'CINEMA', seed: 107 },
    { style: 'brick', hero: 'station-inn', x: 24.5, z: 16.5, w: 5.6, d: 5.2, floors: 4, pal: BRICK_PALS[3], seed: 108 },
  ];
  for (const def of heroDefs) {
    const brng = mulberry32(def.seed * 7919);
    if (def.signSide && def.style !== 'glass') def.signPx = 0.5;
    buildAndPlace(def.style, { ...def, rng: brng });
  }

  // --- Procedural fill -------------------------------------------------------
  const areas = [
    { kind: 'inner', r0: 0.43, r1: 0.68, styles: [['deco', 0.3], ['glass', 0.24], ['garden', 0.22], ['pastel', 0.14], ['brick', 0.1]], wRange: [5.6, 7.4], dRange: [5.4, 7.0], fRange: [8, 13] },
    { kind: 'mid', r0: 0.55, r1: 0.8, styles: [['deco', 0.1], ['glass', 0.1], ['garden', 0.22], ['pastel', 0.32], ['brick', 0.26]], wRange: [4.8, 6.4], dRange: [4.6, 6.2], fRange: [4, 8] },
    { kind: 'outer', r0: 0.68, r1: 0.94, styles: [['brick', 0.44], ['pastel', 0.38], ['garden', 0.18]], wRange: [4.0, 5.2], dRange: [3.8, 5.0], fRange: [2, 4] },
  ];
  const targetCounts = { inner: 8, mid: 12, outer: 12 };
  const counts = { inner: 0, mid: 0, outer: 0 };
  const pickStyle = (weights) => {
    let r = rng();
    for (const [s, w] of weights) {
      if (r < w) return s;
      r -= w;
    }
    return weights[0][0];
  };
  const order = ['inner', 'mid', 'outer'];
  const rej = { edge: 0, track: 0, rect: 0, corner: 0, ok: 0 };
  for (const kind of order) {
    const area = areas.find((a) => a.kind === kind);
    let attempts = 0;
    let built = 0;
    while (built < targetCounts[kind] && attempts < 700) {
      attempts++;
      const ang = rng() * TAU;
      const rr = Math.sqrt(area.r0 * area.r0 + rng() * (area.r1 * area.r1 - area.r0 * area.r0));
      const x = Math.round(main.x + Math.cos(ang) * main.rx * rr);
      const z = Math.round(main.z + Math.sin(ang) * main.rz * rr);
      const edge = islandEdge(x, z, main).r;
      if (edge > 0.91) { rej.edge++; continue; }
      const style = pickStyle(area.styles);
      let w = Math.round(rng.range(area.wRange[0], area.wRange[1]) * 2) / 2;
      let d = Math.round(rng.range(area.dRange[0], area.dRange[1]) * 2) / 2;
      let floors = rng.int(area.fRange[0], area.fRange[1]);
      if (style === 'deco' || style === 'glass') {
        w = Math.max(5.4, w);
        d = Math.max(5.2, d);
        if (kind === 'inner') floors = Math.max(8, floors);
      }
      if (style === 'garden') {
        w = Math.max(5.0, w);
        d = Math.max(4.8, d);
      }
      if (w > 7.4) w = 7.4;
      if (d > 7.0) d = 7.0;
      const halfDiag = Math.hypot(w / 2, d / 2);
      // keep clear of the rail corridor
      if (distanceToTrack(x, z) < halfDiag + trackPad) { rej.track++; continue; }
      if (!placer.rectFree(x, z, w / 2, d / 2, 1.05)) { rej.rect++; continue; }
      // also keep footprint corners on the island
      const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      let ok = true;
      for (const [cx, cz] of corners) {
        if (islandEdge(x + cx * w * 0.5, z + cz * d * 0.5, main).r > 0.95) { ok = false; break; }
        if (groundAt(x + cx * w * 0.5, z + cz * d * 0.5) == null) { ok = false; break; }
      }
      if (!ok) { rej.corner++; continue; }
      rej.ok++;

      const brng = mulberry32(Math.floor(rng() * 0xffffff));
      const spec = { x, z, w, d, floors, rng: brng };
      if (style === 'deco') {
        spec.pal = brng.pick(DECO_PALS);
        if (brng() < 0.42) {
          spec.sign = brng.pick(SIGN_TEXTS.tower);
          spec.signColor = brng.pick([HDR.neonPink, HDR.neonCyan, HDR.neonGold]);
          spec.signSide = brng() < 0.5 ? 'z' : 'x';
        }
      } else if (style === 'glass') {
        spec.pal = brng.pick(GLASS_PALS);
        if (brng() < 0.3) {
          spec.sign = brng.pick(SIGN_TEXTS.tower);
          spec.signColor = spec.pal.neon;
          spec.signSide = brng() < 0.5 ? 'z' : 'x';
        }
      } else if (style === 'pastel') {
        spec.pal = brng.pick(PASTEL_PALS);
        if (brng() < 0.78) spec.billboard = brng.pick(SIGN_TEXTS.pastel);
      } else if (style === 'brick') {
        spec.pal = brng.pick(BRICK_PALS);
      } else if (style === 'garden') {
        spec.pal = brng.pick(GARDEN_PALS);
      }
      buildAndPlace(style, spec);
      built++;
      counts[kind]++;
    }
  }

  // --- Infill pass: smaller houses, shops and pocket gardens -----------------
  let infillBuilt = 0;
  const irej = { edge: 0, circle: 0, track: 0, rect: 0, corner: 0, total: 0 };
  const infillStyles = [['brick', 0.42], ['pastel', 0.36], ['garden', 0.14], ['deco', 0.08]];
  let gridRow = 0;
  for (let gz = -27.4; gz <= 27.4 && infillBuilt < 34; gz += 1.22) {
    gridRow++;
    for (let gx = -29.0 + (gridRow % 2) * 0.61; gx <= 29.0 && infillBuilt < 34; gx += 1.22) {
      const x = Math.round(gx + Math.sin(gx * 12.9898 + gz * 78.233) * 0.3);
      const z = Math.round(gz + Math.cos(gx * 4.1 + gz * 9.7) * 0.3);
      irej.total++;
      const edge = islandEdge(x, z, main).r;
      if (edge < 0.34 || edge > 0.965) { irej.edge++; continue; }
      if (placer.nearCircle(x, z, 0.2)) { irej.circle++; continue; }
      const style = pickStyle(infillStyles);
      const w = Math.round(rng.range(3.6, 4.8) * 2) / 2;
      const d = Math.round(rng.range(3.4, 4.4) * 2) / 2;
      let floors = rng.int(2, 4) + (rng() < 0.22 ? 1 : 0);
      if (style === 'garden') floors = rng.int(3, 5);
      const halfDiag = Math.hypot(w / 2, d / 2);
      if (distanceToTrack(x, z) < halfDiag + trackPad) { irej.track++; continue; }
      if (!placer.rectFree(x, z, w / 2, d / 2, 0.76)) { irej.rect++; continue; }
      let ok = true;
      for (const [cx, cz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        if (islandEdge(x + cx * w * 0.5, z + cz * d * 0.5, main).r > 0.98) { ok = false; break; }
        if (groundAt(x + cx * w * 0.5, z + cz * d * 0.5) == null) { ok = false; break; }
      }
      if (!ok) { irej.corner++; continue; }
      const brng = mulberry32(Math.floor(rng() * 0xffffff));
      const spec = { x, z, w, d, floors, rng: brng };
      if (style === 'deco') {
        spec.pal = brng.pick(DECO_PALS);
        if (brng() < 0.4) { spec.sign = brng.pick(SIGN_TEXTS.tower); spec.signColor = brng.pick([HDR.neonPink, HDR.neonCyan, HDR.neonGold]); spec.signSide = brng() < 0.55 ? 'z' : 'x'; }
        spec.floors = Math.max(4, floors + 2);
      } else if (style === 'pastel') {
        spec.pal = brng.pick(PASTEL_PALS);
        if (brng() < 0.65) spec.billboard = brng.pick(SIGN_TEXTS.pastel);
      } else if (style === 'brick') {
        spec.pal = brng.pick(BRICK_PALS);
      } else if (style === 'garden') {
        spec.pal = brng.pick(GARDEN_PALS);
      }
      buildAndPlace(style, spec);
      infillBuilt++;
    }
  }
  counts.infill = infillBuilt;
  void irej;

  // --- East overlook garden and market square ------------------------------
  // East overlook: circular lawn + trees + bench + lamps
  {
    const gx = 23.5, gz = -12.5;
    for (let ix = -4; ix <= 4; ix++) for (let iz = -4; iz <= 4; iz++) {
      if (Math.hypot(ix, iz) > 4.2) continue;
      solidBatch.add(gx + ix, baseY + 0.045, gz + iz, 1.0, 0.09, 1.0, tinted(rng.pick([0x7fae67, 0x8ab86d, 0x74a562, 0x93bd75])));
    }
    // flower ring
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU;
      solidBatch.add(gx + Math.cos(a) * 3.0, baseY + 0.55, gz + Math.sin(a) * 3.0, 0.55, 0.6, 0.55, tinted(rng.pick([0xf08aa4, 0xffd26b, 0xd68cdd, 0xfff0d8]), rng.range(0.9, 1.08)));
    }
    addTree(solidBatch, gx - 1.4, baseY + 0.08, gz - 0.8, rng, { scale: 1.25, style: 'blossom' });
    addTree(solidBatch, gx + 1.8, baseY + 0.08, gz + 0.4, rng, { scale: 1.0, style: 'round' });
    addLamp(ctx, gx - 3.4, baseY, gz + 3.0, rng);
    addLamp(ctx, gx + 3.3, baseY, gz - 2.9, rng);
  }
  // Market square
  {
    const mx = -9.0, mz = 14.5;
    for (let ix = -4; ix <= 4; ix++) for (let iz = -3; iz <= 3; iz++) {
      if (Math.abs(ix) + Math.abs(iz) > 6) continue;
      solidBatch.add(mx + ix, baseY + 0.055, mz + iz, 1.0, 0.11, 1.0, tinted(rng.pick([0xd8c1a2, 0xc9b092, 0xe2cfb0, 0xbea58e])));
    }
    addStall(ctx, mx - 2.2, baseY + 0.1, mz - 0.8, rng, 0.25);
    addStall(ctx, mx + 0.6, baseY + 0.1, mz + 1.2, rng, -0.2);
    addStall(ctx, mx + 2.5, baseY + 0.1, mz - 1.2, rng, 0.5);
    addLamp(ctx, mx - 3.5, baseY, mz + 2.2, rng, { h: 3.1 });
    addLamp(ctx, mx + 3.5, baseY, mz + 2.2, rng, { h: 3.1 });
    addLanternString(
      ctx,
      new THREE.Vector3(mx - 3.5, baseY + 4.0, mz + 2.2),
      new THREE.Vector3(mx + 3.5, baseY + 4.0, mz + 2.2),
      0.95, 13, rng, festColors
    );
    for (let i = 0; i < 5; i++) addPerson(ctx, mx + rng.range(-3.5, 3.5), baseY + 0.1, mz + rng.range(-2.2, 2.2), rng);
  }

  // --- Plaza furniture: lamps, benches, planters, people -------------------
  // Four small garden pockets sit between the spire's corner buttresses and the paved ring.
  const axisLamps = [[], [], [], []];
  for (let q = 0; q < 4; q++) {
    const baseA = q * (Math.PI / 2);
    for (const [offDeg, rr, kind] of [[18, 11.75, 'lamp'], [72, 11.75, 'lamp'], [24, 10.9, 'planter'], [66, 10.9, 'planter']]) {
      const a = baseA + (offDeg * Math.PI) / 180;
      const fx = PZ.x + Math.cos(a) * rr;
      const fz = PZ.z + Math.sin(a) * rr;
      if (kind === 'lamp') {
        addLamp(ctx, fx, baseY + 0.12, fz, rng, { h: 3.25, rot: a + Math.PI / 2 });
        const axis = Math.round(a / (Math.PI / 2)) % 4;
        axisLamps[axis].push(new THREE.Vector3(fx, baseY + 4.05, fz));
      } else {
        addPlanter(solidBatch, fx, baseY + 0.13, fz, 1.7, 1.0, rng, q % 2 ? 0x5f9a62 : 0x7aa85e);
      }
    }
  }
  // Strings of lanterns span the four stair approaches between facing lamps.
  for (let k = 0; k < 4; k++) {
    const pair = axisLamps[k];
    if (pair.length >= 2) addLanternString(ctx, pair[0], pair[1], 1.05, 15, rng, festColors);
  }
  for (let i = 0; i < 22; i++) {
    const a = rng() * TAU;
    const rr = rng.range(9.9, 12.0);
    const px = PZ.x + Math.cos(a) * rr;
    const pz = PZ.z + Math.sin(a) * rr;
    // keep out of the spire footprint and its four stair approaches
    if (Math.max(Math.abs(px), Math.abs(pz - PZ.z)) < 9.5) continue;
    if (Math.abs(px) < 3.5 || Math.abs(pz - PZ.z) < 3.5) continue;
    addPerson(ctx, px, baseY + 0.12, pz, rng);
  }

  // Lamp posts along the pond and station forecourt (small deterministic spots)
  for (const [lx, lz] of [[17.0, 9.8], [17.5, 4.8], [27.3, 3.6], [27.5, 12.5]]) addLamp(ctx, lx, baseY, lz, rng, { h: 3.0 });
  for (const [lx, lz] of [[-5.5, 19.0], [14.5, 19.2], [-1.0, 21.5], [19.5, 19.5]]) addLamp(ctx, lx, baseY + 0.1, lz, rng, { h: 3.2 });

  // --- Trees and greenery in free pockets ------------------------------------
  const treeRng = mulberry32(0x7ee5);
  let trees = 0;
  for (let attempt = 0; attempt < 900 && trees < 46; attempt++) {
    const ang = treeRng() * TAU;
    const rr = Math.sqrt(0.1 + treeRng() * 0.74);
    const x = Math.round(main.x + Math.cos(ang) * main.rx * rr);
    const z = Math.round(main.z + Math.sin(ang) * main.rz * rr);
    const edge = islandEdge(x, z, main).r;
    if (edge > 0.9) continue;
    if (placer.nearCircle(x, z, 1.8)) continue;
    if (Math.abs(z - 8) < 3.4 && x > 22 && x < 33) continue;
    if (distanceToTrack(x, z) < 5.4) continue;
    if (x > -8 && x < 20 && z > 16 && z < 34) continue; // station zone
    let blocked = false;
    for (const r of placer.rects) {
      if (Math.abs(x - r.x) < r.hw + 1.5 && Math.abs(z - r.z) < r.hd + 1.5) { blocked = true; break; }
    }
    if (blocked) continue;
    // check not directly under the rail (extra margin) and on solid ground
    if (groundAt(x, z) == null) continue;
    const style = edge > 0.8 ? treeRng.pick(['round', 'tall', 'round']) : treeRng.pick(['round', 'round', 'blossom', 'tall']);
    addTree(solidBatch, x, baseY + 0.05, z, treeRng, { scale: treeRng.range(0.85, 1.2), style });
    trees++;
    // sometimes a second small tree or bush next to it
    if (treeRng() < 0.4 && islandEdge(x + 1.5, z + 1.2, main).r < 0.9 && !placer.rects.some((r) => Math.abs(x + 1.5 - r.x) < r.hw + 1.0 && Math.abs(z + 1.2 - r.z) < r.hd + 1.0)) {
      solidBatch.add(x + 1.6, baseY + 0.55, z + 1.2, 0.9, 0.95, 0.9, tinted(0x6aa565, treeRng.range(0.85, 1.1)), 0.3);
    }
  }
  // Foreground pocket trees near known empty spots
  for (const [x, z, style, scale] of [
    [16.2, 8.2, 'blossom', 1.0], [27.8, 12.6, 'round', 0.95], [-16.8, 17.8, 'blossom', 1.05],
    [-4.0, 15.6, 'round', 1.0], [-24.5, 1.0, 'tall', 1.1], [-24.0, -7.5, 'tall', 1.0], [27.0, -14.0, 'blossom', 1.1],
  ]) {
    if (islandEdge(x, z, main).r < 0.9 && distanceToTrack(x, z) > 4.8) addTree(solidBatch, x, baseY + 0.04, z, treeRng, { scale, style });
  }

  // --- People at the station forecourt and pond -----------------------------
  for (let i = 0; i < 10; i++) addPerson(ctx, rng.range(-3, 17), baseY + 0.08, rng.range(19.5, 22.5), rng);
  for (let i = 0; i < 7; i++) {
    const a = rng() * TAU;
    addPerson(ctx, 22 + Math.cos(a) * 5.7, baseY + 0.1, 8 + Math.sin(a) * 5.0, rng);
  }

  void rej;
  return { spire, counts, placedBuildings: placer.rects.filter((r) => !r.reserved).length };
}

// ---------------------------------------------------------------------------
// Satellite islands
// ---------------------------------------------------------------------------

function buildDepot(ctx, baseY, rng) {
  const { solidBatch, glowBatch } = ctx;
  const ix = 48, iz = 28;
  // --- Engine shed inside the rail loop -------------------------------------
  const ex = 48.6, ez = 31.0, ew = 7.4, ed = 6.2;
  solidBatch.add(ex, baseY + 0.22, ez, ew + 2.2, 0.44, ed + 2.2, tinted(0xb59d88));
  solidBatch.add(ex, baseY + 2.2, ez, ew, 4.0, ed, tinted(0xb85a48));
  // brick columns
  for (let i = -2; i <= 2; i++) {
    for (const side of [-1, 1]) {
      solidBatch.add(ex + i * (ew / 4), baseY + 2.2, ez + side * (ed / 2 - 0.15), 0.65, 4.0, 0.65, tinted(0xf1d6ac, 0.94));
    }
  }
  solidBatch.add(ex, baseY + 4.55, ez, ew + 0.9, 0.55, ed + 0.9, tinted(0xf1d6ac, 0.95));
  // front (+z) and back (-z) arched bay openings glowing warm
  for (const side of [-1, 1]) {
    for (const off of [-2.3, 0, 2.3]) {
      faceBox(solidBatch, 'z', side, ez + side * (ed / 2), ex + off, baseY + 2.2, 1.8, 2.9, 0.18, tinted(0x3a2638));
      faceBox(glowBatch, 'z', side, ez + side * (ed / 2), ex + off, baseY + 2.0, 1.35, 2.35, 0.12, HDR.warm[0].clone().multiplyScalar(0.82));
      // arched top
      faceBox(solidBatch, 'z', side, ez + side * (ed / 2), ex + off, baseY + 3.9, 1.9, 0.35, 0.3, tinted(0xf1d6ac));
    }
  }
  // vaulted roof: stepped teal slabs
  for (let i = 0; i < 4; i++) {
    const w = ew + 1.4 - i * 1.7;
    solidBatch.add(ex, baseY + 4.96 + i * 0.62, ez, Math.max(1.4, w), 0.62, ed + 1.2 - i * 0.35, tinted(i % 2 ? 0x3f8f8a : 0x2f6e79, 0.95 + i * 0.03));
  }
  solidBatch.add(ex, baseY + 7.6, ez, 1.2, 0.4, ed * 0.8, tinted(0xffd27a));
  // roof vents + clock
  solidBatch.add(ex - 1.6, baseY + 8.0, ez, 0.8, 1.6, 0.8, tinted(0x31556a));
  solidBatch.add(ex + 1.4, baseY + 8.0, ez, 0.8, 1.6, 0.8, tinted(0x31556a));
  // sign
  addVoxelSign(glowBatch, 'DEPOT', ex, baseY + 5.0, ez + ed / 2 + 0.85, 0.46, HDR.neonGold.clone().multiplyScalar(0.95), 'z+', 1, 0.16);
  solidBatch.add(ex, baseY + 5.0, ez + ed / 2 + 0.72, 5.6, 4.2, 0.18, tinted(0x211b3c));

  // --- Water tower inside loop, north-west corner ----------------------------
  const wx = 42.4, wz = 26.4;
  for (const [ox, oz] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) {
    solidBatch.add(wx + ox, baseY + 2.1, wz + oz, 0.3, 4.2, 0.3, tinted(0x4c3a47));
  }
  solidBatch.add(wx, baseY + 2.5, wz, 2.4, 0.25, 2.4, tinted(0x4c3a47));
  solidBatch.add(wx, baseY + 4.65, wz, 3.2, 0.35, 3.2, tinted(0x4c3a47));
  solidBatch.add(wx, baseY + 5.85, wz, 2.7, 2.1, 2.7, tinted(0x8f6a58));
  solidBatch.add(wx, baseY + 7.05, wz, 3.0, 0.35, 3.0, tinted(0x3f8f8a));
  solidBatch.add(wx, baseY + 7.55, wz, 1.2, 0.65, 1.2, tinted(0x3f8f8a));
  glowBatch.add(wx, baseY + 2.52, wz, 2.55, 0.14, 2.55, HDR.lantern.clone().multiplyScalar(0.85));

  // --- Containers, crates, barrels around the outer rim ---------------------
  const containerColors = [0xd85c52, 0x3f8f8a, 0xe7b35a, 0x4f6fb5, 0xd9878e, 0x728f5a];
  const spots = [
    [39.6, 20.0, 0.2, 2], [59.0, 23.8, 1.2, 1], [59.3, 36.6, 0.0, 2], [54.5, 40.2, 1.4, 1],
    [40.2, 37.8, 0.5, 2], [61.2, 30.8, 1.57, 1], [36.6, 26.2, 0.2, 1], [50.5, 16.2, 0.1, 2],
  ];
  for (const [cx, cz, rot, stack] of spots) {
    if (islandEdge(cx, cz, ISLAND_BY_ID.se).r > 0.94) continue;
    if (distanceToTrack(cx, cz) < 3.0) continue;
    for (let s = 0; s < stack; s++) {
      const c = tinted(rng.pick(containerColors), rng.range(0.86, 1.08));
      const ccx = cx + (s === 1 ? rng.range(-0.3, 0.3) : 0);
      const ccz = cz + (s === 1 ? rng.range(-0.3, 0.3) : 0);
      solidBatch.add(ccx, baseY + 0.8 + s * 1.65, ccz, 2.9, 1.55, 1.55, c, rot + (s === 1 ? rng.range(-0.15, 0.15) : 0));
      solidBatch.add(ccx, baseY + 1.57 + s * 1.65, ccz, 2.95, 0.1, 1.6, tinted(0x2c2949), rot);
    }
  }
  // small crates
  for (let i = 0; i < 16; i++) {
    const cx = ix + rng.range(-12.5, 12.5);
    const cz = iz + rng.range(-10.5, 10.5);
    if (islandEdge(cx, cz, ISLAND_BY_ID.se).r > 0.86) continue;
    if (distanceToTrack(cx, cz) < 2.8) continue;
    if (Math.abs(cx - ex) < 5.5 && Math.abs(cz - ez) < 4.6) continue;
    if (Math.hypot(cx - wx, cz - wz) < 2.4) continue;
    const s = rng.range(0.65, 1.05);
    solidBatch.add(cx, baseY + s / 2 + 0.02, cz, s, s, s, tinted(rng.pick([0xb7865c, 0xcaa272, 0x9c6b55, 0xd6b184]), rng.range(0.9, 1.08)), rng.range(0, 1.5));
  }
  // crane beside the containers
  const crx = 39.2, crz = 36.4;
  if (islandEdge(crx, crz, ISLAND_BY_ID.se).r < 0.9 && distanceToTrack(crx, crz) > 2.6) {
    solidBatch.add(crx, baseY + 2.5, crz, 0.9, 5.0, 0.9, tinted(0xe7b35a));
    solidBatch.add(crx + 1.3, baseY + 5.05, crz, 5.2, 0.55, 0.6, tinted(0xe7b35a));
    solidBatch.add(crx - 1.2, baseY + 5.1, crz, 1.8, 1.2, 1.2, tinted(0x3f8f8a));
    solidBatch.add(crx + 3.2, baseY + 4.2, crz, 0.14, 1.4, 0.14, tinted(0x2c2949));
    solidBatch.add(crx + 3.2, baseY + 3.35, crz, 0.9, 0.45, 0.9, tinted(0xd85c52));
    solidBatch.add(crx - 2.6, baseY + 0.65, crz, 1.5, 1.3, 1.5, tinted(0xd0a678));
  }
  // depot lamps and figures
  addLamp(ctx, 43.2, baseY, 35.6, rng, { h: 3.0 });
  addLamp(ctx, 54.4, baseY, 26.8, rng, { h: 3.0 });
  addLamp(ctx, 53.6, baseY, 35.0, rng, { h: 3.0 });
  for (let i = 0; i < 5; i++) addPerson(ctx, 46.5 + rng.range(-3, 3), baseY + 0.12, 26.6 + rng.range(-1.2, 1.2), rng);
  // a few trees around the rim
  for (const [x, z, style] of [[36.2, 34.2, 'tall'], [60.2, 29.2, 'tall'], [47.0, 38.8, 'round']]) {
    if (islandEdge(x, z, ISLAND_BY_ID.se).r < 0.9 && distanceToTrack(x, z) > 3.4) addTree(solidBatch, x, baseY, z, rng, { scale: 0.8, style });
  }
}

function buildObservatory(ctx, baseY, rng) {
  const { solidBatch, glowBatch } = ctx;
  const island = ISLAND_BY_ID.ne;
  // --- Main observatory tower -------------------------------------------------
  const ox = 31.6, oz = -48.2;
  solidBatch.add(ox, baseY + 0.4, oz, 10.4, 0.8, 10.4, tinted(0x8a86a8));
  solidBatch.add(ox, baseY + 1.05, oz, 8.8, 0.6, 8.8, tinted(0xe1d6e8));
  solidBatch.add(ox, baseY + 1.6, oz, 7.4, 0.5, 7.4, tinted(0x9d9bc4));
  const bodyY0 = baseY + 1.8;
  const bodyH = 17.0;
  solidBatch.add(ox, bodyY0 + bodyH / 2, oz, 6.8, bodyH, 6.8, tinted(0xdad2e8));
  // fluted pilasters
  for (const cx of [-1, 1]) for (const cz of [-1, 1]) {
    solidBatch.add(ox + cx * 3.2, bodyY0 + bodyH / 2, oz + cz * 3.2, 0.95, bodyH + 0.4, 0.95, tinted(0xb9b2d8));
  }
  for (const yy of [6.0, 12.0]) {
    solidBatch.add(ox, bodyY0 + yy, oz, 7.2, 0.45, 7.2, tinted(0x9c8bc4));
  }
  // tall lit windows on all four sides
  for (const f of [
    { axis: 'z', sign: 1, plane: oz + 3.4, uCenter: ox, halfSpan: 2.9 },
    { axis: 'x', sign: 1, plane: ox + 3.4, uCenter: oz, halfSpan: 2.9 },
  ]) {
    addWindowGrid(ctx, {
      ...f, yStart: bodyY0 + 2.6, yEnd: bodyY0 + bodyH - 2.2, floorH: 2.75, bay: 1.75, winW: 0.72, winH: 1.65,
      litProb: 0.68, palette: [...HDR.cool, HDR.warm[2]], rng, glass: new THREE.Color(0x25315e), sill: tinted(0x9c8bc4), colBias: 0.12, floorBias: 0.1,
    });
    faceBox(solidBatch, f.axis, f.sign, f.plane, f.uCenter, bodyY0 + 8.6, 1.6, 1.6, 0.3, tinted(0xffd27a));
    faceBox(glowBatch, f.axis, f.sign, f.plane, f.uCenter, bodyY0 + 8.6, 0.72, 0.72, 0.42, HDR.neonGold.clone().multiplyScalar(0.9));
  }
  // observation gallery ring
  const galY = bodyY0 + bodyH - 2.2;
  solidBatch.add(ox, galY, oz, 9.2, 0.55, 9.2, tinted(0x7f7cac));
  solidBatch.add(ox, galY + 0.4, oz, 9.5, 0.2, 9.5, tinted(0xffd27a));
  for (let i = -4; i <= 4; i++) for (const s of [-1, 1]) {
    if (Math.abs(i) > 1) {
      solidBatch.add(ox + i, galY + 1.1, oz + s * 4.45, 0.3, 1.1, 0.3, tinted(0xd8d1e8));
      solidBatch.add(ox + s * 4.45, galY + 1.1, oz + i, 0.3, 1.1, 0.3, tinted(0xd8d1e8));
    }
  }
  // dome collar + stepped dome
  const domeY = bodyY0 + bodyH;
  solidBatch.add(ox, domeY + 0.35, oz, 8.0, 0.7, 8.0, tinted(0x9c8bc4));
  solidBatch.add(ox, domeY + 0.82, oz, 8.4, 0.25, 8.4, tinted(0xffd27a));
  let dy = domeY + 0.95;
  const domeLayers = [
    [7.2, 1.2, 0xcfc8e6], [6.6, 1.05, 0xe7e0f2], [5.7, 1.0, 0xc5bfe2], [4.7, 0.95, 0xe3dcef],
    [3.6, 0.9, 0xbfb8df], [2.5, 0.85, 0xdcd5eb], [1.5, 0.8, 0xc9c2e4],
  ];
  for (const [dw, dh, col] of domeLayers) {
    solidBatch.add(ox, dy + dh / 2, oz, dw, dh, dw, tinted(col));
    // glowing slit windows around dome drum
    if (dw > 4) {
      for (const [ax, sg] of [['z', 1], ['z', -1], ['x', 1], ['x', -1]]) {
        if (dw > 5.4) {
          faceBox(glowBatch, ax, sg, ax === 'z' ? oz + (sg * dw) / 2 : ox + (sg * dw) / 2, ax === 'z' ? ox : oz, dy + dh * 0.5, 0.8, dh * 0.56, 0.12, HDR.cool[0].clone().multiplyScalar(0.85));
        }
      }
    }
    dy += dh;
  }
  // golden finial
  solidBatch.add(ox, dy + 0.45, oz, 1.3, 0.9, 1.3, tinted(0xffd27a));
  solidBatch.add(ox, dy + 1.25, oz, 0.5, 1.6, 0.5, tinted(0xffd27a));
  glowBatch.add(ox, dy + 2.25, oz, 0.55, 0.55, 0.55, HDR.neonGold.clone());
  // telescope tube emerging from the dome toward the sky (up and to the left/front)
  const tele = new BoxMeshBuilder({ ao: false });
  const tubeCol = new THREE.Color(0x3f8f8a);
  const goldCol = new THREE.Color(0xffd27a);
  tele.box(0, 0, 0, 2.1, 2.1, 6.8, tubeCol);
  tele.box(0, 0, 3.6, 2.6, 2.6, 1.1, goldCol);
  tele.box(0, 0, -3.3, 2.4, 2.4, 0.8, tinted(0x2c5d6c));
  tele.box(0, 0, 4.15, 1.7, 1.7, 0.25, HDR.cool[2].clone().multiplyScalar(1.6), { hdr: 1 });
  const teleMesh = new THREE.Mesh(tele.buildGeometry(), ctx.staticMat);
  teleMesh.castShadow = true;
  teleMesh.receiveShadow = true;
  teleMesh.position.set(ox - 0.9, domeY + 5.6, oz + 2.0);
  teleMesh.rotation.set(-0.72, -0.45, 0.38, 'YXZ');
  ctx.scene.add(teleMesh);

  // --- Annex with sign + small dome -----------------------------------------
  const ax = 38.2, az = -46.8;
  solidBatch.add(ax, baseY + 0.45, az, 6.6, 0.9, 5.6, tinted(0x9d9bc4));
  solidBatch.add(ax, baseY + 2.85, az, 5.6, 4.0, 4.6, tinted(0xe7e0f2));
  solidBatch.add(ax, baseY + 5.05, az, 6.1, 0.5, 5.1, tinted(0x8c88b8));
  solidBatch.add(ax, baseY + 5.55, az, 4.6, 0.7, 3.8, tinted(0xcfc8e6));
  solidBatch.add(ax, baseY + 6.2, az, 3.2, 0.65, 2.7, tinted(0xb9b2d8));
  solidBatch.add(ax, baseY + 6.7, az, 1.7, 0.55, 1.6, tinted(0xe7e0f2));
  for (const f of [
    { axis: 'z', sign: 1, plane: az + 2.3, uCenter: ax, halfSpan: 2.4 },
    { axis: 'x', sign: 1, plane: ax + 2.8, uCenter: az, halfSpan: 2.0 },
  ]) {
    addWindowGrid(ctx, {
      ...f, yStart: baseY + 1.9, yEnd: baseY + 3.9, floorH: 2.2, bay: 1.8, winW: 0.95, winH: 1.5,
      litProb: 0.72, palette: [...HDR.cool, ...HDR.warm], rng, glass: new THREE.Color(0x25315e), colBias: 0.1, floorBias: 0.1,
    });
  }
  addVoxelSign(glowBatch, 'OBSERVATORY', ax, baseY + 4.7, az + 2.55, 0.33, HDR.neonCyan.clone().multiplyScalar(0.95), 'z+', 1, 0.14);
  solidBatch.add(ax, baseY + 4.7, az + 2.45, 8.2, 3.0, 0.14, tinted(0x211b3c));

  // --- Radio mast -----------------------------------------------------------
  const mx = 39.4, mz = -50.6;
  solidBatch.add(mx, baseY + 0.5, mz, 2.2, 1.0, 2.2, tinted(0x8c88b8));
  for (let i = 0; i < 6; i++) {
    solidBatch.add(mx, baseY + 1.0 + i * 3.5 + 1.75, mz, 0.7 - i * 0.07, 3.5, 0.7 - i * 0.07, tinted(i % 2 ? 0xe7e0f2 : 0xb9b2d8));
    if (i < 5) {
      solidBatch.add(mx, baseY + 2.2 + i * 3.5, mz, 1.7 - i * 0.15, 0.22, 1.7 - i * 0.15, tinted(0x7f7cac));
      if (i % 2 === 1) glowBatch.add(mx, baseY + 3.4 + i * 3.5, mz, 0.34, 0.34, 0.34, HDR.neonRed.clone().multiplyScalar(0.95));
    }
  }
  glowBatch.add(mx, baseY + 22.6, mz, 0.56, 0.56, 0.56, HDR.neonRed.clone().multiplyScalar(1.05));
  solidBatch.add(mx, baseY + 23.7, mz, 0.16, 2.4, 0.16, tinted(0x2c2949));
  // guy wires as thin dark beams
  for (const [gx, gz] of [[mx - 4.5, mz + 3.5], [mx + 4.2, mz + 3.6], [mx + 0.5, mz - 4.6]]) {
    if (islandEdge(gx, gz, island).r < 0.95) {
      const a = new THREE.Vector3(mx, baseY + 16.5, mz);
      const b = new THREE.Vector3(gx, baseY + 0.2, gz);
      solidBatch.addBeam(a, b, 0.1, tinted(0x3b3962));
      solidBatch.add(gx, baseY + 0.4, gz, 0.6, 0.8, 0.6, tinted(0x7f7cac));
    }
  }
  // little dome hut + lamps + trees
  solidBatch.add(28.2, baseY + 1.2, -52.0, 2.6, 2.4, 2.6, tinted(0xd8d1e8));
  solidBatch.add(28.2, baseY + 2.7, -52.0, 3.0, 0.55, 3.0, tinted(0x8c88b8));
  solidBatch.add(28.2, baseY + 3.2, -52.0, 2.0, 0.5, 2.0, tinted(0xcfc8e6));
  glowBatch.add(28.2, baseY + 1.5, -50.68, 0.7, 1.0, 0.14, HDR.warm[1].clone().multiplyScalar(0.95));
  for (const [lx, lz] of [[27.6, -44.6], [35.8, -44.4], [42.4, -49.0]]) {
    if (islandEdge(lx, lz, island).r < 0.93 && distanceToTrack(lx, lz) > 3.6) addLamp(ctx, lx, baseY, lz, rng, { h: 3.1, glow: HDR.cool[1] });
  }
  for (const [tx, tz, style] of [[24.4, -49.8, 'tall'], [24.8, -52.6, 'tall'], [43.6, -45.2, 'tall'], [26.2, -47.2, 'blossom']]) {
    if (islandEdge(tx, tz, island).r < 0.9 && distanceToTrack(tx, tz) > 3.6) addTree(solidBatch, tx, baseY, tz, rng, { scale: 0.82, style });
  }
  // small stair up to the tower
  for (let s = 0; s < 3; s++) {
    solidBatch.add(ox, baseY + 0.2 + s * 0.35, oz + 5.5 - s * 0.55, 4.2 - s * 0.3, 0.36 + s * 0.35, 0.9, tinted(0xb9b2d8, 0.94));
  }
}

function buildTemple(ctx, baseY, rng) {
  const { solidBatch, glowBatch } = ctx;
  const island = ISLAND_BY_ID.nw;
  const tx = -46.0, tz = -38.4;
  // --- Stepped temple plinth -------------------------------------------------
  solidBatch.add(tx, baseY + 0.25, tz, 13.0, 0.5, 12.0, tinted(0x5b5a75));
  const tiers = [
    { w: 11.6, d: 10.6, h: 1.7, col: 0x5a7f7e },
    { w: 9.8, d: 8.8, h: 1.7, col: 0x4f8c86 },
    { w: 8.0, d: 7.0, h: 1.7, col: 0x5a9a90 },
    { w: 6.2, d: 5.2, h: 1.7, col: 0x4f8c86 },
    { w: 4.4, d: 3.6, h: 1.7, col: 0x5a9a90 },
  ];
  let y = baseY + 0.5;
  for (let i = 0; i < tiers.length; i++) {
    const t = tiers[i];
    solidBatch.add(tx, y + t.h / 2, tz, t.w, t.h, t.d, tinted(t.col, 0.96 + i * 0.015));
    // gold trim at tier top
    solidBatch.add(tx, y + t.h - 0.16, tz, t.w + 0.35, 0.3, t.d + 0.35, tinted(0xf2c26a, 0.92));
    // dark opening / glowing inner seal on the south face
    const zf = tz + t.d / 2;
    if (i < 4) {
      const openW = Math.max(1.2, t.w * 0.3);
      faceBox(solidBatch, 'z', 1, zf, tx, y + t.h * 0.52, openW + 0.3, t.h * 0.82, 0.3, tinted(0x1e2140));
      faceBox(glowBatch, 'z', 1, zf, tx, y + t.h * 0.52, openW, t.h * 0.66, 0.14, HDR.neonCyan.clone().multiplyScalar(0.65));
    }
    // side glyph strips
    for (const f of [{ axis: 'x', sign: 1, plane: tx + t.w / 2 }, { axis: 'x', sign: -1, plane: tx - t.w / 2 }]) {
      faceBox(glowBatch, f.axis, f.sign, f.plane, tz, y + t.h * 0.52, 1.0, t.h * 0.5, 0.14, HDR.neonGold.clone().multiplyScalar(0.62));
    }
    y += t.h;
  }
  const topY = y;
  // altar + giant glowing azure crystal
  solidBatch.add(tx, topY + 0.25, tz, 3.4, 0.5, 2.8, tinted(0x3f6a70));
  solidBatch.add(tx, topY + 0.7, tz, 2.4, 0.5, 2.0, tinted(0xffd27a));
  const crystalY = topY + 2.2;
  glowBatch.add(tx, crystalY, tz, 1.5, 3.8, 1.5, hdrColor(0x4fe6ff, 2.2), 0.0);
  glowBatch.add(tx, crystalY + 0.2, tz, 2.4, 2.0, 2.4, hdrColor(0x48c4ff, 1.6), Math.PI / 4);
  glowBatch.add(tx - 1.5, crystalY - 0.8, tz + 0.4, 0.7, 2.0, 0.7, hdrColor(0x8a7bff, 1.8), 0.35);
  glowBatch.add(tx + 1.45, crystalY - 1.0, tz - 0.3, 0.6, 1.7, 0.6, hdrColor(0x4fe6ff, 1.9), -0.35);
  glowBatch.add(tx + 0.3, crystalY + 0.1, tz + 1.2, 0.55, 1.5, 0.55, hdrColor(0x8a7bff, 1.8), 0.25);
  solidBatch.add(tx, crystalY + 2.2, tz, 0.5, 0.6, 0.5, tinted(0xffd27a));
  // corner finials on the top tier and four tall corner obelisks around the base
  for (const cx of [-1, 1]) for (const cz of [-1, 1]) {
    solidBatch.add(tx + cx * 1.8, topY + 0.9, tz + cz * 1.5, 0.8, 1.8, 0.8, tinted(0xf2c26a));
    glowBatch.add(tx + cx * 1.8, topY + 2.1, tz + cz * 1.5, 0.55, 0.6, 0.55, HDR.lantern.clone());
    const bx = tx + cx * 6.0, bz = tz + cz * 5.2;
    solidBatch.add(bx, baseY + 2.6, bz, 1.3, 5.2, 1.3, tinted(0x4d7d75));
    solidBatch.add(bx, baseY + 5.4, bz, 1.8, 0.5, 1.8, tinted(0xf2c26a));
    solidBatch.add(bx, baseY + 6.0, bz, 1.0, 0.9, 1.0, tinted(0x5a9a90));
    glowBatch.add(bx, baseY + 6.85, bz, 0.6, 0.7, 0.6, HDR.neonCyan.clone().multiplyScalar(0.9));
  }
  // grand stairs on the south side
  for (let s = 0; s < 5; s++) {
    solidBatch.add(tx, baseY + 0.22 + s * 0.36, tz + 5.9 + s * 0.62, 3.4 + s * 0.25, 0.38 + s * 0.36, 0.8, tinted(0x6d9790, 0.92 + s * 0.015));
  }
  // torii-like gate at the foot of the stairs
  const gz = tz + 10.3;
  for (const off of [-2.5, 2.5]) {
    solidBatch.add(tx + off, baseY + 2.2, gz, 0.55, 4.4, 0.55, tinted(0xc9584d));
    solidBatch.add(tx + off, baseY + 0.35, gz, 0.9, 0.7, 0.9, tinted(0x3d3a5a));
  }
  solidBatch.add(tx, baseY + 4.15, gz, 6.6, 0.45, 0.7, tinted(0xc9584d));
  solidBatch.add(tx, baseY + 4.62, gz, 7.2, 0.3, 0.9, tinted(0x2f2c4e));
  glowBatch.add(tx, baseY + 3.65, gz, 1.6, 0.32, 0.3, HDR.lantern.clone().multiplyScalar(0.9));

  // --- Maple trees, stone lanterns, paths -----------------------------------
  const maples = [
    [-51.4, -34.0, 1.0], [-40.8, -43.0, 1.05], [-51.0, -42.6, 0.9], [-40.6, -32.6, 0.9], [-47.8, -29.8, 0.85],
  ];
  for (const [x, z, sc] of maples) {
    if (islandEdge(x, z, island).r < 0.9 && distanceToTrack(x, z) > 3.2) addTree(solidBatch, x, baseY, z, rng, { scale: sc, style: 'autumn' });
  }
  for (const [lx, lz] of [[-41.6, -29.2], [-50.2, -28.8], [-37.4, -30.0]]) {
    if (islandEdge(lx, lz, island).r < 0.9 && distanceToTrack(lx, lz) > 3.0) {
      // stone lantern
      solidBatch.add(lx, baseY + 0.5, lz, 0.8, 1.0, 0.8, tinted(0x93847e));
      solidBatch.add(lx, baseY + 1.25, lz, 0.4, 0.55, 0.4, tinted(0x7c6f78));
      glowBatch.add(lx, baseY + 1.75, lz, 0.55, 0.6, 0.55, HDR.lantern.clone());
      solidBatch.add(lx, baseY + 2.2, lz, 0.95, 0.3, 0.95, tinted(0x4f8c86));
    }
  }
  // paved approach path from the gate toward the rail platform side
  for (let z = -28.2; z >= -30.6; z -= 1.0) {
    for (let x = -48.5; x <= -43.5; x += 1.0) {
      if (islandEdge(x, z, island).r < 0.93) solidBatch.add(x, baseY + 0.05, z, 1.0, 0.1, 1.0, tinted(rng.pick([0xb9b4c4, 0xa8a4b6, 0xc7c0cf]), rng.range(0.93, 1.04)));
    }
  }
  // small glowing rune cubes on edge pylons
  for (const [x, z] of [[-53.2, -27.6], [-38.6, -27.2]]) {
    if (islandEdge(x, z, island).r < 0.94 && distanceToTrack(x, z) > 2.8) {
      solidBatch.add(x, baseY + 1.0, z, 0.8, 2.0, 0.8, tinted(0x4d7d75));
      glowBatch.add(x, baseY + 2.25, z, 0.55, 0.55, 0.55, HDR.neonCyan.clone().multiplyScalar(0.95));
    }
  }
}

function buildGardens(ctx, baseY, rng) {
  const { solidBatch, glowBatch } = ctx;
  const island = ISLAND_BY_ID.sw;
  // --- Glass conservatory on the west half ----------------------------------
  const gx = -47.6, gz = 39.6;
  solidBatch.add(gx, baseY + 0.3, gz, 7.8, 0.6, 6.8, tinted(0xbfa88d));
  solidBatch.add(gx, baseY + 0.85, gz, 7.0, 0.5, 6.0, tinted(0xd8c1a0));
  // low stone base wall
  solidBatch.add(gx, baseY + 1.65, gz, 6.6, 1.2, 5.6, tinted(0xb88a6e));
  solidBatch.add(gx, baseY + 2.28, gz, 6.9, 0.28, 5.9, tinted(0xffd27a));
  // frame posts
  for (const cx of [-1, 0, 1]) for (const cz of [-1, 1]) {
    solidBatch.add(gx + cx * 3.15, baseY + 3.6, gz + cz * 2.6, 0.38, 3.6, 0.38, tinted(0x3c7d82));
  }
  // glowing glass walls (teal + warm interior)
  const glassCool = HDR.cool[0].clone().multiplyScalar(0.62);
  const glassWarm = HDR.warm[1].clone().multiplyScalar(0.85);
  for (const f of [
    { axis: 'z', sign: 1, plane: gz + 2.6, uCenter: gx, halfSpan: 2.6 },
    { axis: 'z', sign: -1, plane: gz - 2.6, uCenter: gx, halfSpan: 2.6 },
    { axis: 'x', sign: 1, plane: gx + 3.15, uCenter: gz, halfSpan: 2.1 },
    { axis: 'x', sign: -1, plane: gx - 3.15, uCenter: gz, halfSpan: 2.1 },
  ]) {
    // wall panels between posts
    for (let i = 0; i < 3; i++) {
      const u = f.uCenter - f.halfSpan + 0.7 + i * ((f.halfSpan * 2 - 1.4) / 2);
      const col = i === 1 ? glassWarm : glassCool;
      faceBox(glowBatch, f.axis, f.sign, f.plane, u, baseY + 3.35, 1.25, 1.85, 0.12, col.clone().multiplyScalar(rng.range(0.84, 1.06)));
      if (i === 1) {
        // a plant silhouette inside the central pane
        faceBox(solidBatch, f.axis, f.sign, f.plane + f.sign * 0.08, u, baseY + 2.75, 0.45, 0.7, 0.12, tinted(0x3f7e58));
        faceBox(solidBatch, f.axis, f.sign, f.plane + f.sign * 0.08, u, baseY + 3.35, 0.24, 0.7, 0.12, tinted(0x6b4a3f));
      }
    }
    faceBox(solidBatch, f.axis, f.sign, f.plane, f.uCenter, baseY + 4.42, f.halfSpan * 2 + 0.2, 0.3, 0.32, tinted(0x3c7d82));
  }
  // vaulted glass roof
  solidBatch.add(gx, baseY + 4.75, gz, 7.1, 0.4, 6.1, tinted(0x3c7d82));
  const roofCols = [0x3c7d82, 0x8fdce6, 0x3c7d82, 0xbfeff4, 0x3c7d82];
  for (let i = 0; i < 5; i++) {
    const w = 6.6 - i * 1.25;
    const d = 5.6 - i * 1.05;
    solidBatch.add(gx, baseY + 5.15 + i * 0.48, gz, w, 0.46, d, tinted(roofCols[i]));
  }
  solidBatch.add(gx, baseY + 7.55, gz, 1.1, 0.4, 0.9, tinted(0xffd27a));
  glowBatch.add(gx, baseY + 8.0, gz, 0.55, 0.55, 0.55, HDR.neonGold.clone());
  // dome cupola on conservatory
  solidBatch.add(gx, baseY + 8.5, gz, 0.3, 1.2, 0.3, tinted(0xffd27a));

  // --- Blossom trees, hedges, flower beds, boulders -------------------------
  const blossoms = [
    [-46.4, 44.8, 1.15], [-40.6, 45.2, 1.05], [-44.8, 45.5, 0.95], [-53.0, 35.2, 1.1],
    [-52.4, 30.9, 0.95], [-38.0, 30.2, 0.9], [-34.2, 44.6, 1.0],
  ];
  for (const [x, z, sc] of blossoms) {
    const edge = islandEdge(x, z, island).r;
    const dTrack = distanceToTrack(x, z);
    const dPond = Math.hypot(x + 37.0, z - 39.8);
    if (edge < 0.89 && dTrack > 3.6 && dPond > 5.8) addTree(solidBatch, x, baseY, z, rng, { scale: sc, style: 'blossom' });
  }
  for (const [x, z, sc, st] of [[-48.2, 29.6, 0.95, 'round'], [-35.2, 28.6, 0.85, 'tall'], [-52.0, 43.2, 0.9, 'round']]) {
    if (islandEdge(x, z, island).r < 0.9 && distanceToTrack(x, z) > 3.4) addTree(solidBatch, x, baseY, z, rng, { scale: sc, style: st });
  }
  // flower beds as dotted voxel patches
  for (let i = 0; i < 24; i++) {
    const x = -43 + rng.range(-11, 11);
    const z = 34 + rng.range(-8.5, 9.5);
    if (islandEdge(x, z, island).r > 0.86) continue;
    if (distanceToTrack(x, z) < 3.6) continue;
    if (Math.hypot(x - (-37.0), z - 39.8) < 5.6) continue;
    if (Math.abs(x - gx) < 4.6 && Math.abs(z - gz) < 4.2) continue;
    const col = rng.pick([0xf08aa4, 0xffd26b, 0xd68cdd, 0xfff0d8, 0xf27b72, 0xffa8c8]);
    const w = rng.range(1.4, 2.8);
    solidBatch.add(x, baseY + 0.4, z, w, 0.6, rng.range(1.0, 2.0), tinted(0x5c9455, rng.range(0.88, 1.08)), rng.range(-0.3, 0.3));
    for (let k = 0; k < 4; k++) {
      solidBatch.add(x + rng.range(-w * 0.4, w * 0.4), baseY + 0.85, z + rng.range(-0.6, 0.6), 0.42, 0.42, 0.42, tinted(col, rng.range(0.9, 1.08)));
    }
  }
  // little wooden bridge over the water channel
  for (let x = -44.2; x <= -39.8; x += 0.8) {
    solidBatch.add(x, baseY + 0.45, 44.0, 0.72, 0.18, 2.8, tinted(rng.pick([0xa87858, 0x936549, 0xb98a65])));
  }
  for (const zz of [42.75, 45.25]) {
    solidBatch.add(-42.0, baseY + 1.05, zz, 4.8, 0.16, 0.16, tinted(0x7c5545));
    for (const xx of [-44.2, -42.0, -39.8]) solidBatch.add(xx, baseY + 0.8, zz, 0.18, 1.2, 0.18, tinted(0x7c5545));
  }
  // garden lamps + people
  for (const [lx, lz] of [[-34.0, 38.0], [-39.6, 36.2], [-46.0, 35.2], [-32.8, 44.0]]) {
    if (islandEdge(lx, lz, island).r < 0.88 && distanceToTrack(lx, lz) > 3.4 && Math.hypot(lx + 37, lz - 39.8) > 5.6) {
      addLamp(ctx, lx, baseY, lz, rng, { h: 2.7, glow: HDR.lantern });
    }
  }
  for (let i = 0; i < 6; i++) {
    const a = rng() * TAU;
    const rr = 6.0 + rng() * 1.6;
    const x = -37.0 + Math.cos(a) * rr;
    const z = 39.8 + Math.sin(a) * rr;
    if (islandEdge(x, z, island).r < 0.85) addPerson(ctx, x, baseY + 0.1, z, rng);
  }
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------
export function createCity(scene, ctxIn) {
  const ctx = { ...ctxIn, scene };
  const clocks = createClockSystem(scene, ctx.solidBatch);
  const mainInfo = buildMainCity(ctx, clocks);
  const rngSe = mulberry32(9301);
  const rngNe = mulberry32(9302);
  const rngNw = mulberry32(9303);
  const rngSw = mulberry32(9304);
  buildDepot(ctx, ISLAND_BY_ID.se.top, rngSe);
  buildObservatory(ctx, ISLAND_BY_ID.ne.top, rngNe);
  buildTemple(ctx, ISLAND_BY_ID.nw.top, rngNw);
  buildGardens(ctx, ISLAND_BY_ID.sw.top, rngSw);
  // connecting trail markers / lantern posts on each island near the rail corridor
  return { update: clocks.update, spire: mainInfo.spire, counts: mainInfo.counts, placedBuildings: mainInfo.placedBuildings };
}
