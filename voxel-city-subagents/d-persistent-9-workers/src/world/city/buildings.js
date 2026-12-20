// Procedural buildings: gabled townhouses, shopfronts, terraces and stepped
// setback towers. Everything is built from axis-aligned voxel boxes with
// glowing window panes, balconies, awnings, rooftop gardens and antennas.

import { PALETTE, isInIsland } from '../../layout.js';
import { mulberry32, hash2, mixHex, shadeHex, clamp } from '../../shared/utils.js';
import {
  COLORS, addBuilding, canPlaceBuilding, heightCap, addFacadeBox, facadePos,
  worldCellType, T_PATH, T_PLAZA, islandById,
} from './voxel.js';

const GH = 3.2;
const FH = 2.6;
const TOWER_GH = 3.3;
const TOWER_FH = 2.75;

function pickFront(ctx, isl, cx, cz, w, d) {
  const hw = w * 0.5, hd = d * 0.5;
  const probes = [
    [0, hd + 1.6, 0],
    [0, -hd - 1.6, 1],
    [hw + 1.6, 0, 2],
    [-hw - 1.6, 0, 3],
  ];
  for (const [dx, dz, side] of probes) {
    const t = worldCellType(ctx, isl, cx + dx, cz + dz);
    if (t === T_PATH || t === T_PLAZA) return side;
  }
  return 0;
}

function addWindow(ctx, cx, cz, w, d, side, along, y, u, opts = {}) {
  const ww = opts.ww ?? 0.84;
  const wh = opts.wh ?? 1.08;
  const litThreshold = opts.litThreshold ?? 0.72;
  if (u < litThreshold) {
    let col;
    if (u < 0.1) col = PALETTE.windowCool;
    else if (u < 0.45) col = PALETTE.windowLit;
    else col = PALETTE.windowWarm;
    addFacadeBox(ctx, 'glow', cx, cz, w, d, side, along, y, 0.05, ww, wh, 0.14, col, 0, opts.hdr ?? 1.25);
  } else {
    const col = COLORS.glass[Math.floor(u * 991) % COLORS.glass.length];
    addFacadeBox(ctx, 'detail', cx, cz, w, d, side, along, y, 0.05, ww, wh, 0.14, col);
  }
}

function addDoor(ctx, cx, cz, w, d, side, along, y0, color = PALETTE.navy) {
  addFacadeBox(ctx, 'detail', cx, cz, w, d, side, along, y0 + 0.9, 0.07, 0.92, 1.8, 0.18, color);
  addFacadeBox(ctx, 'detail', cx, cz, w, d, side, along, y0 + 0.88, 0.16, 0.12, 0.5, 0.06, PALETTE.gold);
  // small glowing lantern over the door
  addFacadeBox(ctx, 'glow', cx, cz, w, d, side, along, y0 + 2.35, 0.14, 0.34, 0.34, 0.34, PALETTE.windowLit, 0, 1.45);
  addFacadeBox(ctx, 'solid', cx, cz, w, d, side, along, y0 + 2.62, 0.14, 0.5, 0.12, 0.5, PALETTE.charcoal);
  // threshold step
  const [sx, sz] = facadePos(cx, cz, w, d, side, along, 0.35);
  ctx.batches.detail.add(sx, 0.58, sz, side < 2 ? 1.2 : 0.5, 0.16, side < 2 ? 0.5 : 1.2, PALETTE.stone);
}

function addAwning(ctx, cx, cz, w, d, side, alongCenter, y, length, pair, outDepth = 1.1) {
  const n = Math.max(2, Math.round(length / 0.95));
  const sw = length / n;
  for (let i = 0; i < n; i++) {
    const along = alongCenter - length * 0.5 + sw * (i + 0.5);
    const col = pair[i % 2];
    addFacadeBox(ctx, 'solid', cx, cz, w, d, side, along, y, outDepth * 0.5 + 0.06, sw + 0.02, 0.14, outDepth, col);
  }
  // valance strip at the outer edge
  addFacadeBox(ctx, 'solid', cx, cz, w, d, side, alongCenter, y - 0.18, outDepth + 0.02, length, 0.26, 0.1, pair[1]);
}

function addFlowerBox(ctx, cx, cz, w, d, side, along, y) {
  addFacadeBox(ctx, 'detail', cx, cz, w, d, side, along, y, 0.2, 0.92, 0.22, 0.34, mixHex(PALETTE.soil, PALETTE.terracotta, 0.4));
  const h = hash2(Math.round(along * 11 + cx * 3), Math.round(y * 7 + cz), 77);
  const col = h > 0.66 ? PALETTE.blossom : h > 0.33 ? PALETTE.foliageLight : PALETTE.gold;
  addFacadeBox(ctx, 'foliage', cx, cz, w, d, side, along - 0.24, y + 0.2, 0.22, 0.34, 0.24, 0.34, PALETTE.foliageLight);
  addFacadeBox(ctx, 'detail', cx, cz, w, d, side, along + 0.16, y + 0.24, 0.24, 0.22, 0.24, 0.22, col);
}

// ---------------------------------------------------------------------------
// Houses & shops
// ---------------------------------------------------------------------------
export function planHouse(w, d, rng, style, cap, roofMode) {
  const alongX = w >= d;
  const span = alongX ? d : w;
  const nSteps = Math.max(2, Math.round(span / 1.5));
  const roofH = roofMode === 'flat' ? 1.62 : nSteps * 0.85 + (rng() < 0.72 ? 1.08 : 0.3);
  const maxBodyBottom = cap.top - 0.1 - roofH - 0.32;
  let want;
  if (style === 'central') want = 2 + Math.floor(rng() * 3); // 2-4 floors
  else if (style === 'cap') want = 1 + Math.floor(rng() * 3); // 1-3
  else if (style === 'outer') want = 1 + Math.floor(rng() * 3);
  else want = 1 + Math.floor(rng() * 2);
  let floors = want;
  while (floors > 1 && 1.0 + GH + (floors - 1) * FH > maxBodyBottom) floors--;
  return { floors, roofMode, nSteps, roofH, alongX, span };
}

export function buildHouse(ctx, isl, o) {
  const B = ctx.batches;
  const rng = mulberry32(o.seed);
  const { cx, cz, w, d, floors, front } = o;
  const wall = o.wall, trim = o.trim, roof = o.roof;
  const floorH = FH, groundH = GH;
  const bodyH = groundH + (floors - 1) * floorH;
  const y0 = 1.0;
  const bodyTop = y0 + bodyH;
  const roofBase = bodyTop + 0.32;
  const softTrim = mixHex(trim, wall, 0.25);

  // plinth & body
  B.solid.base(cx, 0.5, cz, w + 0.55, 0.5, d + 0.55, mixHex(PALETTE.stone, PALETTE.limestone, 0.45));
  B.solid.base(cx, y0, cz, w, bodyH, d, wall);
  // ground floor base course
  B.solid.base(cx, y0, cz, w + 0.1, 0.5, d + 0.1, mixHex(trim, PALETTE.stone, 0.35));

  // corner quoins on larger houses
  if (w >= 5.2 && rng() < 0.75) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      B.solid.base(cx + sx * (w * 0.5 - 0.18), y0, cz + sz * (d * 0.5 - 0.18), 0.38, bodyH, 0.38, softTrim);
    }
  }
  // floor belts
  for (let f = 1; f < floors; f++) {
    const y = y0 + groundH + (f - 1) * floorH - 0.1;
    B.solid.add(cx, y, cz, w + 0.18, 0.22, d + 0.18, trim);
  }
  // eaves cornice
  B.solid.base(cx, bodyTop, cz, w + 0.5, 0.32, d + 0.5, trim);

  let top = bodyTop + 0.32;
  if (o.roofMode !== 'flat') {
    // stepped voxel gable roof
    const alongX = w >= d;
    const span = alongX ? d : w;
    const len = alongX ? w : d;
    const eave = 0.55;
    const nSteps = Math.max(2, Math.round(span / 1.5));
    const stepH = 0.85;
    for (let i = 0; i < nSteps; i++) {
      const wi = (span + eave) * (1 - i / nSteps);
      if (wi < 0.5) break;
      const c = mixHex(roof, i % 2 ? PALETTE.charcoal : PALETTE.limestone, i % 2 ? 0.16 : 0.06);
      const yb = roofBase + i * stepH;
      if (alongX) B.solid.base(cx, yb, cz, len + eave, stepH, wi + 0.06, c);
      else B.solid.base(cx, yb, cz, wi + 0.06, stepH, len + eave, c);
      top = yb + stepH;
    }
    // ridge cap
    if (alongX) B.solid.base(cx, top, cz, len + eave * 0.7, 0.3, 0.5, mixHex(roof, PALETTE.cream, 0.25));
    else B.solid.base(cx, top, cz, 0.5, 0.3, len + eave * 0.7, mixHex(roof, PALETTE.cream, 0.25));
    top += 0.3;
    // chimney
    const hasChimney = rng() < 0.78;
    if (hasChimney) {
      const off = (rng() - 0.5) * (len * 0.5);
      const px = alongX ? cx + off : cx + (rng() < 0.5 ? -1 : 1) * w * 0.16;
      const pz = alongX ? cz + (rng() < 0.5 ? -1 : 1) * d * 0.16 : cz + off;
      const cTop = roofBase + nSteps * stepH + 0.95;
      const cBot = roofBase + 0.35;
      B.solid.base(px, cBot, pz, 0.7, cTop - cBot, 0.7, mixHex(PALETTE.brick, PALETTE.stone, rng() * 0.5));
      B.solid.base(px, cTop, pz, 0.9, 0.2, 0.9, PALETTE.charcoal);
      top = Math.max(top, cTop + 0.2);
    }
    // dormer on the front slope
    if (span >= 5.4 && rng() < 0.5) {
      const dx = alongX ? cx + (rng() - 0.5) * (len * 0.35) : cx;
      const dz = alongX ? cz : cz + (rng() - 0.5) * (len * 0.35);
      const yb = roofBase + stepH * 0.55;
      B.solid.base(dx, yb, dz, 1.15, 0.95, 1.15, wall);
      B.solid.base(dx, yb + 0.95, dz, 1.4, 0.2, 1.4, roof);
      B.glow.add(dx, yb + 0.5, dz + (cz >= 0 ? 0.6 : -0.6), 0.55, 0.48, 0.12, PALETTE.windowLit, 0, 1.2);
    }
  } else {
    // flat roof: deck, parapet, garden / tank / skylight
    B.solid.base(cx, roofBase, cz, w - 0.3, 0.2, d - 0.3, mixHex(roof, PALETTE.charcoal, 0.45));
    const pTop = roofBase + 0.2;
    const ph = 0.56;
    for (const s of [-1, 1]) {
      B.solid.base(cx + s * (w * 0.5 - 0.16), pTop, cz, 0.34, ph, d + 0.34, trim);
      B.solid.base(cx, pTop, cz + s * (d * 0.5 - 0.16), w + 0.34, ph, 0.34, trim);
    }
    top = pTop + ph;
    const roll = rng();
    if (roll < 0.45) {
      // rooftop garden
      const gw = w * 0.5, gd = d * 0.48;
      const gx = cx - w * 0.16, gz = cz - d * 0.12;
      B.solid.base(gx, pTop + 0.2, gz, gw, 0.24, gd, mixHex(PALETTE.soil, PALETTE.grass, 0.4));
      B.foliage.base(gx, pTop + 0.44, gz, gw * 0.75, 0.42, gd * 0.7, PALETTE.foliage);
      B.foliage.add(gx + gw * 0.24, pTop + 0.72, gz + gd * 0.2, 0.5, 0.5, 0.5, PALETTE.foliageLight);
      B.detail.add(gx - gw * 0.2, pTop + 0.62, gz - gd * 0.18, 0.28, 0.28, 0.28, PALETTE.blossom);
      B.detail.add(gx + gw * 0.1, pTop + 0.62, gz - gd * 0.24, 0.26, 0.26, 0.26, PALETTE.gold);
      // water tank on the other side
      const tx = cx + w * 0.22, tz = cz + d * 0.16;
      B.solid.base(tx, pTop + 0.2, tz, 0.92, 1.15, 0.92, mixHex(PALETTE.rock, PALETTE.terracotta, 0.4));
      B.solid.base(tx, pTop + 1.35, tz, 1.04, 0.16, 1.04, PALETTE.charcoal);
      top = Math.max(top, pTop + 1.51);
    } else if (roll < 0.78) {
      // skylight + vent
      B.glow.add(cx - w * 0.12, pTop + 0.28, cz - d * 0.1, 1.2, 0.16, 1.0, PALETTE.windowCool, 0, 1.05);
      B.solid.add(cx + w * 0.2, pTop + 0.42, cz + d * 0.12, 0.6, 0.7, 0.6, PALETTE.slate);
      top = Math.max(top, pTop + 0.8);
    } else {
      // pergola + planter
      const px = cx - w * 0.16, pz = cz;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        B.solid.base(px + sx * 0.75, pTop + 0.2, pz + sz * 0.7, 0.16, 1.15, 0.16, PALETTE.soil);
      }
      B.solid.base(px, pTop + 1.35, pz, 1.9, 0.16, 1.7, PALETTE.terracotta);
      B.foliage.add(px, pTop + 1.62, pz, 1.7, 0.36, 1.5, PALETTE.foliage);
      top = Math.max(top, pTop + 1.85);
    }
  }

  // ------- facade openings -------
  const g = (side) => (side < 2 ? w : d);
  const shop = o.shop;
  for (let side = 0; side < 4; side++) {
    const L = g(side);
    const cols = clamp(Math.floor((L - 0.7) / 1.85), 1, 4);
    const usable = Math.max(0, L - 1.1);
    for (let f = 0; f < floors; f++) {
      const yC = y0 + (f === 0 ? groundH * 0.6 : groundH + (f - 1) * floorH + floorH * 0.58);
      for (let c = 0; c < cols; c++) {
        const along = cols === 1 ? 0 : -usable * 0.5 + usable * (c / (cols - 1));
        if (f === 0 && side === front) continue; // handled below (shop / door)
        const u = hash2(c * 13 + side * 7 + o.seed, f * 17 + 3, o.seed + 5);
        addWindow(ctx, cx, cz, w, d, side, along, yC, u);
        if (f > 0 && side === front && rng() < 0.3 && c === 0) {
          addFlowerBox(ctx, cx, cz, w, d, side, along, yC - 0.72);
        }
      }
    }
  }
  // front ground floor
  {
    const L = g(front);
    const doorAlong = clamp(sideSign(o.seed) * (L * 0.5 - 1.0), -L * 0.5 + 0.8, L * 0.5 - 0.8);
    addDoor(ctx, cx, cz, w, d, front, doorAlong, y0, rng() < 0.5 ? PALETTE.navy : PALETTE.soil);
    if (shop) {
      const sw = Math.min(L - 1.9, 2.7);
      const shopAlong = L > 4.6 ? -Math.sign(doorAlong) * Math.min(1.15, L * 0.2) : 0;
      addFacadeBox(ctx, 'glow', cx, cz, w, d, front, shopAlong, y0 + 1.58, 0.06, sw, 1.42, 0.14, PALETTE.windowWarm, 0, 1.3);
      addFacadeBox(ctx, 'solid', cx, cz, w, d, front, shopAlong, y0 + 2.36, 0.12, sw + 0.24, 0.16, 0.2, PALETTE.charcoal);
      const pair = COLORS.awnings[Math.floor(rng() * COLORS.awnings.length)];
      addAwning(ctx, cx, cz, w, d, front, shopAlong, y0 + 2.74, Math.min(L - 0.6, sw + 1.0), pair, 1.15);
      // neon shop sign
      if (rng() < 0.72) {
        const nc = COLORS.neon[Math.floor(rng() * COLORS.neon.length)];
        addFacadeBox(ctx, 'neon', cx, cz, w, d, front, shopAlong + (rng() - 0.5) * 0.4, y0 + 3.32, 0.14, Math.min(sw * 0.8, 1.9), 0.34, 0.12, nc, 0, 1.5);
      }
    } else if (L > 4.2) {
      // second small window beside the door
      const wAlong = -doorAlong * 0.8;
      const u = hash2(11 + o.seed, 23, o.seed + 9);
      addWindow(ctx, cx, cz, w, d, front, wAlong, y0 + 1.7, u, { litThreshold: 0.62 });
      if (rng() < 0.45) {
        const pair = COLORS.awnings[Math.floor(rng() * COLORS.awnings.length)];
        addAwning(ctx, cx, cz, w, d, front, wAlong, y0 + 2.62, 1.5, pair, 0.8);
      }
    }
  }

  // little rooftop antenna (stays under the antenna cap)
  if (o.antenna !== false && rng() < 0.4 && top + 2.1 <= o.cap.antenna) {
    const ax = cx + (rng() - 0.5) * w * 0.4, az = cz + (rng() - 0.5) * d * 0.4;
    B.detail.base(ax, top, az, 0.14, 1.7, 0.14, PALETTE.charcoal);
    B.glow.add(ax, top + 1.82, az, 0.34, 0.34, 0.34, PALETTE.gold, 0, 1.5);
    top += 1.99;
  }

  return { top, front, bodyTop, roofBase };
}

function sideSign(seed) {
  return hash2(seed, 31, 7) > 0.5 ? 1 : -1;
}

export function makeHouseSpec(rng, style, regionName) {
  let w, d;
  const roll = rng();
  if (style === 'central') {
    w = 4.4 + rng() * 1.9; d = 4.4 + rng() * 1.9;
  } else if (style === 'outer' || style === 'cap') {
    w = 4.2 + rng() * 1.7; d = 4.2 + rng() * 1.8;
  } else {
    w = 4.1 + rng() * 1.6; d = 4.1 + rng() * 1.7;
  }
  if (rng() < 0.35) { const t = w; w = d; d = t; }
  let wall;
  if (rng() < 0.17) wall = COLORS.coolWalls[Math.floor(rng() * COLORS.coolWalls.length)];
  else wall = COLORS.warmWalls[Math.floor(rng() * COLORS.warmWalls.length)];
  const trim = COLORS.trims[Math.floor(rng() * COLORS.trims.length)];
  const roof = COLORS.roofs[Math.floor(rng() * COLORS.roofs.length)];
  const roofMode = rng() < 0.24 ? 'flat' : 'gable';
  return { w, d, wall, trim, roof, roofMode, shop: roll < 0.42 };
}

// ---------------------------------------------------------------------------
// Towers
// ---------------------------------------------------------------------------
export function planTower(w, d, rng, style, cap, regionName) {
  let target;
  if (style === 'central') target = 23 + rng() * 12;
  else if (style === 'cap') target = 12 + rng() * 13;
  else if (style === 'outer') target = 11 + rng() * 13;
  else if (style === 'lantern') target = 7 + rng() * 4;
  else target = 10 + rng() * 11;
  const bodyTopMax = cap.top - 3.8;
  const desired = Math.min(target, bodyTopMax);
  let floors = Math.floor((desired - 1.0 - TOWER_GH) / TOWER_FH) + 1;
  floors = Math.max(2, Math.min(12, floors));
  while (floors > 2 && 1.0 + TOWER_GH + (floors - 1) * TOWER_FH > cap.top - 3.2) floors--;
  const crownRoll = rng();
  const crown = style === 'central' ? (crownRoll < 0.55 ? 'spire' : crownRoll < 0.85 ? 'garden' : 'lantern')
    : (crownRoll < 0.32 ? 'spire' : crownRoll < 0.72 ? 'garden' : 'flat');
  return { floors, crown };
}

export function buildTower(ctx, isl, o) {
  const B = ctx.batches;
  const rng = mulberry32(o.seed);
  const { cx, cz, w, d, floors, front } = o;
  const wall = o.wall, trim = o.trim, roof = o.roof;
  const cap = o.cap;
  const y0 = 1.0;

  let f1 = floors, f2 = 0;
  let w2 = w, d2 = d;
  if (floors >= 5 && w >= 6.3 && d >= 6.3) {
    f1 = Math.ceil(floors * 0.6);
    f2 = floors - f1;
    w2 = Math.max(4.2, w - 2.0);
    d2 = Math.max(4.2, d - 2.0);
  }
  const h1 = TOWER_GH + (f1 - 1) * TOWER_FH;
  const h2 = f2 > 0 ? f2 * TOWER_FH : 0;
  const tier1Top = y0 + h1;
  const tier2Top = tier1Top + h2;
  const softTrim = mixHex(trim, wall, 0.35);
  const accent = rng() < 0.5 ? PALETTE.gold : mixHex(PALETTE.copperVerdigris, trim, 0.3);

  // plinth + main body
  B.solid.base(cx, 0.5, cz, w + 0.7, 0.5, d + 0.7, mixHex(PALETTE.stone, PALETTE.limestone, 0.4));
  B.solid.base(cx, y0, cz, w, h1, d, wall);
  B.solid.base(cx, y0, cz, w + 0.12, 0.62, d + 0.12, mixHex(trim, PALETTE.stone, 0.4));

  // corner pilasters tier 1
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    B.solid.base(cx + sx * (w * 0.5 - 0.2), y0, cz + sz * (d * 0.5 - 0.2), 0.42, h1, 0.42, softTrim);
  }
  // floor belts + accent rings
  for (let f = 1; f < f1; f++) {
    const y = y0 + TOWER_GH + (f - 1) * TOWER_FH - 0.1;
    B.solid.add(cx, y, cz, w + 0.2, 0.22, d + 0.2, trim);
  }
  // tier 1 cornice / terrace slab
  B.solid.base(cx, tier1Top, cz, w + 0.55, 0.4, d + 0.55, trim);
  const t1CapTop = tier1Top + 0.4;

  if (f2 > 0) {
    // terrace railing + planter on the setback
    for (const s of [-1, 1]) {
      B.solid.base(cx + s * (w * 0.5 + 0.05), t1CapTop, cz, 0.26, 0.5, d + 0.3, softTrim);
      B.solid.base(cx, t1CapTop, cz + s * (d * 0.5 + 0.05), w + 0.3, 0.5, 0.26, softTrim);
    }
    const hx = cx + (w * 0.5 + 0.15) * (rng() < 0.5 ? -1 : 1);
    const hz = cz + (d * 0.5 - 0.9) * (rng() < 0.5 ? -1 : 1);
    B.foliage.base(hx, t1CapTop + 0.25, hz, 0.8, 0.5, 0.8, PALETTE.foliage);
    B.detail.add(hx + 0.2, t1CapTop + 0.72, hz, 0.3, 0.3, 0.3, PALETTE.blossom);

    // tier 2
    B.solid.base(cx, t1CapTop, cz, w2, h2, d2, mixHex(wall, PALETTE.cream, 0.12));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      B.solid.base(cx + sx * (w2 * 0.5 - 0.18), t1CapTop, cz + sz * (d2 * 0.5 - 0.18), 0.38, h2, 0.38, softTrim);
    }
    for (let f = 1; f < f2; f++) {
      const y = t1CapTop + (f - 1) * TOWER_FH + TOWER_FH - 0.4;
      B.solid.add(cx, y, cz, w2 + 0.18, 0.2, d2 + 0.18, trim);
    }
    // accent band near the top of tier 2
    B.solid.add(cx, t1CapTop + h2 - 0.75, cz, w2 + 0.28, 0.34, d2 + 0.28, accent);
  } else {
    B.solid.add(cx, tier1Top - 0.85, cz, w + 0.28, 0.34, d + 0.28, accent);
  }
  // top cornice
  const topW = f2 > 0 ? w2 : w, topD = f2 > 0 ? d2 : d;
  const topBase = f2 > 0 ? t1CapTop + h2 : tier1Top;
  B.solid.base(cx, topBase, cz, topW + 0.5, 0.42, topD + 0.5, trim);
  let top = topBase + 0.42;
  const crownBase = top;

  // ------- windows -------
  const addTierWindows = (ww, dd, yStart, nFloors, firstGround) => {
    for (let side = 0; side < 4; side++) {
      const L = side < 2 ? ww : dd;
      const cols = clamp(Math.floor((L - 0.8) / 2.15), 1, 4);
      const usable = Math.max(0, L - 1.5);
      for (let f = 0; f < nFloors; f++) {
        const yC = yStart + (f === 0 && !firstGround ? TOWER_FH * 0.55 : TOWER_GH * 0.62 + (f === 0 ? 0 : (f - 1) * TOWER_FH + TOWER_FH * 0.56));
        for (let c = 0; c < cols; c++) {
          const along = cols === 1 ? 0 : -usable * 0.5 + usable * (c / (cols - 1));
          if (f === 0 && firstGround && side === front && Math.abs(along) < 1.0) continue;
          const u = hash2(c * 13 + side * 7 + o.seed, f * 19 + 5, o.seed + 11);
          addWindow(ctx, cx, cz, ww, dd, side, along, yC, u, { ww: 0.86, wh: 1.28, hdr: 1.28 });
        }
      }
    }
  };
  addTierWindows(w, d, y0, f1, true);
  if (f2 > 0) {
    // upper tier: windows sized for tier 2 dimensions around the same centre
    for (let side = 0; side < 4; side++) {
      const L = side < 2 ? w2 : d2;
      const cols = clamp(Math.floor((L - 0.8) / 2.1), 1, 3);
      const usable = Math.max(0, L - 1.4);
      for (let f = 0; f < f2; f++) {
        const yC = t1CapTop + f * TOWER_FH + TOWER_FH * 0.55;
        for (let c = 0; c < cols; c++) {
          const along = cols === 1 ? 0 : -usable * 0.5 + usable * (c / (cols - 1));
          const u = hash2(c * 17 + side * 5 + o.seed, f * 23 + 7, o.seed + 13);
          addWindow(ctx, cx, cz, w2, d2, side, along, yC, u, { ww: 0.82, wh: 1.2, hdr: 1.28 });
        }
      }
    }
  }

  // ------- balconies -------
  const balCount = Math.min(3, Math.floor(f1 / 2));
  for (let bi = 0; bi < balCount; bi++) {
    const floorIdx = 1 + bi * 2;
    if (floorIdx >= f1) break;
    const side = (front + (bi % 2 === 0 ? 0 : 2)) % 4;
    const L = side < 2 ? w : d;
    const len = Math.min(L * 0.6, 3.2);
    const along = (rng() - 0.5) * 0.6;
    const y = y0 + TOWER_GH + (floorIdx - 1) * TOWER_FH + 0.1;
    const c = mixHex(trim, PALETTE.charcoal, 0.3);
    addFacadeBox(ctx, 'solid', cx, cz, w, d, side, along, y, 0.46, len, 0.2, 0.92, mixHex(PALETTE.limestone, trim, 0.4));
    addFacadeBox(ctx, 'solid', cx, cz, w, d, side, along, y + 0.46, 0.88, len, 0.52, 0.12, c);
    addFacadeBox(ctx, 'foliage', cx, cz, w, d, side, along - len * 0.3, y + 0.42, 0.6, 0.44, 0.4, 0.44, PALETTE.foliage);
  }

  // ------- entrance -------
  {
    const L = front < 2 ? w : d;
    addDoor(ctx, cx, cz, w, d, front, -L * 0.26, y0, PALETTE.navy);
    // canopy
    addFacadeBox(ctx, 'solid', cx, cz, w, d, front, 0, y0 + 2.92, 0.55, Math.min(L * 0.7, 3.6), 0.24, 1.2, accent);
    addFacadeBox(ctx, 'detail', cx, cz, w, d, front, 0, y0 + 2.76, 1.0, Math.min(L * 0.7, 3.6), 0.1, 0.12, PALETTE.charcoal);
    // vertical neon blade sign on some towers
    if (rng() < 0.5) {
      const nc = COLORS.neon[Math.floor(rng() * COLORS.neon.length)];
      const along = L * 0.32;
      const yb = y0 + TOWER_GH + 1.6;
      for (let k = 0; k < 3; k++) {
        addFacadeBox(ctx, 'neon', cx, cz, w, d, front, along, yb + k * 0.62, 0.34, 0.34, 0.56, 0.1, nc, 0, 1.6);
      }
      addFacadeBox(ctx, 'solid', cx, cz, w, d, front, along, yb + 0.62, 0.28, 0.16, 1.8, 0.16, PALETTE.charcoal);
    }
  }

  // ------- crown -------
  const crown = o.crown || 'flat';
  const avail = cap.top - crownBase;
  if ((crown === 'spire' || crown === 'lantern') && avail >= 2.0) {
    if (crown === 'spire') {
      const steps = avail >= 3.6 ? 4 : 2;
      const stepH = Math.min(0.95, (avail - 0.1) / steps);
      const baseW = topW * 0.72, baseD = topD * 0.72;
      for (let i = 0; i < steps; i++) {
        const k = 1 - i / steps * 0.8;
        const c = i === steps - 1 ? accent : mixHex(roof, i % 2 ? PALETTE.copperVerdigris : PALETTE.cream, 0.12);
        B.solid.base(cx, crownBase + i * stepH, cz, baseW * k, stepH, baseD * k, c);
        top = crownBase + (i + 1) * stepH;
      }
      // finial + orb
      const room = Math.min(2.2, cap.antenna - top - 0.02);
      if (room > 0.5) {
        B.solid.base(cx, top, cz, 0.2, Math.max(0.3, room - 0.42), 0.2, accent);
        const orbY = Math.min(cap.antenna - 0.21, top + room - 0.22);
        B.glow.add(cx, orbY, cz, 0.44, 0.42, 0.44, PALETTE.gold, 0, 1.65);
        top = orbY + 0.21;
      }
    } else {
      // glowing lantern crown
      B.solid.base(cx, crownBase, cz, topW * 0.72, 0.5, topD * 0.72, trim);
      const gy = crownBase + 0.5;
      B.glow.add(cx, gy + 0.8, cz, 1.25, 1.6, 1.25, PALETTE.windowLit, 0, 1.55);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        B.solid.base(cx + sx * 0.62, gy, cz + sz * 0.62, 0.18, 1.6, 0.18, trim);
      }
      const capH = Math.min(1.4, Math.max(0.4, avail - 1.6));
      B.solid.base(cx, gy + 1.6, cz, 1.9, capH * 0.55, 1.9, roof);
      B.solid.base(cx, gy + 1.6 + capH * 0.55, cz, 1.05, capH * 0.45, 1.05, accent);
      top = gy + 1.6 + capH;
      const room = Math.min(1.7, cap.antenna - top - 0.02);
      if (room > 0.6) {
        B.solid.base(cx, top, cz, 0.18, room - 0.36, 0.18, accent);
        B.glow.add(cx, top + room - 0.18, cz, 0.38, 0.36, 0.38, PALETTE.gold, 0, 1.6);
        top += room;
      }
    }
  } else {
    // flat crown with parapet / rooftop garden / water tank
    B.solid.base(cx, crownBase, cz, topW - 0.35, 0.22, topD - 0.35, mixHex(roof, PALETTE.charcoal, 0.45));
    const pY = crownBase + 0.22;
    for (const s of [-1, 1]) {
      B.solid.base(cx + s * (topW * 0.5 - 0.16), pY, cz, 0.32, 0.55, topD + 0.3, trim);
      B.solid.base(cx, pY, cz + s * (topD * 0.5 - 0.16), topW + 0.3, 0.55, 0.32, trim);
    }
    top = pY + 0.55;
    const roll = rng();
    if (roll < 0.55 && topW >= 5) {
      const gw = topW * 0.46, gd = topD * 0.46;
      const gx = cx - topW * 0.16, gz = cz - topD * 0.14;
      B.solid.base(gx, pY + 0.16, gz, gw, 0.26, gd, mixHex(PALETTE.soil, PALETTE.grass, 0.45));
      B.foliage.base(gx, pY + 0.42, gz, gw * 0.78, 0.44, gd * 0.78, PALETTE.foliage);
      B.foliage.add(gx + gw * 0.28, pY + 0.74, gz + gd * 0.18, 0.55, 0.55, 0.55, PALETTE.blossom);
      B.detail.add(gx - gw * 0.22, pY + 0.66, gz + gd * 0.2, 0.3, 0.3, 0.3, PALETTE.gold);
      const tx = cx + topW * 0.2, tz = cz + topD * 0.16;
      B.solid.base(tx, pY + 0.16, tz, 1.0, 1.25, 1.0, mixHex(PALETTE.rock, PALETTE.terracotta, 0.45));
      B.solid.base(tx, pY + 1.41, tz, 1.14, 0.18, 1.14, PALETTE.charcoal);
      top = Math.max(top, pY + 1.59);
    } else {
      // mechanical penthouse + skylight
      B.solid.base(cx - topW * 0.14, pY + 0.16, cz, topW * 0.42, 1.0, topD * 0.44, mixHex(wall, PALETTE.charcoal, 0.25));
      B.glow.add(cx + topW * 0.2, pY + 0.3, cz - topD * 0.1, 0.9, 0.16, 1.1, PALETTE.windowCool, 0, 1.05);
      top = Math.max(top, pY + 1.16);
    }
    // antenna mast
    const room = Math.min(3.0, cap.antenna - top - 0.25);
    if (room > 0.8) {
      const ax = cx + (rng() - 0.5) * topW * 0.4, az = cz + (rng() - 0.5) * topD * 0.4;
      B.solid.base(ax, top - 0.2, az, 0.16, room, 0.16, PALETTE.charcoal);
      B.glow.add(ax, top + room - 0.1, az, 0.34, 0.32, 0.34, PALETTE.coral, 0, 1.7);
      top += room - 0.2 + 0.1;
    }
  }

  return { top };
}

export function makeTowerSpec(rng, style) {
  let w, d;
  if (style === 'central') { w = 5.6 + rng() * 1.9; d = 5.6 + rng() * 1.9; }
  else if (style === 'cap' || style === 'outer') { w = 5.0 + rng() * 1.6; d = 5.0 + rng() * 1.6; }
  else { w = 4.9 + rng() * 1.4; d = 4.9 + rng() * 1.4; }
  let wall;
  const u = rng();
  if (u < 0.26) wall = COLORS.coolWalls[Math.floor(rng() * COLORS.coolWalls.length)];
  else if (u < 0.42) wall = PALETTE.cream;
  else wall = COLORS.warmWalls[Math.floor(rng() * COLORS.warmWalls.length)];
  const trim = COLORS.trims[Math.floor(rng() * COLORS.trims.length)];
  const roof = COLORS.roofs[Math.floor(rng() * COLORS.roofs.length)];
  return { w, d, wall, trim, roof };
}

// ---------------------------------------------------------------------------
// Placement
// ---------------------------------------------------------------------------
import { reserveMargin, pointInKeepout, getIslandMap, T_GRASS as TG } from './voxel.js';

function makeSpecFor(rng, kind, style, small = false) {
  let spec;
  if (kind === 'tower') {
    spec = makeTowerSpec(rng, style);
    if (small) {
      spec.w = Math.max(4.4, spec.w - 1.0);
      spec.d = Math.max(4.4, spec.d - 1.0);
    }
  } else {
    spec = makeHouseSpec(rng, style, '');
    if (small) {
      spec.w = Math.max(3.9, spec.w - 0.9);
      spec.d = Math.max(3.9, spec.d - 0.9);
    }
  }
  return spec;
}

/** Attempt to place a single building centred at (cx, cz). */
function tryPlaceAt(ctx, isl, region, rng, kind, cx, cz, small = false) {
  const { style, capOverride } = region;
  const isTower = kind === 'tower';
  const spec = makeSpecFor(rng, kind, style, small);
  const w = spec.w, d = spec.d;
  const hw = w * 0.5 + 0.35, hd = d * 0.5 + 0.35;
  const halfDiag = Math.hypot(hw, hd);
  const cap = heightCap(ctx, isl, cx, cz, halfDiag);
  if (capOverride) { cap.top = Math.min(cap.top, capOverride.top); cap.antenna = Math.min(cap.antenna, capOverride.antenna); }
  if (!canPlaceBuilding(ctx, isl, cx, cz, hw, hd, { gap: isTower ? 0.85 : 0.55, reserveExtra: 1.15 })) return false;

  const plan = isTower ? planTower(w, d, rng, style, cap, region.name) : planHouse(w, d, rng, style, cap, spec.roofMode);
  if (isTower && style === 'central' && plan.floors < 4) return false;
  const front = pickFront(ctx, isl, cx, cz, w, d);
  const seed = Math.floor(rng() * 0xffffffff);
  let res;
  if (isTower) {
    res = buildTower(ctx, isl, { cx, cz, w, d, floors: plan.floors, crown: plan.crown, wall: spec.wall, trim: spec.trim, roof: spec.roof, seed, front, cap });
  } else {
    res = buildHouse(ctx, isl, { cx, cz, w, d, floors: plan.floors, wall: spec.wall, trim: spec.trim, roof: spec.roof, roofMode: spec.roofMode, seed, front, cap, shop: spec.shop });
  }
  let top = res.top;
  if (top > cap.antenna + 0.001) top = Math.min(top, cap.antenna);
  addBuilding(ctx, isl, {
    x0: cx - hw, x1: cx + hw, z0: cz - hd, z1: cz + hd,
    top, kind: isTower ? 'tower' : 'house', tag: isTower ? 'tower' : 'house',
    cx, cz, w, d,
  });
  return true;
}

/** Deterministic candidate centres: grass cells, shuffled. */
function candidateCells(ctx, isl, region, rng) {
  const map = getIslandMap(ctx, isl);
  if (!map) return [];
  const list = [];
  const bb = region.bbox;
  for (const entry of map) {
    if (entry[1] !== TG) continue;
    const ix = Math.floor(entry[0] / 2048) - 512;
    const iz = (entry[0] % 2048) - 512;
    if (bb && (ix < bb.x0 || ix > bb.x1 || iz < bb.z0 || iz > bb.z1)) continue;
    if (!isInIsland(isl, ix, iz, -2.7)) continue;
    if (reserveMargin(ctx, isl, ix, iz) < 1.4) continue;
    if (pointInKeepout(ctx, ix, iz, 0.6)) continue;
    list.push([ix, iz]);
  }
  // Fisher-Yates shuffle with the region RNG for deterministic organic spread
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = list[i]; list[i] = list[j]; list[j] = tmp;
  }
  return list;
}

function tryTerrace(ctx, isl, t, rng) {
  const { xStart, zCenter, count, w, d, style } = t;
  const step = w + 0.72;
  const hd = d * 0.5 + 0.35;
  let placed = 0;
  const seedBase = Math.floor(rng() * 0xffffffff);
  for (let i = 0; i < count; i++) {
    const cx = xStart + w * 0.5 + 0.35 + i * step;
    const cap = heightCap(ctx, isl, cx, zCenter, Math.hypot(w * 0.5 + 0.35, hd));
    if (cap.top < 12) continue;
    if (!canPlaceBuilding(ctx, isl, cx, zCenter, w * 0.5 + 0.35, hd, { gap: 0.0, reserveExtra: 1.3, keepoutMargin: 0.8, edgeInset: 2.35 })) continue;
    // touching colliders must be allowed between terrace neighbours; canPlaceBuilding with gap 0 permits exact touching
    const wall = COLORS.warmWalls[Math.floor(rng() * COLORS.warmWalls.length)];
    const trim = COLORS.trims[Math.floor(rng() * COLORS.trims.length)];
    const roof = COLORS.roofs[Math.floor(rng() * COLORS.roofs.length)];
    const roofMode = rng() < 0.14 ? 'flat' : 'gable';
    const plan = planHouse(w, d, rng, style, cap, roofMode);
    const front = pickFront(ctx, isl, cx, zCenter, w, d);
    const res = buildHouse(ctx, isl, {
      cx, cz: zCenter, w, d, floors: plan.floors, wall, trim, roof, roofMode, seed: seedBase + i * 7919,
      front, cap, shop: rng() < 0.55,
    });
    addBuilding(ctx, isl, {
      x0: cx - (w * 0.5 + 0.35), x1: cx + (w * 0.5 + 0.35),
      z0: zCenter - hd, z1: zCenter + hd,
      top: res.top, kind: 'terrace', tag: 'house', cx, cz: zCenter, w, d,
    });
    placed++;
  }
  ctx.counts.terraces += placed;
  return placed;
}

const TERRACES = [
  // north cap row houses fronting the z=-49 street
  { island: 'main', xStart: -57, zCenter: -44.6, count: 3, w: 4.6, d: 5.8, style: 'cap' },
  { island: 'main', xStart: 37, zCenter: -44.6, count: 3, w: 4.6, d: 5.8, style: 'cap' },
  // south cap row houses fronting the z=49 street
  { island: 'main', xStart: -53, zCenter: 44.6, count: 3, w: 4.6, d: 5.8, style: 'cap' },
  { island: 'main', xStart: 36.9, zCenter: 44.6, count: 2, w: 4.6, d: 5.8, style: 'cap' },
];

const REGIONS = [
  { island: 'main', name: 'central', style: 'central', bbox: { x0: -40, x1: 40, z0: -13.5, z1: 13.5 }, targetHouses: 5, targetTowers: 7, attempts: 900 },
  { island: 'main', name: 'north', style: 'cap', bbox: { x0: -68, x1: 68, z0: -67, z1: -37 }, targetHouses: 16, targetTowers: 5, attempts: 1900 },
  { island: 'main', name: 'south', style: 'cap', bbox: { x0: -68, x1: 68, z0: 37, z1: 67 }, targetHouses: 16, targetTowers: 5, attempts: 1900 },
  { island: 'main', name: 'west', style: 'outer', bbox: { x0: -80, x1: -61, z0: -14, z1: 14 }, targetHouses: 7, targetTowers: 2, attempts: 600 },
  { island: 'main', name: 'east', style: 'outer', bbox: { x0: 61, x1: 80, z0: -14, z1: 14 }, targetHouses: 6, targetTowers: 2, attempts: 600 },
  { island: 'aerie', name: 'aerie', style: 'aerie', radial: true, bbox: { x0: 88, x1: 153, z0: -32, z1: 32 }, targetHouses: 9, targetTowers: 2, attempts: 1000 },
  { island: 'blossom', name: 'blossom', style: 'blossom', radial: true, bbox: { x0: -151, x1: -89, z0: -31, z1: 31 }, targetHouses: 8, targetTowers: 2, attempts: 1000 },
  { island: 'lantern', name: 'lantern', style: 'lantern', radial: true, bbox: { x0: 38, x1: 70, z0: 79, z1: 107 }, targetHouses: 2, targetTowers: 0, attempts: 120 },
];

export function buildBuildings(ctx) {
  const report = { terraces: 0, houses: 0, towers: 0, cellsTested: 0, regions: [] };
  // 1. row-house terraces
  for (const t of TERRACES) {
    const isl = islandById(ctx, t.island);
    if (!isl) continue;
    const rng = mulberry32(ctx.seed + Math.floor(hash2(t.xStart * 13, t.zCenter * 7, 5) * 0xffffffff));
    report.terraces += tryTerrace(ctx, isl, t, rng);
  }
  // 2. candidate-driven infill: towers first (they need larger clearings), then houses
  for (const region of REGIONS) {
    const isl = islandById(ctx, region.island);
    if (!isl) continue;
    const rng = mulberry32(ctx.seed + Math.floor(hash2(region.name.length * 37 + region.name.charCodeAt(0), region.attempts, 13) * 0xffffffff));
    let houses = 0, towers = 0;
    const cells = candidateCells(ctx, isl, region, rng);
    // pass A: towers
    let tBudget = region.targetTowers > 0 ? Math.min(1100, Math.max(300, region.attempts)) : 0;
    for (let c = 0; c < cells.length && towers < region.targetTowers && tBudget > 0; c++) {
      const [ix, iz] = cells[c];
      const cx = ix + Math.round((rng() - 0.5) * 0.6 * 2) / 2;
      const cz = iz + Math.round((rng() - 0.5) * 0.6 * 2) / 2;
      for (const small of [false, true]) {
        if (tBudget <= 0) break;
        tBudget--;
        report.cellsTested++;
        if (tryPlaceAt(ctx, isl, region, rng, 'tower', cx, cz, small)) { towers++; break; }
      }
    }
    // pass B: houses
    let hBudget = region.attempts;
    for (let c = 0; c < cells.length && houses < region.targetHouses && hBudget > 0; c++) {
      const [ix, iz] = cells[c];
      const cx = ix + Math.round((rng() - 0.5) * 0.8 * 2) / 2;
      const cz = iz + Math.round((rng() - 0.5) * 0.8 * 2) / 2;
      for (const small of [false, true]) {
        if (hBudget <= 0) break;
        hBudget--;
        report.cellsTested++;
        if (tryPlaceAt(ctx, isl, region, rng, 'house', cx, cz, small)) { houses++; break; }
      }
    }
    report.houses += houses;
    report.towers += towers;
    report.regions.push({ name: region.name, cells: cells.length, houses, towers });
  }
  return report;
}
