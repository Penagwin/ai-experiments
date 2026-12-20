// The Aether Spire: the central landmark of Aurelia. Static geometry plus clock/hand anchors.
import * as THREE from 'three';
import { MeshBuilder, lin, mixHex } from './builder.js';
import { PAL } from './palette.js';
import { addPyramidRoof, facadeWindowsAll, facadeWindows, addTree, pushCtx, popCtx, shadeCol } from './architecture.js';
import { randRange } from './noise.js';

export const SPIRE = {
  clockY: 47.0,
  clockFace: 3.08,       // distance from spire axis to the clock dial
  clockRadius: 1.22,
  clockBlockHalf: 2.9,
  ring1Y: 39.5,
  ring1R: 6.9,
  ring2Y: 45.6,
  ring2R: 8.2,
  lanternY: 54.8,
  topY: 66.8,
};

function addClockDial(ctx, dirAxis, dir) {
  // dirAxis: 'z' or 'x'; dir: +1/-1
  const { matte, metal, emissive } = ctx;
  const y = SPIRE.clockY;
  const hb = SPIRE.clockBlockHalf;
  if (dirAxis === 'z') {
    const zc = dir * (hb + 0.04);
    // plaque
    matte.box(0, y, zc, 3.35, 3.35, 0.22, 0x23626e, { skipBottom: false });
    // gold frame
    for (const s of [-1, 1]) {
      metal.box(0, y + s * 1.62, zc + dir * 0.12, 3.55, 0.22, 0.16, PAL.gold, { skipBottom: false });
      metal.box(s * 1.62, y, zc + dir * 0.12, 0.22, 3.42, 0.16, PAL.gold, { skipBottom: false });
    }
    const ivory = [2.05, 1.92, 1.52];
    // voxel disc made of overlapping slabs at slightly different depths
    emissive.box(0, y, zc + dir * 0.15, 2.5, 1.25, 0.06, ivory);
    emissive.box(0, y, zc + dir * 0.17, 1.25, 2.5, 0.06, [2.0, 1.86, 1.46]);
    emissive.box(0, y, zc + dir * 0.19, 1.8, 1.8, 0.06, [2.1, 1.97, 1.56]);
    // chapter ticks at the four cardinal points
    const dark = [0.035, 0.04, 0.075];
    emissive.box(0, y + 1.02, zc + dir * 0.23, 0.14, 0.26, 0.04, dark);
    emissive.box(0, y - 1.02, zc + dir * 0.23, 0.14, 0.26, 0.04, dark);
    emissive.box(1.02, y, zc + dir * 0.23, 0.26, 0.14, 0.04, dark);
    emissive.box(-1.02, y, zc + dir * 0.23, 0.26, 0.14, 0.04, dark);
  } else {
    const xc = dir * (hb + 0.04);
    matte.box(xc, y, 0, 0.22, 3.35, 3.35, 0x23626e, { skipBottom: false });
    for (const s of [-1, 1]) {
      metal.box(xc + dir * 0.12, y + s * 1.62, 0, 0.16, 0.22, 3.55, PAL.gold, { skipBottom: false });
      metal.box(xc + dir * 0.12, y, s * 1.62, 0.16, 3.42, 0.22, PAL.gold, { skipBottom: false });
    }
    const ivory = [2.05, 1.92, 1.52];
    emissive.box(xc + dir * 0.15, y, 0, 0.06, 1.25, 2.5, ivory);
    emissive.box(xc + dir * 0.17, y, 0, 0.06, 2.5, 1.25, [2.0, 1.86, 1.46]);
    emissive.box(xc + dir * 0.19, y, 0, 0.06, 1.8, 1.8, [2.1, 1.97, 1.56]);
    const dark = [0.035, 0.04, 0.075];
    emissive.box(xc + dir * 0.23, y + 1.02, 0, 0.04, 0.26, 0.14, dark);
    emissive.box(xc + dir * 0.23, y - 1.02, 0, 0.04, 0.26, 0.14, dark);
    emissive.box(xc + dir * 0.23, y, 1.02, 0.04, 0.14, 0.26, dark);
    emissive.box(xc + dir * 0.23, y, -1.02, 0.04, 0.14, 0.26, dark);
  }
}

export function buildSpire(ctx, rand) {
  const { matte, metal, glass, emissive } = ctx;
  pushCtx(ctx, 0, 0, 0, 0);

  // ---- terraced plinth ----
  matte.box(0, 0.5, 0, 18, 1.0, 18, 0xdcc29a, { skipBottom: false });
  metal.box(0, 1.02, 0, 18.3, 0.08, 18.3, PAL.gold, { skipBottom: false });
  matte.box(0, 1.45, 0, 14.6, 0.86, 14.6, 0xe8d2ac, { skipBottom: false });
  metal.box(0, 1.9, 0, 14.9, 0.08, 14.9, PAL.gold, { skipBottom: false });
  matte.box(0, 2.3, 0, 11.4, 0.82, 11.4, 0xf2e0bf, { skipBottom: false });
  metal.box(0, 2.74, 0, 11.7, 0.08, 11.7, PAL.gold, { skipBottom: false });
  // tiled inlay patches on the plinth edges
  for (let i = 0; i < 4; i++) {
    const s = i % 2 === 0 ? 1 : -1;
    if (i < 2) matte.box(0, 1.02, s * 6.5, 5.2, 0.04, 1.3, 0x2b7576);
    else matte.box(s * 6.5, 1.02, 0, 1.3, 0.04, 5.2, 0x2b7576);
  }

  // stairs on four sides
  for (let k = 0; k < 4; k++) {
    pushCtx(ctx, 0, 0, 0, (k * Math.PI) / 2);
    matte.box(0, 0.28, 10.15, 5.4, 0.5, 0.72, 0xd2b98f, { skipBottom: false });
    matte.box(0, 0.52, 9.74, 4.9, 0.46, 0.64, 0xd9c198, { skipBottom: false });
    matte.box(0, 0.76, 9.36, 4.4, 0.46, 0.56, 0xe0c9a2, { skipBottom: false });
    metal.box(0, 0.56, 10.2, 0.95, 0.06, 0.72, PAL.gold, { skipBottom: false });
    metal.box(0, 0.79, 9.8, 0.95, 0.06, 0.64, PAL.gold, { skipBottom: false });
    metal.box(0, 1.01, 9.4, 0.95, 0.06, 0.56, PAL.gold, { skipBottom: false });
    // pair of little planted urns flanking the stairs
    for (const sx of [-1, 1]) {
      matte.box(sx * 3.5, 1.35, 9.5, 0.7, 0.7, 0.7, 0x2b7576, { skipBottom: false });
      matte.box(sx * 3.5, 1.92, 9.5, 0.95, 0.5, 0.95, 0x4f8f62, { skipBottom: false });
      matte.box(sx * 3.5, 2.32, 9.5, 0.55, 0.42, 0.55, 0x63a56d, { skipBottom: false });
    }
    popCtx(ctx);
  }

  // lantern pylons at the plinth corners
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const px = sx * 8.45, pz = sz * 8.45;
    matte.box(px, 1.95, pz, 0.72, 1.9, 0.72, 0xe6d0aa, { skipBottom: false });
    matte.box(px, 1.2, pz, 1.0, 0.5, 1.0, 0x2b7576, { skipBottom: false });
    metal.box(px, 2.95, pz, 0.86, 0.16, 0.86, PAL.gold, { skipBottom: false });
    emissive.box(px, 3.32, pz, 0.5, 0.58, 0.5, [2.7, 1.85, 0.82]);
    matte.box(px, 3.72, pz, 0.74, 0.22, 0.74, 0x2b7576, { skipBottom: false });
    matte.box(px, 3.95, pz, 0.45, 0.24, 0.45, 0x3b9a8d, { skipBottom: false });
  }

  // ---- four corner pavilions ----
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const px = sx * 5.95, pz = sz * 5.95;
    matte.box(px, 2.7 + 6.1, pz, 2.8, 12.2, 2.8, 0xf0dcb5, { skipBottom: false });
    facadeWindowsAll(ctx, rand, 2.8, 2.8, 3.6, 12.7, {
      cols: 1, rows: 4, marginX: 0.56, marginY: 0.38, winWFrac: 0.5, winHFrac: 0.6, litProb: 0.84,
      cx: px, cz: pz, maxWH: 1.3, maxWW: 0.82, cool: 0.03,
    });
    // vertical trim at the outside corner
    matte.box(px + sx * 1.38, 8.8, pz + sz * 1.38, 0.4, 12.2, 0.4, 0xe2c69b, { skipBottom: false });
    matte.box(px, 9.25, pz, 3.08, 0.28, 3.08, 0x2b7576, { skipBottom: false });
    metal.box(px, 9.46, pz, 3.16, 0.09, 3.16, PAL.gold, { skipBottom: false });
    matte.box(px, 14.88, pz, 3.45, 0.4, 3.45, 0x2b7576, { skipBottom: false });
    metal.box(px, 15.14, pz, 3.56, 0.1, 3.56, PAL.gold, { skipBottom: false });
    addPyramidRoof(ctx, rand, px, 15.2, pz, 3.1, 3.1, 0x2f8c83, PAL.gold, { steps: 4, stepH: 0.52, shrink: 0.27, finial: 1.7, beacon: false });
  }

  // ---- main base block ----
  matte.box(0, 8.65, 0, 10, 11.9, 10, 0xf0dcb5, { skipBottom: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    matte.box(sx * 4.64, 8.65, sz * 4.64, 0.88, 11.9, 0.88, 0xe2c69b, { skipBottom: false });
  }
  for (const face of ['pz', 'nz', 'px', 'nx']) {
    const isZ = face === 'pz' || face === 'nz';
    const o = { cols: 2, rows: 3, marginX: 1.5, marginY: 0.5, winWFrac: 0.56, winHFrac: 0.68, litProb: 0.9, maxWH: 2.05, maxWW: 1.15, cool: 0.03 };
    if (face === 'pz') {
      facadeWindows(ctx, rand, face, 10, 5, 9.98, 13.35, { ...o, rows: 1, cols: 2, marginX: 1.1, marginY: 0.3, maxWW: 1.75, maxWH: 2.1 });
    } else {
      facadeWindows(ctx, rand, face, 10, 5, 4.3, 13.3, { ...o, marginX: 2.3 });
    }
    // tall glowing centre slit above the entrance
    const dir = face === 'pz' || face === 'px' ? 1 : -1;
    if (face === 'pz') {
      // grand portal
      matte.box(0, 5.75, 5.05, 3.15, 5.9, 0.24, 0x1b3b4e, { skipBottom: false });
      emissive.facadeZ(1, 0, 5.45, 5.2, 2.15, 5.0, [2.4, 1.62, 0.72]);
      for (const s of [-1, 1]) metal.box(s * 1.34, 5.7, 5.22, 0.26, 5.6, 0.24, PAL.gold, { skipBottom: false });
      metal.box(0, 8.62, 5.22, 3.05, 0.28, 0.24, PAL.gold, { skipBottom: false });
      matte.box(0, 8.85, 5.14, 3.7, 0.4, 0.32, 0x2b7576, { skipBottom: false });
      matte.box(0, 9.28, 5.14, 2.8, 0.4, 0.3, 0x2b7576, { skipBottom: false });
      metal.box(0, 9.72, 5.14, 1.8, 0.36, 0.28, PAL.gold, { skipBottom: false });
      // door mullions
      metal.box(-0.42, 5.45, 5.27, 0.08, 4.9, 0.08, PAL.gold);
      metal.box(0.42, 5.45, 5.27, 0.08, 4.9, 0.08, PAL.gold);
      metal.box(0, 7.3, 5.27, 2.1, 0.08, 0.08, PAL.gold);
    } else {
      // narrow lit centre window strip
      if (isZ) {
        emissive.facadeZ(dir, 0, 10.7, dir * 5.06, 0.62, 4.3, [1.8, 2.3, 2.2]);
        matte.box(0, 10.7, dir * 5.03, 1.04, 4.75, 0.14, 0x2b7576, { skipBottom: false });
      } else {
        emissive.facadeX(dir, 0, 10.7, dir * 5.06, 0.62, 4.3, [1.8, 2.3, 2.2]);
        matte.box(dir * 5.03, 10.7, 0, 0.14, 4.75, 1.04, 0x2b7576, { skipBottom: false });
      }
    }
  }
  // belt courses on the base block
  matte.box(0, 7.05, 0, 10.26, 0.3, 10.26, 0x2b7576, { skipBottom: false });
  metal.box(0, 10.75, 0, 10.2, 0.2, 10.2, 0xe2c69b, { skipBottom: false });
  matte.box(0, 14.62, 0, 11.2, 0.5, 11.2, 0x2b7576, { skipBottom: false });
  metal.box(0, 14.93, 0, 11.46, 0.12, 11.46, PAL.gold, { skipBottom: false });

  // ---- tier 2 ----
  const t2y0 = 15.0, t2y1 = 30.2;
  matte.box(0, (t2y0 + t2y1) * 0.5, 0, 8, t2y1 - t2y0, 8, 0xf6e7c8, { skipBottom: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    matte.box(sx * 3.66, (t2y0 + t2y1) * 0.5, sz * 3.66, 0.76, t2y1 - t2y0, 0.76, 0xe3c79b, { skipBottom: false });
  }
  facadeWindowsAll(ctx, rand, 8, 8, t2y0 + 0.4, t2y1 - 0.45, {
    cols: 3, rows: 5, marginX: 0.92, marginY: 0.3, winWFrac: 0.56, winHFrac: 0.64, litProb: 0.86, maxWH: 1.62, maxWW: 0.88, cool: 0.04,
  });
  matte.box(0, 19.75, 0, 8.3, 0.3, 8.3, 0x2b7576, { skipBottom: false });
  metal.box(0, 19.97, 0, 8.38, 0.09, 8.38, PAL.gold, { skipBottom: false });
  matte.box(0, 25.0, 0, 8.28, 0.22, 8.28, 0xe3c79b, { skipBottom: false });
  matte.box(0, 29.75, 0, 8.42, 0.26, 8.42, 0x2b7576, { skipBottom: false });
  metal.box(0, 30.2, 0, 9.9, 0.5, 9.9, 0x2b7576, { skipBottom: false });
  metal.box(0, 30.5, 0, 10.18, 0.12, 10.18, PAL.gold, { skipBottom: false });

  // ---- tier 3 (aether channels + balcony) ----
  const t3y0 = 30.56, t3y1 = 43.2;
  matte.box(0, (t3y0 + t3y1) * 0.5, 0, 6.4, t3y1 - t3y0, 6.4, 0xf3e2c4, { skipBottom: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    matte.box(sx * 2.92, (t3y0 + t3y1) * 0.5, sz * 2.92, 0.62, t3y1 - t3y0, 0.62, 0xe0c49a, { skipBottom: false });
  }
  facadeWindowsAll(ctx, rand, 6.4, 6.4, 33.3, 42.8, {
    cols: 2, rows: 3, marginX: 1.42, marginY: 0.45, winWFrac: 0.46, winHFrac: 0.64, litProb: 0.9, maxWH: 1.75, maxWW: 0.82, cool: 0.05,
  });
  // central luminous channels on each face
  for (const face of ['pz', 'nz', 'px', 'nx']) {
    const isZ = face === 'pz' || face === 'nz';
    const dir = face === 'pz' || face === 'px' ? 1 : -1;
    if (isZ) {
      glass.box(0, 37.75, dir * 3.24, 0.78, 10.9, 0.1, 0x2d6f88, { skipBottom: false });
      emissive.facadeZ(dir, 0, 37.8, dir * 3.31, 0.28, 9.9, [1.35, 2.55, 2.75]);
    } else {
      glass.box(dir * 3.24, 37.75, 0, 0.1, 10.9, 0.78, 0x2d6f88, { skipBottom: false });
      emissive.facadeX(dir, 0, 37.8, dir * 3.31, 0.28, 9.9, [1.35, 2.55, 2.75]);
    }
  }
  // balcony slab
  matte.box(0, 32.85, 0, 7.15, 0.28, 7.15, 0x2b7576, { skipBottom: false });
  metal.box(0, 33.03, 0, 7.3, 0.09, 7.3, PAL.gold, { skipBottom: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    metal.box(sx * 3.38, 33.48, sz * 3.38, 0.16, 0.8, 0.16, PAL.gold, { skipBottom: false });
    metal.box(sx * 3.38, 33.88, sz * 1.6, 0.12, 0.12, 3.4, PAL.gold, { skipBottom: false });
    metal.box(sx * 1.6, 33.88, sz * 3.38, 3.4, 0.12, 0.12, PAL.gold, { skipBottom: false });
  }
  metal.box(0, 43.28, 0, 8.25, 0.46, 8.25, 0x2b7576, { skipBottom: false });
  metal.box(0, 43.57, 0, 8.52, 0.12, 8.52, PAL.gold, { skipBottom: false });

  // ---- clock tier ----
  const ck0 = 43.65, ck1 = 50.65;
  matte.box(0, (ck0 + ck1) * 0.5, 0, 5.8, ck1 - ck0, 5.8, 0xf6e7c8, { skipBottom: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    matte.box(sx * 2.64, (ck0 + ck1) * 0.5, sz * 2.64, 0.56, ck1 - ck0, 0.56, 0x2b7576, { skipBottom: false });
    metal.box(sx * 2.64, ck1 - 0.12, sz * 2.64, 0.62, 0.16, 0.62, PAL.gold, { skipBottom: false });
  }
  addClockDial(ctx, 'z', 1);
  addClockDial(ctx, 'z', -1);
  addClockDial(ctx, 'x', 1);
  addClockDial(ctx, 'x', -1);
  // top balcony
  matte.box(0, 50.86, 0, 7.3, 0.42, 7.3, 0x2b7576, { skipBottom: false });
  metal.box(0, 51.12, 0, 7.56, 0.11, 7.56, PAL.gold, { skipBottom: false });
  for (const s of [-1, 1]) {
    metal.box(0, 51.68, s * 3.45, 6.9, 0.14, 0.14, PAL.gold, { skipBottom: false });
    metal.box(s * 3.45, 51.68, 0, 0.14, 0.14, 6.9, PAL.gold, { skipBottom: false });
  }
  for (const sx of [-1, 0, 1]) for (const sz of [-1, 0, 1]) {
    if (sx === 0 && sz === 0) continue;
    const px = sx === 0 ? 0 : sx * 3.45, pz = sz === 0 ? 0 : sz * 3.45;
    metal.box(px, 51.64, pz, 0.17, 0.96, 0.17, PAL.gold, { skipBottom: false });
  }

  // ---- glowing lantern tier ----
  const ly0 = 51.38, ly1 = 54.78;
  matte.box(0, ly0 - 0.12, 0, 4.7, 0.3, 4.7, 0x2b7576, { skipBottom: false });
  emissive.box(0, (ly0 + ly1) * 0.5, 0, 3.8, ly1 - ly0, 3.8, [2.35, 1.62, 0.78], {
    skipBottom: false, faceShade: { px: 0.82, nx: 0.96, pz: 0.9, nz: 1.06, py: 1.1, ny: 0.9 },
  });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    metal.box(sx * 1.98, (ly0 + ly1) * 0.5, sz * 1.98, 0.46, ly1 - ly0 + 0.2, 0.46, PAL.gold, { skipBottom: false });
    matte.box(sx * 2.2, (ly0 + ly1) * 0.5, sz * 2.2, 0.3, ly1 - ly0, 0.3, 0x2b7576, { skipBottom: false });
  }
  // mullions
  for (const face of ['pz', 'nz', 'px', 'nx']) {
    const isZ = face === 'pz' || face === 'nz';
    const dir = face === 'pz' || face === 'px' ? 1 : -1;
    const off = 1.94;
    if (isZ) {
      matte.box(0, (ly0 + ly1) * 0.5, dir * off, 0.26, ly1 - ly0, 0.16, 0x2b7576, { skipBottom: false });
      matte.box(0, (ly0 + ly1) * 0.5, dir * (off + 0.01), 3.8, 0.22, 0.16, 0x2b7576, { skipBottom: false });
    } else {
      matte.box(dir * off, (ly0 + ly1) * 0.5, 0, 0.16, ly1 - ly0, 0.26, 0x2b7576, { skipBottom: false });
      matte.box(dir * (off + 0.01), (ly0 + ly1) * 0.5, 0, 0.16, 0.22, 3.8, 0x2b7576, { skipBottom: false });
    }
  }
  matte.box(0, 54.86, 0, 5.3, 0.36, 5.3, 0x2b7576, { skipBottom: false });
  metal.box(0, 55.11, 0, 5.56, 0.12, 5.56, PAL.gold, { skipBottom: false });

  // ---- tall copper-teal crown ----
  const layers = [6.0, 5.35, 4.65, 3.9, 3.1, 2.25, 1.4, 0.65];
  let yy = 55.18;
  for (let i = 0; i < layers.length; i++) {
    const w = layers[i];
    const col = mixHex(0x1d5566, 0x3ba79a, i / (layers.length - 1));
    const k = i % 2 === 0 ? 1.03 : 0.92;
    matte.box(0, yy + 0.32, 0, w, 0.64, w, [col[0] * k, col[1] * k, col[2] * k], { skipBottom: false });
    if (i === 1 || i === 4) metal.box(0, yy + 0.16, 0, w + 0.12, 0.1, w + 0.12, PAL.gold, { skipBottom: false });
    yy += 0.64;
  }
  // four little dormer crystals around the roof base
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI * 0.5 + Math.PI * 0.25;
    const px = Math.cos(a) * 2.35, pz = Math.sin(a) * 2.35;
    metal.box(px, 56.85, pz, 1.15, 0.9, 0.55, PAL.gold, { skipBottom: false });
    emissive.box(px, 56.9, pz, 0.5, 0.5, 0.62, [2.2, 2.8, 2.0]);
  }
  // golden finial, floating sun crystal and needle
  metal.box(0, yy + 0.2, 0, 0.92, 0.4, 0.92, PAL.gold, { skipBottom: false });
  metal.box(0, yy + 0.62, 0, 0.5, 0.46, 0.5, PAL.brightGold, { skipBottom: false });
  const crystalY = yy + 1.6;
  emissive.box(0, crystalY, 0, 0.86, 0.86, 0.86, [4.1, 3.0, 1.25], { skipBottom: false, faceShade: { px: 0.82, nx: 1.0, pz: 0.9, nz: 1.05, py: 1.08, ny: 0.72 } });
  emissive.box(0, crystalY, 0, 0.5, 1.55, 0.5, [3.8, 2.8, 1.15], { skipBottom: false, faceShade: { px: 0.8, nx: 1.05, pz: 0.9, nz: 1.0, py: 1.1, ny: 0.7 } });
  metal.box(0, crystalY, 0, 1.12, 0.2, 1.12, PAL.gold, { skipBottom: false });
  metal.box(0, crystalY + 2.25, 0, 0.16, 3.4, 0.16, PAL.gold, { skipBottom: false });
  metal.box(0, crystalY + 2.7, 0, 0.56, 0.14, 0.56, PAL.gold, { skipBottom: false });
  emissive.box(0, crystalY + 4.05, 0, 0.26, 0.3, 0.26, [1.5, 3.3, 3.2]);

  popCtx(ctx);
}
