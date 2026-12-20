// Signature landmarks and hand-placed set pieces: Aurelia Spire, civic hall &
// clock tower, domed cathedral, market quarter, observatory, Aerie lighthouse,
// Blossom pagoda, Lantern Islet shrine, wind turbines, bridges and fountains.

import { PALETTE, isInIsland } from '../../layout.js';
import { mulberry32, hash2, mixHex, shadeHex, clamp, lerp } from '../../shared/utils.js';
import {
  COLORS, addBuilding, addCollider, addKeepoutCircle, addKeepoutRect,
  addFacadeBox, facadePos, islandById, T_PLAZA,
} from './voxel.js';

function flag(ctx, x, yBase, z, yaw, w, h, colorA, colorB, phase) {
  // pole
  ctx.batches.solid.base(x, yBase, z, 0.18, 2.6, 0.18, PALETTE.charcoal);
  ctx.batches.glow.add(x, yBase + 2.66, z, 0.3, 0.3, 0.3, PALETTE.gold, 0, 1.5);
  ctx.flags.push({ x, y: yBase + 2.5, z, yaw, w, h, colorA, colorB, phase });
}

function lanternString(ctx, x1, z1, y1, x2, z2, y2, count, sag, seed) {
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = lerp(x1, x2, t);
    const z = lerp(z1, z2, t);
    const y = lerp(y1, y2, t) - Math.sin(Math.PI * t) * sag;
    const h = hash2(i * 7 + 1, seed, 31);
    const col = h < 0.25 ? PALETTE.gold : h < 0.5 ? PALETTE.coral : PALETTE.windowLit;
    ctx.batches.glow.add(x, y, z, 0.42, 0.52, 0.42, col, 0, 1.55);
    ctx.batches.solid.add(x, y + 0.3, z, 0.5, 0.1, 0.5, PALETTE.charcoal);
  }
}

// ---------------------------------------------------------------------------
// 1. Aurelia Spire (origin, r < 16, height 88)
// ---------------------------------------------------------------------------
function buildSpire(ctx) {
  const B = ctx.batches;
  const cx = 0, cz = 0;
  const wallA = mixHex(PALETTE.cream, PALETTE.limestone, 0.25);
  const stone = mixHex(PALETTE.stone, PALETTE.limestone, 0.5);
  const teal = PALETTE.copperVerdigris;
  const gold = PALETTE.gold;

  // stepped circular plinth
  B.solid.base(cx, 0.5, cz, 16.5, 0.7, 16.5, stone);
  B.solid.base(cx, 1.2, cz, 14.2, 0.6, 14.2, mixHex(PALETTE.plaza, PALETTE.limestone, 0.4));
  B.solid.base(cx, 1.8, cz, 12.4, 0.5, 12.4, PALETTE.limestone);
  for (const s of [-1, 1]) {
    B.solid.base(s * 6.7, 0.9, 0, 2.0, 0.5, 4.4, stone);
    B.solid.base(0, 0.9, s * 6.7, 4.4, 0.5, 2.0, stone);
  }

  // ------- Tier 1: 1.6 .. 30.0 -------
  const y0 = 1.6;
  const t1Top = 30.0;
  B.solid.base(cx, y0, cz, 11, t1Top - y0, 11, wallA);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    B.solid.base(sx * 4.9, y0, sz * 4.9, 1.5, t1Top - y0, 1.5, mixHex(PALETTE.limestone, PALETTE.sandstone, 0.5));
  }
  B.solid.base(cx, y0, cz, 11.5, 0.7, 11.5, stone);
  B.solid.add(cx, 9.2, cz, 11.4, 0.5, 11.4, teal);
  B.solid.add(cx, 16.8, cz, 11.5, 0.55, 11.5, gold);
  B.solid.add(cx, 24.4, cz, 11.4, 0.5, 11.4, teal);
  // tier 1 tall window strips
  for (let side = 0; side < 4; side++) {
    for (const along of [-2.7, 2.7]) {
      for (let r = 0; r < 4; r++) {
        const y = 7.0 + r * 5.4;
        const u = hash2(side * 11 + Math.round(along * 3), r * 7 + 1, 901);
        const col = u < 0.2 ? PALETTE.windowCool : u < 0.62 ? PALETTE.windowLit : PALETTE.windowWarm;
        addFacadeBox(ctx, u < 0.84 ? 'glow' : 'detail', cx, cz, 11, 11, side, along, y, 0.06, 1.05, 2.5, 0.14, u < 0.84 ? col : 0x2c3e58, 0, 1.28);
      }
    }
  }
  // grand balcony at y = 16.9
  B.solid.add(cx, 17.2, cz, 13.8, 0.6, 13.8, PALETTE.limestone);
  B.solid.add(cx, 17.5, cz, 14.0, 0.5, 0.34, gold);
  B.solid.add(cx, 17.5, cz, 0.34, 0.5, 14.0, gold);
  // rail corner posts with lanterns + flags
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const px = sx * 6.55, pz = sz * 6.55;
    B.solid.base(px, 17.5, pz, 0.5, 1.5, 0.5, PALETTE.limestone);
    B.glow.add(px, 19.3, pz, 0.62, 0.62, 0.62, PALETTE.windowLit, 0, 1.55);
    B.solid.add(px, 19.72, pz, 0.78, 0.16, 0.78, gold);
    const yaw = Math.atan2(sx, sz);
    ctx.flags.push({
      x: px + sx * 0.15, y: 22.4, z: pz + sz * 0.15, yaw, w: 2.6, h: 1.6,
      colorA: PALETTE.coral, colorB: PALETTE.gold, phase: sx * 0.7 + sz * 1.3,
    });
    B.solid.base(px + sx * 0.15, 19.8, pz + sz * 0.15, 0.18, 2.6, 0.18, PALETTE.charcoal);
  }

  // ------- Tier 2: 30.0 .. 50.0 -------
  B.solid.base(cx, t1Top, cz, 9.2, 0.6, 9.2, PALETTE.limestone);
  const t2Top = 50.0;
  B.solid.base(cx, t1Top, cz, 8.6, t2Top - t1Top, 8.6, mixHex(PALETTE.cream, PALETTE.sandstone, 0.22));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    B.solid.base(sx * 3.85, t1Top, sz * 3.85, 1.0, t2Top - t1Top, 1.0, mixHex(PALETTE.limestone, PALETTE.sandstone, 0.5));
  }
  B.solid.add(cx, 38.2, cz, 8.9, 0.45, 8.9, teal);
  B.solid.add(cx, 44.2, cz, 9.0, 0.55, 9.0, gold);
  for (let side = 0; side < 4; side++) {
    for (const along of [-1.9, 1.9]) {
      for (let r = 0; r < 3; r++) {
        const y = 33.6 + r * 5.4;
        const u = hash2(side * 13 + Math.round(along * 3), r * 5 + 3, 902);
        const col = u < 0.18 ? PALETTE.windowCool : u < 0.6 ? PALETTE.windowLit : PALETTE.windowWarm;
        addFacadeBox(ctx, u < 0.86 ? 'glow' : 'detail', cx, cz, 8.6, 8.6, side, along, y, 0.06, 0.95, 2.2, 0.14, u < 0.86 ? col : 0x2c3e58, 0, 1.28);
      }
    }
  }
  B.solid.add(cx, 38.3, cz, 11.0, 0.55, 11.0, PALETTE.limestone);
  B.solid.add(cx, 38.62, cz, 11.2, 0.4, 0.3, gold);
  B.solid.add(cx, 38.62, cz, 0.3, 0.4, 11.2, gold);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    B.glow.add(sx * 5.1, 39.1, sz * 5.1, 0.5, 0.5, 0.5, PALETTE.windowLit, 0, 1.5);
  }

  // ------- Tier 3: 50.0 .. 64.0 -------
  B.solid.base(cx, t2Top, cz, 7.4, 0.5, 7.4, PALETTE.limestone);
  const t3Top = 64.0;
  B.solid.base(cx, t2Top, cz, 6.2, t3Top - t2Top, 6.2, PALETTE.cream);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    B.solid.base(sx * 2.8, t2Top, sz * 2.8, 0.8, t3Top - t2Top, 0.8, mixHex(PALETTE.limestone, PALETTE.sandstone, 0.5));
  }
  B.solid.add(cx, 57.2, cz, 6.6, 0.45, 6.6, gold);
  for (let side = 0; side < 4; side++) {
    for (const along of [-1.2, 1.2]) {
      for (let r = 0; r < 2; r++) {
        const y = 54.4 + r * 6.0;
        const u = hash2(side * 9 + Math.round(along * 3), r * 3 + 7, 903);
        const col = u < 0.2 ? PALETTE.windowCool : PALETTE.windowLit;
        addFacadeBox(ctx, 'glow', cx, cz, 6.2, 6.2, side, along, y, 0.06, 0.82, 2.1, 0.14, col, 0, 1.28);
      }
    }
  }
  // four crown pinnacles
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const px = sx * 3.35, pz = sz * 3.35;
    B.solid.base(px, 56.0, pz, 0.9, 7.0, 0.9, mixHex(PALETTE.cream, teal, 0.25));
    B.solid.base(px, 63.0, pz, 1.15, 0.45, 1.15, gold);
    B.solid.base(px, 63.45, pz, 0.55, 1.3, 0.55, teal);
    B.glow.add(px, 64.95, pz, 0.42, 0.42, 0.42, PALETTE.gold, 0, 1.6);
  }
  // small balcony at 57.4
  B.solid.add(cx, 57.6, cz, 8.4, 0.45, 8.4, PALETTE.limestone);
  B.solid.add(cx, 57.86, cz, 8.6, 0.34, 0.28, gold);
  B.solid.add(cx, 57.86, cz, 0.28, 0.34, 8.6, gold);

  // ------- Tier 4: 64.0 .. 75.0 -------
  B.solid.base(cx, t3Top, cz, 5.0, 4.8, 5.0, teal);
  B.solid.base(cx, t3Top + 4.8, cz, 3.4, 0.5, 3.4, gold);
  B.solid.base(cx, t3Top, cz, 4.4, 10.2, 4.4, PALETTE.cream);
  for (let side = 0; side < 4; side++) {
    for (let r = 0; r < 3; r++) {
      const y = 66.8 + r * 3.1;
      const u = hash2(side * 7 + 1, r * 3 + 11, 904);
      addFacadeBox(ctx, 'glow', cx, cz, 4.4, 4.4, side, 0, y, 0.06, 0.78, 1.9, 0.14, u < 0.25 ? PALETTE.windowCool : PALETTE.windowLit, 0, 1.3);
    }
  }
  // ------- Tier 5: 74.5 .. 79.5 -------
  const t5Base = 74.2;
  B.solid.base(cx, t5Base, cz, 4.6, 0.5, 4.6, PALETTE.limestone);
  B.solid.base(cx, t5Base + 0.5, cz, 3.1, 4.2, 3.1, wallA);
  B.solid.base(cx, t5Base + 4.7, cz, 3.5, 0.5, 3.5, gold);
  for (let side = 0; side < 4; side++) {
    addFacadeBox(ctx, 'glow', cx, cz, 3.1, 3.1, side, 0, t5Base + 2.9, 0.06, 1.2, 1.7, 0.14, PALETTE.windowCool, 0, 1.4);
  }
  // ------- crown spire -------
  let y = t5Base + 5.2;
  const crownSteps = [
    [2.7, 1.9, teal],
    [2.05, 1.8, mixHex(teal, PALETTE.cream, 0.15)],
    [1.4, 1.6, teal],
    [0.75, 1.0, gold],
  ];
  for (const [w, h, c] of crownSteps) {
    B.solid.base(cx, y, cz, w, h, w, c);
    y += h;
  }
  B.solid.base(cx, y, cz, 0.28, 1.3, 0.28, gold);
  B.glow.add(cx, y + 1.44, cz, 0.78, 0.78, 0.78, PALETTE.gold, 0, 1.85);
  B.glow.add(cx, y + 1.98, cz, 0.34, 0.34, 0.34, PALETTE.windowCool, 0, 1.9);
  // top = y + 2.19 ~= 88

  // 4 golden braziers / obelisk statues on the plaza ring
  const statueCols = [PALETTE.gold, PALETTE.copperVerdigris, PALETTE.gold, PALETTE.coral];
  let si = 0;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const px = sx * 10.4, pz = sz * 10.4;
    B.solid.base(px, 0.5, pz, 2.0, 1.2, 2.0, stone);
    B.solid.base(px, 1.7, pz, 1.45, 1.5, 1.45, PALETTE.limestone);
    const col = statueCols[si++ % statueCols.length];
    B.solid.base(px, 3.2, pz, 0.95, 2.3, 0.8, col);
    B.solid.base(px, 5.5, pz, 0.62, 0.62, 0.62, PALETTE.gold);
    B.solid.base(px, 6.12, pz, 0.85, 0.32, 0.85, col);
    B.solid.base(px + 0.62, 3.2, pz, 0.16, 2.6, 0.16, PALETTE.charcoal);
    B.glow.add(px + 0.62, 6.05, pz, 0.44, 0.44, 0.44, PALETTE.gold, 0, 1.7);
    addKeepoutCircle(ctx, px, pz, 1.6);
    addCollider(ctx, px - 1.1, px + 1.1, 0.5, 6.45, pz - 1.1, pz + 1.1, 'statue');
  }

  // landmark colliders (stacked so cameras can climb around the spire)
  const colliders = [
    [-6.8, 6.8, 0.5, 30.0, -6.8, 6.8],
    [-5.0, 5.0, 30.0, 50.0, -5.0, 5.0],
    [-3.7, 3.7, 50.0, 64.0, -3.7, 3.7],
    [-2.6, 2.6, 64.0, 75.0, -2.6, 2.6],
    [-1.8, 1.8, 75.0, 88.0, -1.8, 1.8],
  ];
  for (const c of colliders) addCollider(ctx, c[0], c[1], c[2], c[3], c[4], c[5], 'landmark:spire');
  addBuilding(ctx, islandById(ctx, 'main'), {
    x0: -8.2, x1: 8.2, z0: -8.2, z1: 8.2, top: 88.0, landmark: true,
    kind: 'landmark', tag: 'landmark:spire', collider: false,
  });
  addKeepoutRect(ctx, -8.7, -8.7, 8.7, 8.7);
  ctx.beacons.push({ x: 0, y: y + 1.4, z: 0, color: 0xffe2a0, len: 26, spread: 3.0, speed: 0.34, phase: 0.4 });
}

// ---------------------------------------------------------------------------
// 2. Civic hall + clock tower
// ---------------------------------------------------------------------------
function buildCivic(ctx) {
  const B = ctx.batches;
  const cx = -25.75, cz = -6.5;
  const cream = mixHex(PALETTE.cream, PALETTE.limestone, 0.2);
  const stone = mixHex(PALETTE.stone, PALETTE.limestone, 0.45);
  const gold = PALETTE.gold;

  // hall
  B.solid.base(cx, 0.5, cz, 15.2, 1.0, 10.2, stone);
  B.solid.base(cx, 1.5, cz, 14.0, 10.5, 9.0, cream);
  B.solid.base(cx, 1.5, cz, 14.15, 0.55, 9.15, mixHex(PALETTE.limestone, PALETTE.sandstone, 0.4));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    B.solid.base(cx + sx * 6.8, 1.5, cz + sz * 4.3, 0.7, 10.5, 0.7, mixHex(PALETTE.limestone, PALETTE.sandstone, 0.5));
  }
  B.solid.base(cx, 12.0, cz, 14.7, 0.55, 9.7, PALETTE.limestone);
  // copper hip roof
  B.solid.base(cx, 12.55, cz, 14.5, 0.6, 9.5, PALETTE.copperVerdigris);
  B.solid.base(cx, 13.15, cz, 11.6, 0.55, 7.0, mixHex(PALETTE.copperVerdigris, PALETTE.teal, 0.35));
  B.solid.base(cx, 13.7, cz, 8.2, 0.5, 4.6, tealRoof());
  // portico columns + pediment on south face (z = -2)
  const colX = [-30.6, -28.2, -23.3, -20.9];
  for (const x of colX) {
    B.solid.base(x, 1.5, -1.3, 0.78, 7.2, 0.78, PALETTE.cream);
    B.solid.base(x, 8.3, -1.3, 1.0, 0.4, 1.0, PALETTE.limestone);
    B.solid.base(x, 1.5, -1.3, 1.0, 0.4, 1.0, PALETTE.limestone);
  }
  B.solid.base(cx, 8.7, -1.2, 11.4, 0.7, 2.2, PALETTE.limestone);
  B.solid.base(cx, 9.4, -1.2, 8.4, 0.6, 1.8, PALETTE.cream);
  B.solid.base(cx, 10.0, -1.2, 5.2, 0.6, 1.4, PALETTE.cream);
  B.solid.base(cx, 10.6, -1.2, 2.0, 0.55, 1.1, gold);
  B.glow.add(cx, 9.7, -0.2, 0.9, 0.9, 0.2, PALETTE.gold, 0, 1.5);
  // front steps
  B.solid.base(cx, 0.5, -0.35, 10.5, 0.38, 0.95, PALETTE.limestone);
  B.solid.base(cx, 0.88, -0.75, 9.2, 0.38, 0.75, PALETTE.cream);
  B.solid.base(cx, 1.26, -1.1, 8.0, 0.3, 0.6, PALETTE.limestone);
  // doors
  addFacadeBox(ctx, 'detail', cx, cz, 14, 9, 0, 0, 1.5 + 1.55, 0.05, 2.6, 3.1, 0.2, PALETTE.navy);
  addFacadeBox(ctx, 'glow', cx, cz, 14, 9, 0, 0, 1.5 + 3.4, 0.08, 3.0, 0.4, 0.2, gold, 0, 1.45);
  // hall windows on the three other sides + front upper
  for (const side of [1, 2, 3]) {
    const L = side < 2 ? 14 : 9;
    const cols = side < 2 ? 4 : 2;
    for (let c = 0; c < cols; c++) {
      const along = cols === 1 ? 0 : -(L * 0.32) + (L * 0.64) * (c / (cols - 1));
      const u = hash2(c * 7 + side, 13, 411);
      addFacadeBox(ctx, 'glow', cx, cz, 14, 9, side, along, 7.2, 0.05, 1.15, 2.6, 0.14, u < 0.35 ? PALETTE.windowCool : PALETTE.windowLit, 0, 1.25);
      addFacadeBox(ctx, 'solid', cx, cz, 14, 9, side, along, 8.62, 0.14, 1.45, 0.22, 0.26, PALETTE.limestone);
    }
  }
  for (const along of [-3.3, 0, 3.3]) {
    addFacadeBox(ctx, 'glow', cx, cz, 14, 9, 0, along, 11.1, 0.05, 1.1, 1.3, 0.14, PALETTE.windowLit, 0, 1.25);
  }

  // tower
  const tw = 5.2;
  B.solid.base(cx, 0.5, cz, tw, 13.0, tw, cream);
  B.solid.base(cx, 13.5, cz, 4.7, 13.6, 4.7, mixHex(cream, PALETTE.sandstone, 0.18));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    B.solid.base(cx + sx * 2.05, 13.5, cz + sz * 2.05, 0.55, 13.6, 0.55, PALETTE.limestone);
  }
  B.solid.add(cx, 17.2, cz, 4.95, 0.4, 4.95, PALETTE.sandstone);
  B.solid.add(cx, 23.6, cz, 5.0, 0.45, 5.0, gold);
  // tower slim windows
  for (let side = 0; side < 4; side++) {
    for (let r = 0; r < 3; r++) {
      const y = 15.8 + r * 3.1;
      const u = hash2(side * 5 + 2, r * 7 + 1, 412);
      addFacadeBox(ctx, 'glow', cx, cz, 4.7, 4.7, side, 0, y, 0.05, 0.72, 1.5, 0.14, u < 0.3 ? PALETTE.windowCool : PALETTE.windowWarm, 0, 1.3);
    }
  }
  // clock stage 27.0 .. 31.6
  const yClock = 29.5;
  B.solid.base(cx, 26.8, cz, 5.9, 0.5, 5.9, PALETTE.limestone);
  B.solid.base(cx, 27.3, cz, 5.6, 4.3, 5.6, mixHex(PALETTE.cream, PALETTE.limestone, 0.15));
  B.solid.add(cx, 27.55, cz, 5.75, 0.35, 5.75, gold);
  B.solid.add(cx, 31.35, cz, 5.95, 0.45, 5.95, PALETTE.limestone);
  const faces = [
    { side: 0, nx: 0, nz: 1 },
    { side: 1, nx: 0, nz: -1 },
    { side: 2, nx: 1, nz: 0 },
    { side: 3, nx: -1, nz: 0 },
  ];
  for (const f of faces) {
    const out = 2.8;
    const bx = cx + f.nx * (out + 0.07), bz = cz + f.nz * (out + 0.07);
    const fx = cx + f.nx * (out + 0.18), fz = cz + f.nz * (out + 0.18);
    if (f.side < 2) {
      B.solid.add(bx, yClock, bz, 3.55, 3.55, 0.16, PALETTE.navy);
      B.glow.add(fx, yClock, fz, 3.0, 3.0, 0.12, 0xfff2d0, 0, 1.15);
    } else {
      B.solid.add(bx, yClock, bz, 0.16, 3.55, 3.55, PALETTE.navy);
      B.glow.add(fx, yClock, fz, 0.12, 3.0, 3.0, 0xfff2d0, 0, 1.15);
    }
    // gold hour studs
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      B.glow.add(fx + f.nx * 0.1 + (f.side < 2 ? a * 1.28 : 0), yClock + b * 1.28, fz + f.nz * 0.1 + (f.side < 2 ? 0 : a * 1.28), 0.28, 0.28, 0.28, gold, 0, 1.35);
    }
    ctx.clocks.push({
      x: cx + f.nx * (out + 0.3), y: yClock, z: cz + f.nz * (out + 0.3),
      nx: f.nx, nz: f.nz, size: 2.5, hourLen: 0.72, minLen: 1.08, secLen: 1.22,
    });
  }
  // belfry
  B.solid.base(cx, 31.58, cz, 4.2, 3.6, 4.2, PALETTE.cream);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    B.solid.base(cx + sx * 1.85, 31.58, cz + sz * 1.85, 0.5, 3.6, 0.5, PALETTE.limestone);
  }
  for (const f of faces) {
    addFacadeBox(ctx, 'glow', cx, cz, 4.2, 4.2, f.side, 0, 33.6, 0.05, 1.5, 2.2, 0.14, PALETTE.windowWarm, 0, 1.45);
  }
  B.solid.base(cx, 35.2, cz, 5.7, 0.5, 5.7, PALETTE.limestone);
  // copper spire
  let y = 35.7;
  for (const [w, h] of [[4.7, 1.08], [3.55, 1.08], [2.4, 1.08], [1.3, 1.02]]) {
    B.solid.base(cx, y, cz, w, h, w, mixHex(PALETTE.copperVerdigris, PALETTE.teal, 0.3));
    y += h;
  }
  B.solid.base(cx, y, cz, 0.3, 2.2, 0.3, gold);
  B.glow.add(cx, y + 2.4, cz, 0.56, 0.56, 0.56, gold, 0, 1.8);
  const topAll = y + 2.68; // <= 43
  // flags on the clock stage corners
  ctx.flags.push({ x: cx - 2.9, y: 25.6, z: cz + 2.4, yaw: 0.6, w: 1.9, h: 1.2, colorA: PALETTE.coral, colorB: PALETTE.cream, phase: 0.3 });
  B.solid.base(cx - 2.9, 22.6, cz + 2.4, 0.16, 3.0, 0.16, PALETTE.charcoal);
  ctx.flags.push({ x: cx + 2.9, y: 25.6, z: cz + 2.4, yaw: 2.5, w: 1.9, h: 1.2, colorA: PALETTE.teal, colorB: PALETTE.gold, phase: 1.4 });
  B.solid.base(cx + 2.9, 22.6, cz + 2.4, 0.16, 3.0, 0.16, PALETTE.charcoal);

  addBuilding(ctx, islandById(ctx, 'main'), {
    x0: cx - 7.4, x1: cx + 7.4, z0: cz - 4.9, z1: cz + 4.9, top: topAll, landmark: true,
    kind: 'landmark', tag: 'landmark:civic', collider: false,
  });
  addCollider(ctx, cx - 7.3, cx + 7.3, 0.5, 14.2, cz - 4.8, cz + 4.8, 'landmark:civic');
  addCollider(ctx, cx - 3.0, cx + 3.0, 14.2, topAll, cz - 3.0, cz + 3.0, 'landmark:civic');
  addKeepoutRect(ctx, cx - 7.8, cz - 5.4, cx + 7.8, cz + 0.9);
}

function tealRoof() {
  return mixHex(PALETTE.copperVerdigris, PALETTE.teal, 0.45);
}

// ---------------------------------------------------------------------------
// 3. Domed cathedral
// ---------------------------------------------------------------------------
function buildCathedral(ctx) {
  const B = ctx.batches;
  const cx = 25.9, cz = 3.5;
  const cream = mixHex(PALETTE.cream, PALETTE.limestone, 0.15);
  const stone = mixHex(PALETTE.stone, PALETTE.limestone, 0.45);
  const teal = mixHex(PALETTE.copperVerdigris, PALETTE.teal, 0.35);
  const gold = PALETTE.gold;

  // plinth and nave body
  B.solid.base(cx, 0.5, cz, 14.2, 0.8, 11.4, stone);
  B.solid.base(cx, 1.3, cz, 12.6, 12.2, 10.0, cream);
  B.solid.base(cx, 1.3, cz, 12.75, 0.55, 10.15, mixHex(PALETTE.limestone, PALETTE.sandstone, 0.35));
  // buttress pilasters along north/south walls
  for (const s of [-1, 1]) {
    for (const ax of [-5.2, -2.6, 0, 2.6, 5.2]) {
      B.solid.base(cx + ax, 1.3, cz + s * 5.05, 0.65, 10.5, 0.65, mixHex(PALETTE.limestone, PALETTE.sandstone, 0.55));
    }
    B.solid.base(cx, 12.1, cz + s * 5.15, 13.2, 0.5, 0.55, PALETTE.limestone);
  }
  // cornice
  B.solid.base(cx, 13.5, cz, 13.2, 0.55, 10.6, PALETTE.limestone);
  // side aisle roofs
  for (const s of [-1, 1]) {
    B.solid.base(cx, 13.9, cz + s * 4.4, 12.8, 0.55, 1.7, teal);
  }
  // stained glass windows on north / south walls
  for (const side of [0, 1]) {
    for (let c = 0; c < 3; c++) {
      const along = -3.3 + c * 3.3;
      const col = c === 1 ? PALETTE.windowLit : c === 0 ? PALETTE.windowCool : PALETTE.coral;
      addFacadeBox(ctx, 'glow', cx, cz, 12.6, 10.0, side, along, 7.4, 0.05, 1.25, 3.4, 0.14, col, 0, 1.35);
      addFacadeBox(ctx, 'solid', cx, cz, 12.6, 10.0, side, along, 5.55, 0.12, 1.6, 0.24, 0.24, PALETTE.limestone);
    }
  }
  // apse window on east face
  addFacadeBox(ctx, 'glow', cx, cz, 12.6, 10.0, 2, 0, 7.6, 0.05, 1.7, 2.8, 0.14, PALETTE.windowCool, 0, 1.35);
  // west rose window (on facade plane x = cx - 6.3)
  const roseX = cx - 6.34;
  B.solid.add(roseX, 9.2, cz, 0.14, 3.3, 3.3, PALETTE.navy);
  B.glow.add(roseX - 0.1, 9.2, cz, 0.14, 1.35, 1.35, PALETTE.gold, 0, 1.45);
  B.glow.add(roseX - 0.1, 9.2 + 0.95, cz, 0.14, 0.75, 0.5, PALETTE.coral, 0, 1.4);
  B.glow.add(roseX - 0.1, 9.2 - 0.95, cz, 0.14, 0.75, 0.5, PALETTE.coral, 0, 1.4);
  B.glow.add(roseX - 0.1, 9.2, cz + 0.95, 0.14, 0.5, 0.75, PALETTE.windowCool, 0, 1.4);
  B.glow.add(roseX - 0.1, 9.2, cz - 0.95, 0.14, 0.5, 0.75, PALETTE.windowCool, 0, 1.4);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    B.glow.add(roseX - 0.1, 9.2 + sx * 0.9, cz + sz * 0.9, 0.14, 0.42, 0.42, PALETTE.blossom, 0, 1.35);
  }
  // portal + steps on the west facade
  B.solid.base(cx - 6.3, 1.3, cz, 0.2, 3.4, 2.6, PALETTE.navy);
  B.glow.add(cx - 6.42, 5.0, cz, 0.12, 0.55, 3.0, gold, 0, 1.45);
  for (let s = 0; s < 3; s++) {
    B.solid.base(cx - 7.15 - s * 0.55, 0.5, cz, 0.8, 0.85 - s * 0.25, 4.4 - s * 0.3, s % 2 ? PALETTE.limestone : cream);
  }

  // twin west towers
  const towers = [
    { tx: cx - 4.9, tz: cz + 3.4, h: 22.4, spireTop: 28.8, accent: PALETTE.copperVerdigris },
    { tx: cx - 4.9, tz: cz - 3.4, h: 24.2, spireTop: 31.2, accent: PALETTE.teal },
  ];
  for (let ti = 0; ti < towers.length; ti++) {
    const t = towers[ti];
    B.solid.base(t.tx, 1.3, t.tz, 3.4, t.h - 1.3, 3.4, mixHex(cream, PALETTE.limestone, 0.2));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      B.solid.base(t.tx + sx * 1.5, 1.3, t.tz + sz * 1.5, 0.48, t.h - 1.3, 0.48, PALETTE.limestone);
    }
    B.solid.add(t.tx, 13.8, t.tz, 3.6, 0.38, 3.6, PALETTE.limestone);
    B.solid.add(t.tx, t.h - 4.6, t.tz, 3.62, 0.36, 3.62, gold);
    for (let side = 0; side < 4; side++) {
      for (let r = 0; r < 3; r++) {
        const y = 7.0 + r * 3.8;
        if (y > t.h - 2.0) continue;
        const u = hash2(side * 5 + ti * 3, r * 7 + 2, 520 + ti);
        addFacadeBox(ctx, 'glow', t.tx, t.tz, 3.4, 3.4, side, 0, y, 0.05, 0.68, 1.7, 0.14, u < 0.25 ? PALETTE.windowCool : PALETTE.windowWarm, 0, 1.3);
      }
      // belfry opening
      addFacadeBox(ctx, 'glow', t.tx, t.tz, 3.4, 3.4, side, 0, t.h - 2.4, 0.05, 1.2, 1.8, 0.14, PALETTE.windowWarm, 0, 1.4);
    }
    B.solid.base(t.tx, t.h, t.tz, 3.95, 0.45, 3.95, PALETTE.limestone);
    let y = t.h + 0.45;
    for (const [w, h] of [[2.9, 1.25], [2.1, 1.2], [1.35, 1.15], [0.65, 1.0]]) {
      B.solid.base(t.tx, y, t.tz, w, h, w, mixHex(t.accent, PALETTE.cream, 0.1));
      y += h;
    }
    B.solid.base(t.tx, y, t.tz, 0.22, 1.5, 0.22, gold);
    B.glow.add(t.tx, y + 1.68, t.tz, 0.48, 0.48, 0.48, gold, 0, 1.7);
  }

  // central drum + stepped copper dome
  const domeX = cx + 1.3, domeZ = cz;
  B.solid.base(domeX, 14.0, domeZ, 7.2, 3.4, 7.2, PALETTE.limestone);
  B.solid.base(domeX, 14.0, domeZ, 7.2, 3.4, 7.2, mixHex(PALETTE.cream, PALETTE.limestone, 0.3), Math.PI / 4);
  B.solid.base(domeX, 17.4, domeZ, 8.0, 0.55, 8.0, gold);
  for (const side of [0, 1, 2, 3]) {
    addFacadeBox(ctx, 'glow', domeX, domeZ, 7.2, 7.2, side, 0, 15.7, 0.06, 1.5, 1.9, 0.14, side % 2 ? PALETTE.windowCool : PALETTE.windowLit, 0, 1.35);
  }
  let dy = 17.95;
  const domeCols = [teal, mixHex(teal, PALETTE.cream, 0.14), teal, mixHex(teal, PALETTE.copperVerdigris, 0.5), mixHex(teal, PALETTE.cream, 0.2)];
  const domeSizes = [8.1, 6.9, 5.5, 3.9, 2.3];
  for (let i = 0; i < domeSizes.length; i++) {
    const w = domeSizes[i];
    B.solid.base(domeX, dy, domeZ, w, 1.35, w, domeCols[i]);
    if (i === 2) {
      // gold ribs ring
      B.solid.add(domeX, dy + 0.4, domeZ, w + 0.2, 0.28, w + 0.2, gold);
    }
    dy += 1.35;
  }
  // lantern
  B.solid.base(domeX, dy, domeZ, 1.25, 1.9, 1.25, PALETTE.cream);
  B.glow.add(domeX - 0.66, dy + 1.05, domeZ, 0.12, 1.0, 0.7, PALETTE.windowLit, 0, 1.5);
  B.solid.base(domeX, dy + 1.9, domeZ, 1.75, 0.45, 1.75, gold);
  B.solid.base(domeX, dy + 2.35, domeZ, 0.24, 1.4, 0.24, gold);
  B.glow.add(domeX, dy + 3.92, domeZ, 0.52, 0.5, 0.52, gold, 0, 1.75);
  const topAll = Math.max(dy + 4.18, 31.7);

  // banners on the west facade
  const fb = [
    { x: cx - 6.52, z: cz + 4.7, yaw: -Math.PI / 2, ca: PALETTE.coral, cb: PALETTE.gold },
    { x: cx - 6.52, z: cz - 4.7, yaw: -Math.PI / 2, ca: PALETTE.teal, cb: PALETTE.cream },
  ];
  for (const f of fb) {
    ctx.flags.push({ x: f.x, y: 16.4, z: f.z, yaw: f.yaw, w: 2.0, h: 1.3, colorA: f.ca, colorB: f.cb, phase: f.z });
  }

  addBuilding(ctx, islandById(ctx, 'main'), {
    x0: cx - 6.9, x1: cx + 6.9, z0: cz - 5.6, z1: cz + 5.6, top: topAll, landmark: true,
    kind: 'landmark', tag: 'landmark:cathedral', collider: false,
  });
  addCollider(ctx, cx - 6.6, cx + 6.6, 0.5, 28.5, cz - 5.4, cz + 5.4, 'landmark:cathedral');
  addCollider(ctx, domeX - 4.2, domeX + 4.2, 14.0, 27.0, cz - 4.2, cz + 4.2, 'landmark:cathedral');
  addKeepoutRect(ctx, cx - 7.6, cz - 5.7, cx + 6.9, cz + 5.7);
}

// ---------------------------------------------------------------------------
// 4. Market quarter
// ---------------------------------------------------------------------------
function buildStall(ctx, x, z, facing, seed, pair) {
  const B = ctx.batches;
  const rng = mulberry32(seed);
  const wood = mixHex(PALETTE.soil, PALETTE.sandstone, 0.35);
  const len = 2.5, dep = 1.8;
  // four posts
  for (const sz of [-1, 1]) for (const sx of [-1, 1]) {
    B.solid.base(x + sx * (dep * 0.5 - 0.12), 0.5, z + sz * (len * 0.5 - 0.12), 0.22, 2.9, 0.22, wood);
  }
  // counter toward the aisle
  B.solid.base(x + facing * 0.38, 0.5, z, 0.72, 0.96, len - 0.25, mixHex(wood, PALETTE.cream, 0.3));
  B.solid.base(x + facing * 0.38, 1.46, z, 0.86, 0.12, len - 0.1, wood);
  // produce crates
  const foods = [PALETTE.coral, PALETTE.gold, PALETTE.foliageLight, PALETTE.ochre, PALETTE.blush, PALETTE.teal];
  for (let i = 0; i < 4; i++) {
    const zz = z - len * 0.36 + (i / 3) * len * 0.72;
    const col = foods[Math.floor(hash2(i * 5 + Math.round(x), Math.round(z), seed) * foods.length) % foods.length];
    B.detail.add(x + facing * 0.38, 1.76, zz, 0.5, 0.34, 0.48, col);
    B.solid.add(x + facing * 0.38, 1.66, zz, 0.58, 0.16, 0.56, mixHex(PALETTE.soil, PALETTE.terracotta, 0.3));
  }
  // striped awning
  const aw = dep + 0.9;
  const nStripes = 4;
  const sw = len / nStripes;
  for (let i = 0; i < nStripes; i++) {
    const zz = z - len * 0.5 + sw * (i + 0.5);
    B.solid.add(x + facing * 0.32, 3.42, zz, aw, 0.14, sw + 0.03, pair[i % 2]);
  }
  // valance along the aisle-facing edge
  B.solid.add(x + facing * (0.32 + aw * 0.5), 3.22, z, 0.1, 0.3, len + 0.1, pair[1]);
  // back cloth wall
  B.solid.base(x - facing * (dep * 0.5 - 0.05), 0.5, z, 0.16, 2.75, len - 0.2, mixHex(pair[0], PALETTE.cream, 0.45));
  // hanging lanterns + little sign
  B.glow.add(x + facing * 0.35, 2.86, z - 0.55, 0.36, 0.44, 0.36, PALETTE.windowLit, 0, 1.55);
  B.glow.add(x + facing * 0.35, 2.86, z + 0.55, 0.36, 0.44, 0.36, PALETTE.gold, 0, 1.55);
  if (rng() < 0.7) {
    const nc = COLORS.neon[Math.floor(rng() * COLORS.neon.length)];
    B.neon.add(x + facing * 0.5, 3.0, z, 0.1, 0.3, 1.3, nc, 0, 1.5);
  }
  ctx.counts.stalls += 1;
}

function buildMarket(ctx) {
  const B = ctx.batches;
  const cx = -35.2, cz = 4.6;
  const wood = mixHex(PALETTE.soil, PALETTE.sandstone, 0.3);
  const cream = mixHex(PALETTE.cream, PALETTE.limestone, 0.2);
  const gold = PALETTE.gold;

  // open timber market hall
  B.solid.base(cx, 0.5, cz, 8.8, 0.7, 5.6, mixHex(PALETTE.stone, PALETTE.limestone, 0.45));
  B.solid.base(cx, 1.2, cz, 8.4, 0.32, 5.2, mixHex(PALETTE.sandstone, PALETTE.cream, 0.3));
  for (const sx of [-3.9, 0, 3.9]) for (const sz of [-2.35, 2.35]) {
    B.solid.base(cx + sx, 1.4, cz + sz, 0.42, 4.7, 0.42, wood);
    B.solid.base(cx + sx, 6.05, cz + sz, 0.62, 0.26, 0.62, PALETTE.terracotta);
  }
  // back wall (west) with glowing produce shelves
  B.solid.base(cx - 3.95, 1.4, cz, 0.38, 4.6, 5.0, mixHex(cream, PALETTE.terracotta, 0.25));
  B.glow.add(cx - 3.72, 3.9, cz - 1.1, 0.14, 1.5, 1.7, PALETTE.windowWarm, 0, 1.35);
  B.glow.add(cx - 3.72, 3.9, cz + 1.1, 0.14, 1.5, 1.7, PALETTE.windowLit, 0, 1.35);
  // counter on the east (aisle) side
  B.solid.base(cx + 3.6, 1.4, cz, 0.68, 1.1, 4.6, mixHex(PALETTE.terracotta, PALETTE.cream, 0.3));
  B.solid.base(cx + 3.6, 2.5, cz, 0.86, 0.14, 4.8, wood);
  for (let i = 0; i < 5; i++) {
    const col = [PALETTE.coral, PALETTE.gold, PALETTE.foliageLight, PALETTE.blush, PALETTE.ochre][i];
    B.detail.add(cx + 3.6, 2.82, cz - 1.8 + i * 0.9, 0.52, 0.36, 0.58, col);
  }
  // hanging interior lanterns
  for (const zz of [-1.4, 0, 1.4]) {
    B.glow.add(cx + 0.7, 5.0, cz + zz, 0.5, 0.62, 0.5, PALETTE.windowLit, 0, 1.6);
    B.solid.add(cx + 0.7, 5.36, cz + zz, 0.6, 0.1, 0.6, PALETTE.charcoal);
  }
  // stepped terracotta roof (ridge along x)
  let ry = 6.36;
  const roofLayers = [[9.3, 0.55, 6.0], [9.1, 0.55, 4.5], [8.9, 0.55, 3.0], [8.7, 0.42, 1.3]];
  for (let i = 0; i < roofLayers.length; i++) {
    const [rl, rh, rw] = roofLayers[i];
    const c = mixHex(PALETTE.terracotta, i % 2 ? PALETTE.roofRed : PALETTE.cream, i % 2 ? 0.2 : 0.1);
    B.solid.base(cx, ry, cz, rl, rh, rw, c);
    ry += rh;
  }
  // fascia sign + neon
  B.solid.base(cx + 4.72, 5.55, cz, 0.2, 1.15, 4.8, mixHex(PALETTE.coral, PALETTE.terracotta, 0.35));
  const signCols = [PALETTE.neonCyan, PALETTE.neonPink, PALETTE.gold, PALETTE.neonLime];
  for (let i = 0; i < 4; i++) {
    B.neon.add(cx + 4.84, 6.12, cz - 1.65 + i * 1.1, 0.1, 0.36, 0.72, signCols[i], 0, 1.55);
  }
  // roof flags
  ctx.flags.push({ x: cx - 4.4, y: 8.3, z: cz + 2.5, yaw: 0.9, w: 1.8, h: 1.15, colorA: PALETTE.coral, colorB: PALETTE.cream, phase: 0.9 });
  B.solid.base(cx - 4.4, 6.4, cz + 2.5, 0.16, 2.3, 0.16, PALETTE.charcoal);
  ctx.flags.push({ x: cx - 4.4, y: 8.3, z: cz - 2.5, yaw: 2.2, w: 1.8, h: 1.15, colorA: PALETTE.gold, colorB: PALETTE.terracotta, phase: 2.1 });
  B.solid.base(cx - 4.4, 6.4, cz - 2.5, 0.16, 2.3, 0.16, PALETTE.charcoal);

  addBuilding(ctx, islandById(ctx, 'main'), {
    x0: cx - 4.6, x1: cx + 4.9, z0: cz - 3.0, z1: cz + 3.0, top: ry + 2.1, landmark: true,
    kind: 'landmark', tag: 'landmark:market', collider: false,
  });
  addCollider(ctx, cx - 4.5, cx + 4.5, 0.5, ry, cz - 2.9, cz + 2.9, 'landmark:market');
  addKeepoutRect(ctx, cx - 5.0, cz - 3.4, cx + 5.2, cz + 3.4);
  void gold;

  // stalls: two rows framing a 4-wide lantern-lit aisle
  const pairs = COLORS.awnings;
  const rows = [
    { x: -29.3, facing: 1, zs: [4.5, 7.4, 10.3] },
    { x: -23.3, facing: -1, zs: [4.9, 7.8, 10.7] },
  ];
  let si = 0;
  for (const row of rows) {
    for (const zz of row.zs) {
      buildStall(ctx, row.x, zz, row.facing, 3300 + si * 97, pairs[si % pairs.length]);
      addKeepoutCircle(ctx, row.x, zz, 2.1);
      si++;
    }
  }
  // lantern strings across the aisle
  for (const zz of [5.9, 8.8, 11.7]) {
    B.solid.base(-30.7, 0.5, zz, 0.18, 5.4, 0.18, PALETTE.charcoal);
    B.solid.base(-21.8, 0.5, zz, 0.18, 5.4, 0.18, PALETTE.charcoal);
    B.glow.add(-30.7, 6.05, zz, 0.32, 0.32, 0.32, PALETTE.gold, 0, 1.55);
    B.glow.add(-21.8, 6.05, zz, 0.32, 0.32, 0.32, PALETTE.gold, 0, 1.55);
    lanternString(ctx, -30.6, zz, 5.7, -21.9, zz, 5.7, 6, 0.8, 77 + Math.round(zz * 10));
  }
  // small gilded statue at the head of the aisle
  const sx = -26.3, sz = 12.4;
  B.solid.base(sx, 0.5, sz, 1.8, 1.1, 1.8, PALETTE.limestone);
  B.solid.base(sx, 1.6, sz, 1.3, 1.5, 1.3, PALETTE.cream);
  B.solid.base(sx, 3.1, sz, 0.9, 2.0, 0.8, PALETTE.gold);
  B.solid.base(sx, 5.1, sz, 0.62, 0.58, 0.62, PALETTE.gold);
  B.solid.base(sx, 5.68, sz, 0.95, 0.3, 0.95, PALETTE.coral);
  B.glow.add(sx + 0.6, 4.3, sz, 0.42, 0.42, 0.42, PALETTE.neonPink, 0, 1.6);
  B.solid.base(sx + 0.6, 3.1, sz, 0.14, 1.1, 0.14, PALETTE.charcoal);
  addKeepoutCircle(ctx, sx, sz, 1.5);
}

// ---------------------------------------------------------------------------
// 5. Observatory (south cap)
// ---------------------------------------------------------------------------
function buildObservatory(ctx) {
  const B = ctx.batches;
  const cx = 25.0, cz = 56.0;
  const cream = mixHex(PALETTE.cream, PALETTE.limestone, 0.2);
  const teal = mixHex(PALETTE.copperVerdigris, PALETTE.teal, 0.35);
  const gold = PALETTE.gold;

  B.solid.base(cx, 0.5, cz, 10.4, 0.8, 9.4, mixHex(PALETTE.stone, PALETTE.limestone, 0.45));
  B.solid.base(cx, 1.3, cz, 9.2, 6.4, 8.2, cream);
  B.solid.base(cx, 1.3, cz, 9.35, 0.5, 8.35, PALETTE.limestone);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    B.solid.base(cx + sx * 4.45, 1.3, cz + sz * 3.95, 0.55, 6.4, 0.55, PALETTE.limestone);
  }
  B.solid.base(cx, 7.7, cz, 9.8, 0.5, 8.8, PALETTE.limestone);
  // windows + door (door faces west toward the path)
  for (const side of [0, 1, 2]) {
    for (const along of [-2.2, 2.2]) {
      const u = hash2(side * 7 + Math.round(along), 3, 610);
      addFacadeBox(ctx, 'glow', cx, cz, 9.2, 8.2, side, along, 4.7, 0.05, 1.05, 1.8, 0.14, u < 0.3 ? PALETTE.windowCool : PALETTE.windowLit, 0, 1.3);
    }
  }
  addFacadeBox(ctx, 'detail', cx, cz, 9.2, 8.2, 3, 0, 2.25, 0.06, 1.2, 2.3, 0.18, PALETTE.navy);
  addFacadeBox(ctx, 'glow', cx, cz, 9.2, 8.2, 3, 0, 3.65, 0.12, 0.4, 0.4, 0.4, PALETTE.windowLit, 0, 1.45);
  // drum
  B.solid.base(cx, 8.2, cz, 6.4, 2.0, 6.2, PALETTE.limestone);
  B.solid.base(cx, 8.2, cz, 6.4, 2.0, 6.2, cream, Math.PI / 4);
  B.solid.base(cx, 10.2, cz, 7.1, 0.4, 6.9, gold);
  // stepped dome
  let dy = 10.6;
  const sizes = [[7.0, 1.25, teal], [5.8, 1.25, mixHex(teal, PALETTE.cream, 0.15)], [4.4, 1.25, teal], [2.9, 1.15, mixHex(teal, PALETTE.copperVerdigris, 0.5)], [1.5, 0.95, mixHex(teal, PALETTE.cream, 0.2)]];
  for (const [w, h, c] of sizes) {
    B.solid.base(cx, dy, cz, w, h, w, c);
    dy += h;
  }
  // dome slit glow + lantern
  B.glow.add(cx, dy + 0.05, cz, 1.05, 0.3, 1.05, PALETTE.windowLit, 0, 1.35);
  B.solid.base(cx, dy + 0.2, cz, 1.1, 1.0, 1.1, PALETTE.cream);
  B.solid.base(cx, dy + 1.2, cz, 1.65, 0.35, 1.65, gold);
  B.solid.base(cx, dy + 1.55, cz, 0.22, 1.2, 0.22, gold);
  B.glow.add(cx, dy + 2.95, cz, 0.46, 0.44, 0.46, gold, 0, 1.7);
  // telescope protruding from a dome slit (angled up toward the south-east)
  const yaw = 0.72;
  const ax = Math.sin(yaw), az = Math.cos(yaw);
  const tubeY = 13.6;
  const tubeLen = 5.4;
  const tx = cx + ax * (2.2 + tubeLen * 0.18), tz = cz + az * (2.2 + tubeLen * 0.18);
  B.solid.add(tx, tubeY, tz, 1.45, 1.45, tubeLen, PALETTE.navy, yaw);
  B.solid.add(cx + ax * 4.5, tubeY + 1.0, cz + az * 4.5, 1.8, 0.34, 0.7, gold, yaw);
  B.solid.add(tx + ax * (tubeLen * 0.5 + 0.1), tubeY, tz + az * (tubeLen * 0.5 + 0.1), 1.75, 1.75, 0.42, PALETTE.charcoal, yaw);
  B.glow.add(tx + ax * (tubeLen * 0.5 + 0.36), tubeY, tz + az * (tubeLen * 0.5 + 0.36), 1.2, 1.2, 0.14, PALETTE.windowCool, yaw, 1.6);
  const topAll = dy + 3.2;

  ctx.flags.push({ x: cx - 4.0, y: 10.8, z: cz + 3.4, yaw: 0.4, w: 1.7, h: 1.05, colorA: PALETTE.navy, colorB: PALETTE.gold, phase: 1.1 });
  B.solid.base(cx - 4.0, 8.5, cz + 3.4, 0.16, 2.4, 0.16, PALETTE.charcoal);

  addBuilding(ctx, islandById(ctx, 'main'), {
    x0: cx - 4.8, x1: cx + 4.8, z0: cz - 4.3, z1: cz + 4.3, top: topAll, landmark: true,
    kind: 'landmark', tag: 'landmark:observatory', collider: false,
  });
  addCollider(ctx, cx - 4.7, cx + 4.7, 0.5, topAll, cz - 4.2, cz + 4.2, 'landmark:observatory');
  addKeepoutCircle(ctx, cx, cz, 6.4);
}

// ---------------------------------------------------------------------------
// 6. Aerie lighthouse
// ---------------------------------------------------------------------------
function buildLighthouse(ctx) {
  const B = ctx.batches;
  const cx = 143, cz = 3;
  const red = mixHex(PALETTE.roofRed, PALETTE.coral, 0.35);
  const cream = mixHex(PALETTE.cream, PALETTE.limestone, 0.2);
  const stone = mixHex(PALETTE.stone, PALETTE.limestone, 0.45);

  B.solid.base(cx, 0.5, cz, 7.2, 1.2, 7.2, stone);
  // tapered striped tower
  const bands = [
    [6.2, 6.6, 1.7, red],
    [5.7, 6.6, 8.3, cream],
    [5.2, 6.6, 14.9, red],
    [4.7, 6.2, 21.5, cream],
  ];
  for (const [w, h, yb, c] of bands) {
    B.solid.base(cx, yb, cz, w, h, w, c);
  }
  B.solid.base(cx, 21.5, cz, 5.0, 0.4, 5.0, PALETTE.limestone);
  // door on the west side (toward the station)
  B.solid.base(cx - 2.55, 1.7, cz, 0.22, 2.3, 1.2, PALETTE.navy);
  B.glow.add(cx - 2.68, 4.2, cz, 0.22, 0.42, 0.42, PALETTE.windowLit, 0, 1.5);
  // slit windows
  for (let i = 0; i < 4; i++) {
    const y = 6.2 + i * 5.0;
    const side = i % 2 === 0 ? 0 : 2;
    const r = 3.0 - i * 0.22;
    if (side === 0) B.glow.add(cx, y, cz + r, 0.66, 1.15, 0.14, PALETTE.windowWarm, 0, 1.35);
    else B.glow.add(cx + r, y, cz, 0.14, 1.15, 0.66, PALETTE.windowWarm, 0, 1.35);
  }
  // gallery
  B.solid.base(cx, 27.7, cz, 5.9, 0.55, 5.9, PALETTE.charcoal);
  B.solid.base(cx, 27.7, cz, 6.05, 0.24, 6.05, PALETTE.gold);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    B.solid.base(cx + sx * 2.6, 28.25, cz + sz * 2.6, 0.24, 0.95, 0.24, PALETTE.charcoal);
  }
  for (const s of [-1, 1]) {
    B.solid.add(cx, 29.1, cz + s * 2.6, 5.5, 0.14, 0.14, PALETTE.charcoal);
    B.solid.add(cx + s * 2.6, 29.1, cz, 0.14, 0.14, 5.5, PALETTE.charcoal);
  }
  // lantern room
  B.glow.add(cx, 29.85, cz, 3.0, 3.1, 3.0, 0xfff0c8, 0, 1.75);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    B.solid.base(cx + sx * 1.48, 28.25, cz + sz * 1.48, 0.26, 3.25, 0.26, PALETTE.charcoal);
  }
  // cap
  let y = 31.5;
  for (const [w, h, c] of [[4.1, 0.55, PALETTE.copperVerdigris], [3.0, 0.55, mixHex(PALETTE.copperVerdigris, PALETTE.teal, 0.35)], [1.8, 0.55, tealRoof()]]) {
    B.solid.base(cx, y, cz, w, h, w, c);
    y += h;
  }
  B.solid.base(cx, y, cz, 0.26, 1.35, 0.26, PALETTE.gold);
  B.glow.add(cx, y + 1.5, cz, 0.56, 0.54, 0.56, PALETTE.gold, 0, 1.85);
  const topAll = y + 1.78; // 34.93 <= 35

  ctx.beacons.push({ x: cx, y: 29.85, z: cz, color: 0xfff0c0, len: 24, spread: 2.6, speed: 0.72, phase: 0.0 });
  // flag at the foot of the tower
  ctx.flags.push({ x: cx + 2.9, y: 10.4, z: cz + 2.2, yaw: 0.9, w: 2.0, h: 1.2, colorA: PALETTE.teal, colorB: PALETTE.cream, phase: 0.5 });
  B.solid.base(cx + 2.9, 7.2, cz + 2.2, 0.18, 3.2, 0.18, PALETTE.charcoal);

  addBuilding(ctx, islandById(ctx, 'aerie'), {
    x0: cx - 3.6, x1: cx + 3.6, z0: cz - 3.6, z1: cz + 3.6, top: topAll, landmark: true,
    kind: 'landmark', tag: 'landmark:lighthouse', collider: false,
  });
  addCollider(ctx, cx - 3.3, cx + 3.3, 0.5, 27.7, cz - 3.3, cz + 3.3, 'landmark:lighthouse');
  addCollider(ctx, cx - 2.2, cx + 2.2, 27.7, topAll, cz - 2.2, cz + 2.2, 'landmark:lighthouse');
  addKeepoutCircle(ctx, cx, cz, 5.6);
}

// ---------------------------------------------------------------------------
// 7. Blossom pagoda + torii + pond footbridge
// ---------------------------------------------------------------------------
function buildPagoda(ctx) {
  const B = ctx.batches;
  const cx = -141, cz = 0;
  const cream = mixHex(PALETTE.cream, PALETTE.blush, 0.18);
  const red = mixHex(PALETTE.roofRed, PALETTE.coral, 0.3);
  const teal = mixHex(PALETTE.copperVerdigris, PALETTE.teal, 0.35);
  const gold = PALETTE.gold;

  // stone terrace + steps (east side, toward the terminal)
  B.solid.base(cx, 0.5, cz, 11.2, 1.0, 11.2, mixHex(PALETTE.stone, PALETTE.limestone, 0.5));
  B.solid.base(cx, 1.5, cz, 10.4, 0.35, 10.4, PALETTE.limestone);
  B.solid.base(cx + 6.2, 0.5, cz, 1.4, 0.42, 4.6, PALETTE.limestone);
  B.solid.base(cx + 6.9, 0.5, cz, 0.8, 0.34, 4.0, mixHex(PALETTE.limestone, PALETTE.plaza, 0.4));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    B.solid.base(cx + sx * 5.2, 1.85, cz + sz * 5.2, 0.6, 0.7, 0.6, PALETTE.limestone);
    B.glow.add(cx + sx * 5.2, 2.8, cz + sz * 5.2, 0.42, 0.42, 0.42, PALETTE.windowLit, 0, 1.5);
  }

  // 5 tiers
  const tiers = [
    { w: 6.6, h: 4.2, roof: 9.8 },
    { w: 5.8, h: 3.8, roof: 8.7 },
    { w: 5.0, h: 3.6, roof: 7.6 },
    { w: 4.2, h: 3.4, roof: 6.5 },
    { w: 3.4, h: 3.2, roof: 5.3 },
  ];
  let y = 1.85;
  for (let ti = 0; ti < tiers.length; ti++) {
    const t = tiers[ti];
    B.solid.base(cx, y, cz, t.w, t.h, t.w, cream);
    // red pillars
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      B.solid.base(cx + sx * (t.w * 0.5 - 0.22), y, cz + sz * (t.w * 0.5 - 0.22), 0.44, t.h, 0.44, red);
    }
    for (const s of [-1, 1]) {
      B.solid.base(cx, y, cz + s * (t.w * 0.5 - 0.18), 0.38, t.h, 0.36, red);
      B.solid.base(cx + s * (t.w * 0.5 - 0.18), y, cz, 0.36, t.h, 0.38, red);
    }
    // glowing shoji windows + balcony
    const cols = ti === 0 ? 2 : 1;
    for (let side = 0; side < 4; side++) {
      for (let c = 0; c < cols; c++) {
        const along = cols === 1 ? 0 : (c === 0 ? -1.5 : 1.5);
        const u = hash2(side * 7 + c, ti * 5 + 1, 720);
        const col = u < 0.25 ? PALETTE.windowCool : u < 0.7 ? PALETTE.windowWarm : PALETTE.blossom;
        addFacadeBox(ctx, 'glow', cx, cz, t.w, t.w, side, along, y + t.h * 0.55, 0.05, 0.95, t.h * 0.48, 0.14, col, 0, 1.35);
      }
    }
    // flared roof (two layers + upturned gold corners)
    const ry = y + t.h;
    const rw = t.roof;
    B.solid.base(cx, ry, cz, rw, 0.5, rw, mixHex(red, PALETTE.terracotta, 0.35));
    B.solid.base(cx, ry + 0.5, cz, rw - 1.8, 0.48, rw - 1.8, teal);
    B.solid.base(cx, ry + 0.98, cz, rw - 4.0, 0.3, rw - 4.0, mixHex(teal, PALETTE.cream, 0.2));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      B.solid.base(cx + sx * (rw * 0.5 - 0.28), ry + 0.42, cz + sz * (rw * 0.5 - 0.28), 0.6, 0.42, 0.6, gold);
      if (ti < 3) {
        B.glow.add(cx + sx * (t.w * 0.5 + 0.5), ry - 0.35, cz + sz * (t.w * 0.5 + 0.5), 0.34, 0.44, 0.34, PALETTE.windowLit, 0, 1.55);
      }
    }
    y = ry + 1.28;
  }
  // golden finial spire
  B.solid.base(cx, y, cz, 1.5, 0.35, 1.5, gold);
  B.solid.base(cx, y + 0.35, cz, 0.85, 0.4, 0.85, gold);
  B.solid.base(cx, y + 0.75, cz, 0.24, 2.5, 0.24, gold);
  for (let r = 0; r < 3; r++) {
    B.solid.base(cx, y + 1.2 + r * 0.55, cz, 0.62 - r * 0.12, 0.22, 0.62 - r * 0.12, PALETTE.copperVerdigris);
  }
  B.glow.add(cx, y + 3.5, cz, 0.52, 0.52, 0.52, gold, 0, 1.75);
  const topAll = y + 3.76; // ~28-29

  // torii gate on the path
  const tx = -133.5, tz = 0;
  B.solid.base(tx, 0.5, tz - 2.0, 0.85, 5.2, 0.85, red);
  B.solid.base(tx, 0.5, tz + 2.0, 0.85, 5.2, 0.85, red);
  B.solid.base(tx, 0.5, tz - 2.0, 1.15, 0.5, 1.15, PALETTE.charcoal);
  B.solid.base(tx, 0.5, tz + 2.0, 1.15, 0.5, 1.15, PALETTE.charcoal);
  B.solid.base(tx, 5.7, tz, 0.95, 0.58, 5.5, red);
  B.solid.base(tx, 6.28, tz, 1.35, 0.26, 6.2, PALETTE.charcoal);
  B.solid.base(tx, 4.85, tz, 0.65, 0.45, 4.7, red);
  B.glow.add(tx, 4.3, tz - 1.3, 0.42, 0.52, 0.42, PALETTE.windowLit, 0, 1.55);
  B.glow.add(tx, 4.3, tz + 1.3, 0.42, 0.52, 0.42, PALETTE.windowLit, 0, 1.55);
  addKeepoutCircle(ctx, tx, tz, 2.8);

  // small arched footbridge over the pond (pond at -140, 11; spans x)
  const bz = 11;
  const span = 8.2;
  const n = 11;
  for (let i = 0; i < n; i++) {
    const tt = (i + 0.5) / n;
    const x = -140 - span * 0.5 + span * tt;
    const yy = 0.55 + 0.95 * Math.sin(Math.PI * tt);
    B.solid.add(x, yy, bz, span / n + 0.06, 0.22, 1.35, i % 2 ? PALETTE.terracotta : mixHex(PALETTE.terracotta, PALETTE.soil, 0.35));
    for (const s of [-1, 1]) {
      B.solid.add(x, yy + 0.68, bz + s * 0.68, span / n + 0.04, 0.16, 0.16, red);
    }
  }
  for (const s of [-1, 1]) {
    for (const e of [-1, 1]) {
      const x = -140 + e * (span * 0.5 + 0.15);
      B.solid.base(x, 0.5, bz + s * 0.7, 0.32, 1.75, 0.32, red);
      B.glow.add(x, 2.4, bz + s * 0.7, 0.34, 0.4, 0.34, PALETTE.windowLit, 0, 1.5);
    }
  }

  // flags / nobori banners at the terrace corners
  ctx.flags.push({ x: cx + 5.0, y: 8.5, z: cz - 5.0, yaw: 1.2, w: 1.5, h: 2.4, colorA: PALETTE.blossomDeep, colorB: PALETTE.cream, phase: 0.2 });
  B.solid.base(cx + 5.0, 2.0, cz - 5.0, 0.16, 6.5, 0.16, PALETTE.charcoal);
  ctx.flags.push({ x: cx + 5.0, y: 8.5, z: cz + 5.0, yaw: 1.9, w: 1.5, h: 2.4, colorA: PALETTE.coral, colorB: PALETTE.gold, phase: 1.7 });
  B.solid.base(cx + 5.0, 2.0, cz + 5.0, 0.16, 6.5, 0.16, PALETTE.charcoal);

  addBuilding(ctx, islandById(ctx, 'blossom'), {
    x0: cx - 5.8, x1: cx + 5.8, z0: cz - 5.8, z1: cz + 5.8, top: topAll, landmark: true,
    kind: 'landmark', tag: 'landmark:pagoda', collider: false,
  });
  addCollider(ctx, cx - 5.6, cx + 5.6, 0.5, topAll, cz - 5.6, cz + 5.6, 'landmark:pagoda');
  addKeepoutCircle(ctx, cx, cz, 7.4);
}

// ---------------------------------------------------------------------------
// 8. Lantern Islet shrine + beacon tower + torii
// ---------------------------------------------------------------------------
function buildLanternShrine(ctx) {
  const B = ctx.batches;
  const cx = 54, cz = 93;
  const cream = mixHex(PALETTE.cream, PALETTE.blush, 0.14);
  const red = mixHex(PALETTE.roofRed, PALETTE.coral, 0.3);
  const teal = mixHex(PALETTE.copperVerdigris, PALETTE.teal, 0.35);
  const gold = PALETTE.gold;
  const stone = mixHex(PALETTE.stone, PALETTE.limestone, 0.45);

  // shrine terrace
  B.solid.base(cx, 0.5, cz, 8.0, 0.9, 8.0, stone);
  B.solid.base(cx, 1.4, cz, 7.4, 0.32, 7.4, PALETTE.limestone);
  for (let s = 0; s < 3; s++) {
    B.solid.base(cx, 0.5, cz + 4.4 + s * 0.55, 3.4, 0.85 - s * 0.22, 0.8, s % 2 ? PALETTE.limestone : cream);
  }
  // pavilion: 4 red pillars, low walls, golden idol glow
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    B.solid.base(cx + sx * 2.55, 1.72, cz + sz * 2.55, 0.5, 3.7, 0.5, red);
  }
  B.solid.base(cx, 1.72, cz - 2.75, 5.4, 2.2, 0.36, cream);
  B.solid.base(cx - 2.75, 1.72, cz, 0.36, 2.2, 5.0, cream);
  B.solid.base(cx + 2.75, 1.72, cz, 0.36, 2.2, 5.0, cream);
  B.glow.add(cx, 3.1, cz - 1.2, 1.2, 2.2, 0.7, PALETTE.gold, 0, 1.5);
  B.glow.add(cx, 1.95, cz + 2.0, 1.6, 0.38, 0.38, PALETTE.windowLit, 0, 1.4);
  // layered teal roof
  let ry = 5.42;
  for (const [w, h, c] of [[8.8, 0.55, red], [7.6, 0.55, teal], [6.0, 0.55, mixHex(teal, PALETTE.cream, 0.12)], [4.2, 0.55, teal], [2.4, 0.6, mixHex(teal, PALETTE.copperVerdigris, 0.5)]]) {
    B.solid.base(cx, ry, cz, w, h, w, c);
    ry += h;
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    B.solid.base(cx + sx * 4.15, ry - 2.7, cz + sz * 4.15, 0.5, 0.36, 0.5, gold);
    B.glow.add(cx + sx * 2.95, ry - 0.7, cz + sz * 2.95, 0.36, 0.46, 0.36, PALETTE.windowLit, 0, 1.55);
  }
  B.solid.base(cx, ry, cz, 0.95, 0.35, 0.95, gold);
  B.solid.base(cx, ry + 0.35, cz, 0.22, 1.7, 0.22, gold);
  B.glow.add(cx, ry + 2.2, cz, 0.46, 0.46, 0.46, gold, 0, 1.75);

  // tall lantern beacon tower east of the pavilion
  const tx = 59.8, tz = 90.8;
  B.solid.base(tx, 0.5, tz, 3.2, 1.2, 3.2, stone);
  B.solid.base(tx, 1.7, tz, 2.5, 10.6, 2.5, cream);
  for (let b = 0; b < 4; b++) {
    B.solid.base(tx, 2.4 + b * 2.6, tz, 2.68, 0.36, 2.68, b % 2 ? red : gold);
  }
  for (let side = 0; side < 4; side++) {
    addFacadeBox(ctx, 'glow', tx, tz, 2.5, 2.5, side, 0, 6.4, 0.05, 0.62, 1.3, 0.14, PALETTE.windowWarm, 0, 1.35);
    addFacadeBox(ctx, 'glow', tx, tz, 2.5, 2.5, side, 0, 10.2, 0.05, 0.62, 1.3, 0.14, PALETTE.windowLit, 0, 1.35);
  }
  // lantern chamber
  B.solid.base(tx, 12.3, tz, 3.1, 0.4, 3.1, gold);
  B.glow.add(tx, 14.2, tz, 2.15, 2.7, 2.15, PALETTE.windowLit, 0, 1.7);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    B.solid.base(tx + sx * 1.12, 12.7, tz + sz * 1.12, 0.24, 3.0, 0.24, PALETTE.charcoal);
  }
  let by = 15.7;
  for (const [w, h, c] of [[3.9, 0.5, red], [2.9, 0.5, teal], [1.7, 0.5, mixHex(teal, PALETTE.cream, 0.2)]]) {
    B.solid.base(tx, by, tz, w, h, w, c);
    by += h;
  }
  B.solid.base(tx, by, tz, 0.22, 1.5, 0.22, gold);
  B.glow.add(tx, by + 1.65, tz, 0.5, 0.48, 0.5, gold, 0, 1.8);
  const towerTop = by + 1.9;

  // south torii gate on the approach path
  const gz = 101.0;
  B.solid.base(cx - 2.0, 0.5, gz, 0.8, 5.0, 0.8, red);
  B.solid.base(cx + 2.0, 0.5, gz, 0.8, 5.0, 0.8, red);
  B.solid.base(cx - 2.0, 0.5, gz, 1.1, 0.48, 1.1, PALETTE.charcoal);
  B.solid.base(cx + 2.0, 0.5, gz, 1.1, 0.48, 1.1, PALETTE.charcoal);
  B.solid.base(cx, 5.5, gz, 5.5, 0.55, 0.9, red);
  B.solid.base(cx, 6.05, gz, 6.1, 0.25, 1.25, PALETTE.charcoal);
  B.solid.base(cx, 4.7, gz, 4.6, 0.42, 0.65, red);
  B.glow.add(cx - 1.35, 4.2, gz, 0.4, 0.5, 0.4, PALETTE.windowLit, 0, 1.55);
  B.glow.add(cx + 1.35, 4.2, gz, 0.4, 0.5, 0.4, PALETTE.windowLit, 0, 1.55);
  addKeepoutCircle(ctx, cx, gz, 3.2);

  // strings of lanterns from pavilion to tower and around the plaza
  lanternString(ctx, 56.4, 90.6, 7.2, 59.8, 90.8, 12.4, 5, 1.0, 201);
  lanternString(ctx, 51.6, 90.6, 7.2, 59.8, 90.8, 12.4, 5, 1.1, 202);
  lanternString(ctx, 49.6, 92.0, 6.2, 49.6, 97.5, 5.8, 4, 0.9, 203);
  lanternString(ctx, 58.4, 96.4, 5.6, 62.0, 99.6, 5.2, 4, 0.9, 204);
  // standing stone lanterns around the islet
  const lanternPos = [
    [49.6, 96.8], [49.4, 89.2], [53.4, 86.8], [57.2, 86.2], [63.2, 88.6],
    [63.6, 100.4], [58.8, 100.8], [50.2, 101.0], [45.6, 86.8], [46.2, 97.4],
  ];
  for (let i = 0; i < lanternPos.length; i++) {
    const [lx, lz] = lanternPos[i];
    B.solid.base(lx, 0.5, lz, 0.72, 0.9, 0.72, stone);
    B.solid.base(lx, 1.4, lz, 0.5, 0.25, 0.5, PALETTE.limestone);
    B.glow.add(lx, 2.0, lz, 0.5, 0.6, 0.5, i % 3 === 0 ? PALETTE.gold : PALETTE.windowLit, 0, 1.6);
    B.solid.base(lx, 2.32, lz, 0.78, 0.2, 0.78, PALETTE.charcoal);
    addKeepoutCircle(ctx, lx, lz, 0.8);
  }

  // flags on the pavilion corners
  ctx.flags.push({ x: cx - 3.0, y: 9.8, z: cz - 3.0, yaw: 0.7, w: 1.6, h: 2.2, colorA: PALETTE.coral, colorB: PALETTE.gold, phase: 0.4 });
  B.solid.base(cx - 3.0, 5.0, cz - 3.0, 0.16, 5.0, 0.16, PALETTE.charcoal);
  ctx.flags.push({ x: cx + 3.0, y: 9.8, z: cz - 3.0, yaw: 2.4, w: 1.6, h: 2.2, colorA: PALETTE.teal, colorB: PALETTE.cream, phase: 1.9 });
  B.solid.base(cx + 3.0, 5.0, cz - 3.0, 0.16, 5.0, 0.16, PALETTE.charcoal);

  addBuilding(ctx, islandById(ctx, 'lantern'), {
    x0: cx - 4.2, x1: cx + 4.2, z0: cz - 4.4, z1: cz + 4.8, top: ry + 2.5, landmark: true,
    kind: 'landmark', tag: 'landmark:lantern', collider: false,
  });
  addBuilding(ctx, islandById(ctx, 'lantern'), {
    x0: tx - 1.7, x1: tx + 1.7, z0: tz - 1.7, z1: tz + 1.7, top: towerTop, landmark: true,
    kind: 'landmark', tag: 'landmark:lantern-tower', collider: false, landmarkCount: false,
  });
  addCollider(ctx, cx - 4.0, cx + 4.0, 0.5, 8.0, cz - 4.0, cz + 4.0, 'landmark:lantern');
  addCollider(ctx, tx - 1.7, tx + 1.7, 0.5, towerTop, tz - 1.7, tz + 1.7, 'landmark:lantern');
  addKeepoutRect(ctx, cx - 4.6, cz - 4.6, cx + 4.6, cz + 5.6);
  addKeepoutRect(ctx, tx - 2.0, tz - 2.0, tx + 2.0, tz + 2.0);
}

// ---------------------------------------------------------------------------
// 9. Wind turbines + windmill (static towers; animated blades live in city.js)
// ---------------------------------------------------------------------------
function buildTurbineTower(ctx, t) {
  const B = ctx.batches;
  const { x, z, hubY } = t;
  const white = mixHex(PALETTE.cream, PALETTE.limestone, 0.15);
  const stone = mixHex(PALETTE.stone, PALETTE.limestone, 0.5);
  B.solid.base(x, 0.5, z, 2.8, 1.0, 2.8, stone);
  const top = hubY - 0.7;
  const h = top - 1.5;
  B.solid.base(x, 1.5, z, 2.0, h * 0.4, 2.0, white);
  B.solid.base(x, 1.5 + h * 0.4, z, 1.55, h * 0.35, 1.55, mixHex(white, PALETTE.coral, 0.12));
  B.solid.base(x, 1.5 + h * 0.75, z, 1.15, h * 0.25, 1.15, white);
  B.solid.add(x, 1.5 + h * 0.72, z, 1.75, 0.3, 1.75, PALETTE.coral);
  // nacelle
  const ax = Math.sin(t.yaw), az = Math.cos(t.yaw);
  B.solid.add(x - ax * 0.55, hubY - 0.15, z - az * 0.55, 1.9, 1.55, 1.9, white, t.yaw);
  B.solid.add(x, hubY, z, 0.95, 0.95, 0.95, PALETTE.charcoal, t.yaw);
  addKeepoutCircle(ctx, x, z, 2.6);
  addCollider(ctx, x - 1.5, x + 1.5, 0.5, hubY + 0.4, z - 1.5, z + 1.5, 'turbine');
}

function buildWindmill(ctx) {
  const B = ctx.batches;
  const x = -36, z = 56;
  const cream = mixHex(PALETTE.cream, PALETTE.limestone, 0.2);
  const stone = mixHex(PALETTE.stone, PALETTE.limestone, 0.45);
  B.solid.base(x, 0.5, z, 5.0, 1.0, 5.0, stone);
  B.solid.base(x, 1.5, z, 4.4, 4.6, 4.4, cream);
  B.solid.base(x, 6.1, z, 3.9, 4.0, 3.9, mixHex(cream, PALETTE.sandstone, 0.2));
  B.solid.base(x, 10.1, z, 3.4, 2.6, 3.4, cream);
  B.solid.add(x, 10.4, z, 4.2, 0.3, 4.2, PALETTE.terracotta);
  B.solid.base(x, 12.7, z, 4.0, 0.55, 4.0, PALETTE.roofRed);
  B.solid.base(x, 13.25, z, 3.0, 0.65, 3.0, mixHex(PALETTE.roofRed, PALETTE.terracotta, 0.4));
  B.solid.base(x, 13.9, z, 1.7, 0.65, 1.7, PALETTE.copperVerdigris);
  // door + windows
  B.solid.base(x, 1.5, z + 2.2, 1.1, 2.0, 0.18, PALETTE.navy);
  B.glow.add(x, 3.6, z + 2.18, 0.36, 0.36, 0.36, PALETTE.windowLit, 0, 1.45);
  B.glow.add(x - 1.6, 5.0, z + 1.92, 0.7, 1.05, 0.14, PALETTE.windowWarm, 0, 1.3);
  B.glow.add(x + 1.6, 5.0, z + 1.92, 0.7, 1.05, 0.14, PALETTE.windowWarm, 0, 1.3);
  B.glow.add(x, 8.4, z + 1.86, 0.7, 1.0, 0.14, PALETTE.windowWarm, 0, 1.3);
  B.glow.add(x - 1.6, 11.2, z + 1.6, 0.6, 0.9, 0.14, PALETTE.windowLit, 0, 1.3);
  // rotor hub
  const hubY = 12.4, hubZ = z + 2.3;
  B.solid.add(x, hubY, hubZ, 0.85, 0.85, 0.85, PALETTE.soil);
  ctx.turbines.push({
    x, y: hubY, z: hubZ, yaw: 0, blades: 4, len: 5.6, width: 1.0, thick: 0.16,
    speed: 0.55, phase: 0.3, color: mixHex(PALETTE.cream, PALETTE.gold, 0.18),
    frameColor: PALETTE.soil,
  });
  addKeepoutCircle(ctx, x, z, 3.6);
  addCollider(ctx, x - 2.6, x + 2.6, 0.5, 14.8, z - 2.6, z + 2.55, 'windmill');
  addBuilding(ctx, islandById(ctx, 'main'), {
    x0: x - 2.5, x1: x + 2.5, z0: z - 2.5, z1: z + 2.5, top: 14.6, landmark: false,
    kind: 'windmill', tag: 'windmill', collider: false,
  });
  // flag on the cap
  ctx.flags.push({ x: x + 1.6, y: 16.2, z: z - 1.0, yaw: 0.8, w: 1.6, h: 1.0, colorA: PALETTE.gold, colorB: PALETTE.terracotta, phase: 1.2 });
  B.solid.base(x + 1.6, 14.55, z - 1.0, 0.16, 1.8, 0.16, PALETTE.charcoal);
}

function buildTurbines(ctx) {
  const defs = [
    { x: -58, z: 44, hubY: 23.2, yaw: 0, len: 6.0, speed: 0.95, phase: 0.0 },
    { x: 56, z: 44, hubY: 23.2, yaw: 0, len: 6.0, speed: 0.88, phase: 1.1 },
    { x: 34, z: -52, hubY: 23.0, yaw: 0, len: 5.8, speed: 1.02, phase: 2.4 },
    { x: 139, z: -17, hubY: 21.0, yaw: 0, len: 5.0, speed: 0.9, phase: 0.7 },
  ];
  for (const d of defs) {
    const dx = -d.x, dz = -d.z;
    d.yaw = Math.atan2(dx, dz);
    buildTurbineTower(ctx, d);
    ctx.turbines.push({
      x: d.x, y: d.hubY, z: d.z, yaw: d.yaw, blades: 3, len: d.len, width: 0.58, thick: 0.14,
      speed: d.speed, phase: d.phase, color: mixHex(PALETTE.cream, PALETTE.white || 0xffffff, 0.5),
    });
  }
}

// ---------------------------------------------------------------------------
// 10. Bridges
// ---------------------------------------------------------------------------
function buildArchBridge(ctx, x1, z1, x2, z2, width, arch, style) {
  const B = ctx.batches;
  const dx = x2 - x1, dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const yaw = Math.atan2(dx, dz);
  const ux = dx / len, uz = dz / len;
  const n = Math.max(4, Math.ceil(len / 0.95));
  const segLen = len / n;
  const deckCol = style === 'stone' ? mixHex(PALETTE.limestone, PALETTE.plaza, 0.35) : mixHex(PALETTE.terracotta, PALETTE.soil, 0.35);
  const postCol = style === 'stone' ? mixHex(PALETTE.limestone, PALETTE.cream, 0.3) : PALETTE.soil;
  const railCol = style === 'stone' ? PALETTE.gold : PALETTE.soil;
  for (let i = 0; i < n; i++) {
    const tt = (i + 0.5) / n;
    const x = x1 + dx * tt, z = z1 + dz * tt;
    const y = 0.5 + arch * Math.sin(Math.PI * tt);
    B.solid.add(x, y, z, width, 0.26, segLen + 0.06, deckCol, yaw);
    if (style === 'stone') {
      // stone arch skirt underneath
      B.solid.add(x, y - 0.36, z, width * 0.72, 0.48, segLen + 0.04, mixHex(PALETTE.stone, deckCol, 0.35), yaw);
    }
  }
  // railings + posts
  const postEvery = Math.max(1, Math.round(n / 4));
  for (const side of [-1, 1]) {
    const pxo = -uz * (width * 0.5 - 0.12) * side;
    const pzo = ux * (width * 0.5 - 0.12) * side;
    for (let i = 0; i <= n; i += postEvery) {
      const tt = clamp(i / n, 0, 1);
      const x = x1 + dx * tt + pxo, z = z1 + dz * tt + pzo;
      const yb = 0.5 + arch * Math.sin(Math.PI * tt) + 0.1;
      const ph = style === 'stone' ? 1.15 : 1.0;
      B.solid.base(x, yb, z, 0.24, ph, 0.24, postCol);
      if (style === 'stone' && (i === 0 || i === n)) {
        B.glow.add(x, yb + ph + 0.25, z, 0.42, 0.42, 0.42, PALETTE.windowLit, 0, 1.55);
        B.solid.base(x, yb + ph, z, 0.56, 0.14, 0.56, PALETTE.charcoal);
      }
    }
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n;
      const tm = (t0 + t1) * 0.5;
      const x = x1 + dx * tm + pxo, z = z1 + dz * tm + pzo;
      const y = 0.5 + arch * Math.sin(Math.PI * tm) + (style === 'stone' ? 1.02 : 0.96);
      B.solid.add(x, y, z, 0.16, 0.16, segLen + 0.08, railCol, yaw);
    }
  }
}

function buildBridges(ctx) {
  // main west tip <-> Blossom east tip
  buildArchBridge(ctx, -82.4, 0, -89.5, 0, 3.0, 0.85, 'stone');
  addKeepoutCircle(ctx, -82.0, 0, 2.6);
  addKeepoutCircle(ctx, -90.0, 0, 2.6);
  addCollider(ctx, -89.6, -82.2, 0.0, 2.6, -1.7, 1.7, 'bridge');
  // main east tip <-> Aerie west tip (z = 7.6 keeps the end lanterns outside
  // the Meridian rail corridor while still meeting the Aerie path)
  buildArchBridge(ctx, 85.9, 7.6, 90.6, 7.6, 2.8, 0.6, 'stone');
  addKeepoutCircle(ctx, 85.4, 7.6, 2.6);
  addKeepoutCircle(ctx, 91.0, 7.6, 2.6);
  addCollider(ctx, 85.7, 90.8, 0.0, 2.4, 6.0, 9.2, 'bridge');

  // main south-east shore <-> Lantern Islet: long sagging rope bridge
  const B = ctx.batches;
  const x1 = 36.0, z1 = 62.2, x2 = 47.2, z2 = 81.2;
  const dx = x2 - x1, dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const yaw = Math.atan2(dx, dz);
  const ux = dx / len, uz = dz / len;
  const n = 21;
  const segLen = len / n;
  const wood = mixHex(PALETTE.soil, PALETTE.terracotta, 0.35);
  for (let i = 0; i < n; i++) {
    const tt = (i + 0.5) / n;
    const x = x1 + dx * tt, z = z1 + dz * tt;
    const y = 0.42 - 1.05 * Math.sin(Math.PI * tt);
    B.solid.add(x, y, z, 1.75, 0.2, segLen + 0.04, i % 2 ? wood : mixHex(wood, PALETTE.sandstone, 0.35), yaw);
  }
  // rope rails + hangers
  for (const side of [-1, 1]) {
    const pxo = -uz * 0.92 * side, pzo = ux * 0.92 * side;
    for (let i = 0; i < n; i++) {
      const tt = (i + 0.5) / n;
      const x = x1 + dx * tt + pxo, z = z1 + dz * tt + pzo;
      const y = 0.42 - 1.05 * Math.sin(Math.PI * tt);
      B.solid.add(x, y + 1.05, z, 0.12, 0.12, segLen + 0.08, PALETTE.soil, yaw);
      if (i % 2 === 0) B.solid.base(x, y, z, 0.1, 1.02, 0.1, PALETTE.soil);
    }
  }
  // end posts + lanterns
  for (const [ex, ez] of [[x1, z1], [x2, z2]]) {
    for (const side of [-1, 1]) {
      const px = ex - uz * 1.15 * side, pz = ez + ux * 1.15 * side;
      B.solid.base(px, 0.25, pz, 0.34, 3.1, 0.34, wood);
      B.solid.base(px, 3.35, pz, 0.62, 0.22, 0.62, PALETTE.charcoal);
      B.glow.add(px, 3.7, pz, 0.46, 0.54, 0.46, PALETTE.windowLit, 0, 1.6);
      B.solid.base(px, 3.98, pz, 0.58, 0.14, 0.58, PALETTE.gold);
    }
    addKeepoutCircle(ctx, ex, ez, 2.8);
  }
  addCollider(ctx, Math.min(x1, x2) - 1.4, Math.max(x1, x2) + 1.4, -1.4, 4.2, Math.min(z1, z2) - 1.4, Math.max(z1, z2) + 1.4, 'bridge');
}

// ---------------------------------------------------------------------------
// 11. Fountains
// ---------------------------------------------------------------------------
function buildFountain(ctx, x, z, scale, seed) {
  const B = ctx.batches;
  const stone = mixHex(PALETTE.limestone, PALETTE.plaza, 0.4);
  const rim = mixHex(PALETTE.cream, PALETTE.limestone, 0.3);
  const s = scale;
  B.solid.base(x, 0.5, z, 5.2 * s, 0.45, 5.2 * s, stone);
  for (const d of [-1, 1]) {
    B.solid.base(x, 0.95, z + d * (2.35 * s), 5.0 * s, 0.72 * s, 0.55 * s, rim);
    B.solid.base(x + d * (2.35 * s), 0.95, z, 0.55 * s, 0.72 * s, 5.0 * s, rim);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    B.solid.base(x + sx * 2.35 * s, 0.95, z + sz * 2.35 * s, 0.72 * s, 0.82 * s, 0.72 * s, rim);
  }
  // water surface
  B.water.add(x, 1.42 * s + 0.05, z, 4.15 * s, 0.32, 4.15 * s, PALETTE.water);
  // centre pedestal + bowl
  B.solid.base(x, 1.3, z, 0.95 * s, 1.5 * s, 0.95 * s, stone);
  B.solid.base(x, 1.3 + 1.5 * s, z, 2.0 * s, 0.3 * s, 2.0 * s, rim);
  B.solid.base(x, 1.6 + 1.5 * s, z, 1.2 * s, 0.6 * s, 1.2 * s, stone);
  // glowing jet
  const jet = 0.5 * s;
  B.glow.add(x, 2.5 * s + 1.1, z, 0.5 * jet, 0.9 * jet, 0.5 * jet, PALETTE.windowCool, 0, 1.35);
  B.glow.add(x, 2.7 * s + 1.7, z, 0.42 * jet, 0.7 * jet, 0.42 * jet, 0xdff6ff, 0, 1.4);
  B.glow.add(x, 2.9 * s + 2.2, z, 0.34 * jet, 0.5 * jet, 0.34 * jet, 0xffffff, 0, 1.45);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI * 0.5 + 0.78;
    const dx = Math.cos(a) * 1.55 * s, dz = Math.sin(a) * 1.55 * s;
    B.glow.add(x + dx, 1.95 * s + 0.35, z + dz, 0.3 * jet, 0.42 * jet, 0.3 * jet, PALETTE.windowCool, 0, 1.3);
  }
  // 4 little stone bollards with glow lanterns
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const px = x + sx * 3.1 * s, pz = z + sz * 3.1 * s;
    B.solid.base(px, 0.5, pz, 0.5, 0.9, 0.5, stone);
    B.glow.add(px, 1.6, pz, 0.42, 0.44, 0.42, PALETTE.windowLit, 0, 1.45);
  }
  addKeepoutCircle(ctx, x, z, 3.5 * s);
  addCollider(ctx, x - 2.8 * s, x + 2.8 * s, 0.5, 3.6 * s, z - 2.8 * s, z + 2.8 * s, 'fountain');
}

// ---------------------------------------------------------------------------
// Public entry
// ---------------------------------------------------------------------------
export function buildLandmarks(ctx) {
  buildSpire(ctx);
  buildCivic(ctx);
  buildCathedral(ctx);
  buildMarket(ctx);
  buildObservatory(ctx);
  buildLighthouse(ctx);
  buildPagoda(ctx);
  buildLanternShrine(ctx);
  buildTurbines(ctx);
  buildWindmill(ctx);
  buildBridges(ctx);
  buildFountain(ctx, 72, 0, 1.0, 11);
  buildFountain(ctx, 124, -19, 0.62, 12);
  return ctx;
}
