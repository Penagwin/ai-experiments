import * as THREE from 'three';
import { T_OPAQUE, T_GLOW, T_WATER } from '../core/voxelworld.js';
import { mulberry32, fbm2, hash3, clamp } from '../core/math.js';

// ---------------------------------------------------------------- palette
const C = {
  grass:   [0x5e6e46, 0x556540, 0x66744c],
  dirt:    [0x5f4c36, 0x6b573e],
  rock:    [0x5a5148, 0x4d463e, 0x645a4e],
  rockDeep:[0x403a34, 0x484138],
  cobble:  [0x8a8578, 0x7d786c, 0x948e80],
  brick:   [0x8a4a32, 0x7a3f2c, 0x94553a],
  wood:    [0x6b4a30, 0x7c5a3a, 0x5f4229],
  plaster: [0xc9b896, 0xbfae8c, 0xd2c2a2],
  stone:   [0x6e7a84, 0x7c8890],
  roofDark:[0x3a3f4a, 0x424754],
  copper:  [0x5d8f80, 0x67988a, 0x528272],
  rustRoof:[0x8a5a3a, 0x7d5236],
  iron:    [0x4a4a50, 0x55555c],
  darkIron: 0x333338,
  windowLit:  0xffc86e,
  windowDim:  0x3a332a,
  lampGlow:   0xffd98a,
  container: [0xa63d2f, 0x3d6ea6, 0x4a7a46, 0xb08a3e, 0x7a4a6e, 0x8a8f94, 0x9c5a30],
  leaf:    [0x50703c, 0x5a7a44, 0x47663a],
  water:   0x3f7fb8,
  canvasT: 0xb0a080,
};

const pick = (rng, arr) => arr[(rng() * arr.length) | 0];

export function buildCity(world, seed = 1337) {
  const rng = mulberry32(seed);
  const anchors = {
    chimneys: [], vents: [], sparks: [], mist: [],
    windmills: [], clocks: [], elevators: [], gantries: [],
    dockLights: [],
    signals: [],       // [{ pivot: THREE.Object3D }] semaphore arm pivots (yard)
    parkedSpots: [],   // [{ pos: V3, yaw }] stub-track parking spots (yard)
  };
  const islands = [];
  const docks = [];

  // ---------------------------------------------------------- island terrain
  function island(cx, cz, topY, r, name, opts = {}) {
    const { grassy = true, spikes = true } = opts;
    const rOuter = r + 1.5;
    for (let x = -Math.ceil(rOuter); x <= Math.ceil(rOuter); x++) {
      for (let z = -Math.ceil(rOuter); z <= Math.ceil(rOuter); z++) {
        const d = Math.sqrt(x * x + z * z) / r;
        if (d > 1.12) continue;
        const wob = (fbm2((cx + x) * 0.06, (cz + z) * 0.06, 3) - 0.5) * 0.22;
        const dd = d + wob;
        if (dd > 1.06) continue;
        // top surface
        const edge = clamp((1.02 - dd) * 6, 0, 1);
        let top = topY;
        if (dd > 0.92) top = topY - Math.round((dd - 0.92) * 30); // rim falls off
        const coneH = r * 0.62;
        const depth = 2.5 + coneH * Math.max(0, 1 - dd * dd) * (0.8 + fbm2(x * 0.11 + cx, z * 0.11 + cz, 2) * 0.5);
        const bottom = Math.round(top - depth);
        // fill column
        const dirtDepth = 2 + ((hash3(x | 0, 7, z | 0) * 2) | 0);
        for (let y = top; y > bottom; y--) {
          const below = top - y;
          let col;
          if (below === 0) {
            col = grassy ? pick(rng, C.grass) : pick(rng, C.cobble);
            if (hash3(x | 0, 3, (z | 0)) > 0.82) col = pick(rng, C.dirt);
          } else if (below <= dirtDepth) {
            col = pick(rng, C.dirt);
          } else {
            col = (below > depth * 0.6) ? pick(rng, C.rockDeep) : pick(rng, C.rock);
          }
          world.set(cx + x, y, cz + z, col, T_OPAQUE);
        }
        // stalactite spikes under rim
        if (spikes && dd > 0.75 && hash3((cx + x) | 0, 11, (cz + z) | 0) > 0.93) {
          const len = 2 + ((hash3(x | 0, 13, z | 0) * 5) | 0);
          for (let s = 1; s <= len; s++) {
            const rr = Math.max(0, 1 - s / len);
            world.box(cx + x - (rr > 0.5 ? 0 : 0), bottom - s, cz + z, cx + x, bottom - s, cz + z, pick(rng, C.rockDeep));
          }
        }
        void edge;
      }
    }
    const isl = { cx, cz, topY, r, name };
    islands.push(isl);
    return isl;
  }

  // ---------------------------------------------------------- small helpers
  function tree(x, y, z, s = 1) {
    const h = (2 + rng() * 1.6) * s;
    world.box(x, y, z, x, y + h - 1, z, pick(rng, C.wood));
    const r = (1.6 + rng() * 0.9) * s;
    const cx = x + (rng() - 0.5) * 1.2, cy = y + h + r * 0.55, cz = z + (rng() - 0.5) * 1.2;
    world.sphere(cx, cy, cz, r, pick(rng, C.leaf));
    if (rng() > 0.5) world.sphere(cx + r * 0.7, cy - r * 0.3, cz + r * 0.4, r * 0.6, pick(rng, C.leaf));
  }

  function lampPost(x, y, z) {
    world.box(x, y + 1, z, x, y + 3, z, C.darkIron);
    world.set(x, y + 4, z, C.lampGlow, T_GLOW);
    anchors.dockLights.push(new THREE.Vector3(x + 0.5, y + 4.5, z + 0.5));
  }

  function windowRow(x0, y, z0, x1, count, litP = 0.62) {
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0 : i / (count - 1);
      const x = Math.round(x0 + (x1 - x0) * t);
      const lit = rng() < litP;
      world.set(x, y, z0, lit ? C.windowLit : C.windowDim, lit ? T_GLOW : T_OPAQUE);
    }
  }

  /**
   * Steampunk building. (x0,z0) min corner, w×d footprint, h tall, base y.
   */
  function building(x0, y0, z0, w, d, h, opts = {}) {
    const {
      wall = pick(rng, C.brick),
      roofStyle = rng() < 0.45 ? 'pitch' : (rng() < 0.6 ? 'flat' : 'copper'),
      roofCol = rng() < 0.5 ? pick(rng, C.roofDark) : pick(rng, C.rustRoof),
      chimneys = rng() < 0.65 ? 1 : 0,
      litP = 0.62,
    } = opts;

    // walls
    for (let x = x0; x < x0 + w; x++)
      for (let z = z0; z < z0 + d; z++) {
        const edge = x === x0 || x === x0 + w - 1 || z === z0 || z === z0 + d - 1;
        if (!edge) continue;
        for (let y = y0; y < y0 + h; y++) world.set(x, y, z, wall);
      }
    // corner trim (darker)
    const trim = new THREE.Color(wall).multiplyScalar(0.62).getHex();
    for (const [tx, tz] of [[x0, z0], [x0 + w - 1, z0], [x0, z0 + d - 1], [x0 + w - 1, z0 + d - 1]])
      for (let y = y0; y < y0 + h; y++) world.set(tx, y, tz, trim);

    // windows on all four facades
    const floors = Math.max(1, Math.floor((h - 2) / 3));
    for (let f = 0; f < floors; f++) {
      const y = y0 + 2 + f * 3;
      if (y >= y0 + h - 1) break;
      const nx = Math.max(1, Math.floor((w - 2) / 3));
      const nz = Math.max(1, Math.floor((d - 2) / 3));
      for (let i = 0; i < nx; i++) {
        const x = x0 + 2 + i * 3 + (rng() < 0.2 ? 0 : 0);
        const lit = rng() < litP;
        world.set(x, y, z0, lit ? C.windowLit : C.windowDim, lit ? T_GLOW : T_OPAQUE);
        world.set(x, y, z0 + d - 1, lit ? C.windowLit : C.windowDim, lit ? T_GLOW : T_OPAQUE);
      }
      for (let i = 0; i < nz; i++) {
        const z = z0 + 2 + i * 3;
        const lit = rng() < litP;
        world.set(x0, y, z, lit ? C.windowLit : C.windowDim, lit ? T_GLOW : T_OPAQUE);
        world.set(x0 + w - 1, y, z, lit ? C.windowLit : C.windowDim, lit ? T_GLOW : T_OPAQUE);
      }
    }

    // door on -z face
    const dx = x0 + ((w / 2) | 0) - 1;
    world.box(dx, y0, z0 - 0, dx + 1, y0 + 2, z0, 0x2e2620);

    // roof
    const topY = y0 + h;
    if (roofStyle === 'flat') {
      world.box(x0 - 1, topY, z0 - 1, x0 + w, topY, z0 + d, pick(rng, C.roofDark)); // parapet slab
      // parapet
      for (let x = x0 - 1; x <= x0 + w; x++) { world.set(x, topY + 1, z0 - 1, wall); world.set(x, topY + 1, z0 + d, wall); }
      for (let z = z0 - 1; z <= z0 + d; z++) { world.set(x0 - 1, topY + 1, z, wall); world.set(x0 + w, topY + 1, z, wall); }
      // rooftop water tank
      if (rng() < 0.5) {
        const tx = x0 + 1 + ((rng() * (w - 2)) | 0), tz = z0 + 1 + ((rng() * (d - 2)) | 0);
        world.cylinder(tx, topY + 1, tz, 1.1, 1.6, pick(rng, C.wood));
        world.cylinder(tx, topY + 2.6, tz, 1.2, 0.3, C.darkIron);
      }
    } else if (roofStyle === 'copper') {
      let inset = 0;
      for (let y = topY; y < topY + Math.min(w, d) / 2 + 1; y++) {
        const col = pick(rng, C.copper);
        world.box(x0 - 1 + inset, y, z0 - 1 + inset, x0 + w - 1 + (inset === 0 ? 0 : 0), y, z0 + d + (inset === 0 ? 0 : 0), col);
        // shrink
        world.box(x0 - 1 + inset, y, z0 + d - inset, x0 + w, y, z0 + d - inset, col);
        inset++;
        if (x0 + w - inset < x0 + inset + 1) break;
      }
    } else { // pitched along x
      const ridge = topY;
      const half = (d / 2) | 0;
      for (let i = 0; i <= half; i++) {
        const y = ridge + i;
        world.box(x0 - 1, y, z0 - 1 + i, x0 + w, y, z0 + d - 1 - i, i === half ? roofCol : (i % 2 ? roofCol : pick(rng, C.roofDark)));
      }
    }

    // chimney(s)
    for (let i = 0; i < chimneys; i++) {
      const cxp = x0 + 1 + ((rng() * (w - 2)) | 0);
      const czp = z0 + 1 + ((rng() * (d - 2)) | 0);
      const ch = 2 + ((rng() * 3) | 0);
      const ry = roofStyle === 'pitch' ? topY + ((d / 2) | 0) : topY + 1;
      world.box(cxp, ry, czp, cxp, ry + ch, czp, pick(rng, C.brick));
      world.set(cxp, ry + ch + 1, czp, C.darkIron);
      anchors.chimneys.push(new THREE.Vector3(cxp + 0.5, ry + ch + 1.6, czp + 0.5));
    }
    return { x0, z0, w, d, h, topY };
  }

  // ---------------------------------------------------------- MAIN ISLAND
  const main = island(0, 0, 0, 46, 'Civic Reach');

  // streets grid
  const gridLines = [-30, -18, -6, 6, 18, 30];
  const roadW = 3;
  function isRoad(x, z) {
    for (const g of gridLines) {
      if (Math.abs(x - g) <= 1 && Math.abs(z) <= 37) return true;
      if (Math.abs(z - g) <= 1 && Math.abs(x) <= 37) return true;
    }
    return false;
  }
  // pave roads + plaza
  for (let x = -38; x <= 38; x++) {
    for (let z = -38; z <= 38; z++) {
      const d = Math.sqrt(x * x + z * z);
      if (d > 44) continue;
      const plaza = d < 11.5;
      if (plaza || isRoad(x, z)) {
        const v = hash3(x, 5, z);
        world.set(x, 0, z, v < 0.33 ? C.cobble[0] : v < 0.66 ? C.cobble[1] : C.cobble[2]);
        // clear anything above road level (keep it clean)
        for (let y = 1; y <= 3; y++) if (world.get(x, y, z)) world.map.delete(x + ',' + y + ',' + z);
      }
    }
  }
  // curb trim around plaza
  for (let a = 0; a < 64; a++) {
    const ang = a / 64 * Math.PI * 2;
    const x = Math.round(Math.cos(ang) * 11.5), z = Math.round(Math.sin(ang) * 11.5);
    world.set(x, 1, z, C.stone[0]);
  }

  // buildings in blocks
  // the freight chord runs junction -> (-24,28) -> (-12,33) -> station: keep buildings clear of it
  const chordPts = [[-36.9, 15.4], [-24, 28], [-12, 33], [0, 40]];
  function distToChord(x, z) {
    let best = 1e9;
    for (let i = 0; i < chordPts.length - 1; i++) {
      const [ax, az] = chordPts[i], [bx, bz] = chordPts[i + 1];
      const dx = bx - ax, dz = bz - az;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
      const px = ax + dx * t, pz = az + dz * t;
      best = Math.min(best, Math.hypot(x - px, z - pz));
    }
    return best;
  }
  const blockCenters = [];
  for (const gx of [-36, -24, -12, 0, 12, 24, 36]) {
    for (const gz of [-36, -24, -12, 0, 12, 24, 36]) {
      const d = Math.sqrt(gx * gx + gz * gz);
      if (d < 16 || d > 29) continue;          // keep plaza + ring corridor clear
      if (gx > 8 && gx < 36 && gz < -8 && gz > -36) continue; // cargo yard zone
      if (distToChord(gx, gz) < 8) continue;   // freight chord corridor
      blockCenters.push([gx + (rng() - 0.5) * 3, gz + (rng() - 0.5) * 3]);
    }
  }
  for (const [bx, bz] of blockCenters) {
    const w = 5 + ((rng() * 5) | 0);
    const d = 5 + ((rng() * 5) | 0);
    const distC = Math.sqrt(bx * bx + bz * bz);
    let h = 7 + ((rng() * 14) | 0);
    if (distC < 26) h += 6 + ((rng() * 8) | 0); // taller downtown
    h = Math.min(h, 30);
    building(Math.round(bx - w / 2), 1, Math.round(bz - d / 2), w, d, h);
  }

  // ---- clock tower (plaza center) ----
  {
    const x0 = -3, z0 = -3;
    for (let y = 1; y <= 26; y++) {
      for (let x = x0; x <= x0 + 6; x++)
        for (let z = z0; z <= z0 + 6; z++) {
          const edge = x === x0 || x === x0 + 6 || z === z0 || z === z0 + 6;
          if (edge) world.set(x, y, z, y % 7 === 0 ? C.stone[1] : C.stone[0]);
        }
    }
    // clock faces (glow) on 4 sides, y 21..25
    for (let y = 21; y <= 25; y++)
      for (let i = -2; i <= 2; i++) {
        world.set(0 + i, y, z0, 0xf5eed8, T_GLOW);
        world.set(0 + i, y, z0 + 6, 0xf5eed8, T_GLOW);
        world.set(x0, y, 0 + i, 0xf5eed8, T_GLOW);
        world.set(x0 + 6, y, 0 + i, 0xf5eed8, T_GLOW);
      }
    // cornice + copper pyramid roof
    world.box(x0 - 1, 27, z0 - 1, x0 + 7, 27, z0 + 7, C.stone[1]);
    let inset = 1;
    for (let y = 28; y <= 34; y++) {
      world.box(x0 - 1 + inset, y, z0 - 1 + inset, x0 + 7 - inset, y, z0 + 7 - inset, pick(rng, C.copper));
      inset++;
      if (x0 + 7 - inset < x0 - 1 + inset) break;
    }
    world.box(0, 35, 0, 0, 37, 0, C.darkIron);
    world.set(0, 38, 0, C.lampGlow, T_GLOW);
    // pennant flag
    world.set(1, 36, 0, 0x9a3430); world.set(2, 36, 0, 0x9a3430);
    world.set(1, 35, 0, 0x9a3430); world.set(2, 35, 0, 0x7a2824);
    anchors.clocks.push({ pos: new THREE.Vector3(0.5, 23.5, 0.5), r: 2.4 });
    // arches at base
    for (const [ax, az] of [[0, z0], [0, z0 + 6], [x0, 0], [x0 + 6, 0]]) {
      world.set(ax, 4, az, 0x2e2620); world.set(ax, 3, az, 0x2e2620);
    }
  }

  // ---- fountain ----
  {
    const fx = 8, fz = 8;
    for (let a = 0; a < 20; a++) {
      const ang = a / 20 * Math.PI * 2;
      const x = fx + Math.round(Math.cos(ang) * 3), z = fz + Math.round(Math.sin(ang) * 3);
      world.set(x, 1, z, C.stone[0]);
      world.set(x, 0, z, C.water, T_WATER);
    }
    world.box(fx, 1, fz, fx, 2, fz, C.stone[1]);
    world.set(fx, 3, fz, 0xc9a24a, T_GLOW); // brass statue light
  }

  // ---- street lamps + festoon string lights ----
  const lampSpans = [[-33, -22], [-22, -11], [11, 22], [22, 33]];
  const lampPos = [];
  for (const g of gridLines) {
    for (let t = -33; t <= 33; t += 11) {
      if (Math.abs(t) < 13) continue;
      const d1 = Math.sqrt((g + 2.4) ** 2 + t * t);
      if (d1 < 43) { lampPost(g + 2, 0, t); lampPos.push([g + 2, t]); }
      const d2 = Math.sqrt(t * t + (g + 2.4) ** 2);
      if (d2 < 43) { lampPost(t, 0, g + 2); lampPos.push([t, g + 2]); }
    }
    // sagging strings of lamp glass between posts
    for (const [t0, t1] of lampSpans) {
      for (let u = 1; u < 8; u++) {
        const f = u / 8;
        const y = 4 - Math.round(1.4 * Math.sin(Math.PI * f));
        const z = Math.round(t0 + (t1 - t0) * f);
        // only span between posts that actually exist (rim posts get culled)
        if (world.get(g + 2, 4, t0) && world.get(g + 2, 4, t1)) world.set(g + 2, y, z, C.lampGlow, T_GLOW);
        if (world.get(t0, 4, g + 2) && world.get(t1, 4, g + 2)) world.set(z, y, g + 2, C.lampGlow, T_GLOW);
      }
    }
  }

  // ---- plaza clutter: crates, barrels, benches ----
  {
    const spots = [[5, 8], [-7, 6], [8, -5], [-6, -8], [10, 1], [-10, 3], [1, 10], [3, -10]];
    for (const [px, pz] of spots) {
      const kind = hash3(px, 21, pz);
      if (kind < 0.4) {
        world.box(px, 1, pz, px + 1, 2, pz + 1, pick(rng, C.wood));
        if (rng() < 0.5) world.box(px, 3, pz, px, 3, pz, pick(rng, C.wood));
      } else if (kind < 0.75) {
        world.cylinder(px, 1, pz, 0.7, 1.2, pick(rng, C.wood));
        world.cylinder(px, 2.1, pz, 0.75, 0.2, C.darkIron);
      } else {
        world.box(px, 1, pz, px + 2, 1, pz, pick(rng, C.wood));
        world.set(px, 2, pz, C.wood[0]); world.set(px + 2, 2, pz, C.wood[0]);
      }
    }
  }

  // ---- low outer ring: sheds, workshops and gardens between town and the viaduct ----
  {
    const docks2 = [[-24, -24], [34, -8]];
    const stream = [[26, 33], [28, 38]];
    const farFrom = (x, z) => {
      if (distToChord(x, z) < 8) return false;
      for (const [dx, dz] of docks2) if (Math.hypot(x - dx, z - dz) < 8) return false;
      if (Math.abs(x) < 13 && z > 31) return false;             // station approach
      if (Math.hypot(x + 31.6, z + 18.2) < 6) return false;     // Westgate Halt
      if (Math.abs(x + 14) < 6 && z > 30) return false;         // station waiting room
      for (const [sx, sz] of stream) if (Math.hypot(x - sx, z - sz) < 5) return false;
      for (const [lx, lz] of lampPos) if (Math.hypot(x - lx, z - lz) < 3) return false;
      for (const [bx, bz] of blockCenters) if (Math.hypot(x - bx, z - bz) < 7) return false;
      return true;
    };
    let placed = 0, tries = 0;
    while (placed < 16 && tries < 80) {
      tries++;
      const ang = rng() * Math.PI * 2;
      const r = 32 + rng() * 4;
      const x = Math.round(Math.cos(ang) * r), z = Math.round(Math.sin(ang) * r);
      if (!farFrom(x, z)) continue;
      placed++;
      const w = 4 + ((rng() * 3) | 0), d = 4 + ((rng() * 3) | 0);
      if (rng() < 0.72) {
        building(x - (w >> 1), 1, z - (d >> 1), w, d, 4 + ((rng() * 4) | 0), {
          wall: rng() < 0.5 ? pick(rng, C.wood) : pick(rng, C.brick),
          roofStyle: rng() < 0.6 ? 'pitch' : 'flat',
          chimneys: rng() < 0.5 ? 1 : 0, litP: 0.5,
        });
      } else {
        tree(x, 1, z, 1 + rng() * 0.5);
      }
    }
  }

  // ---- cargo yard (east side) ----
  const yardCells = [];
  for (let cx = 15; cx <= 33; cx += 6) {
    for (let cz = -33; cz <= -15; cz += 6) {
      const dRing = Math.sqrt((cx + 1.5) ** 2 + (cz + 0.5) ** 2);
      // keep stacks inside the island top and out of the ring-track corridor
      if (dRing > 35.5) continue;
      const stackH = 1 + ((rng() * 2) | 0);
      const col = pick(rng, C.container);
      for (let s = 0; s < stackH; s++) {
        const c2 = s === 0 ? col : pick(rng, C.container);
        world.box(cx, 1 + s * 2, cz, cx + 3, 2 + s * 2, cz + 1, c2);
      }
      yardCells.push([cx, cz]);
    }
  }
  // gantry crane over the yard
  anchors.gantries.push({
    x0: 13, x1: 37, z0: -35, z1: -13, y: 1, height: 12,
    name: 'Yard Crane',
  });
  // warehouse along the yard's north edge
  building(14, 1, -12, 18, 7, 7, { roofStyle: 'pitch', roofCol: pick(rng, C.rustRoof), chimneys: 0 });

  // ---- elevator tower ----
  {
    const b = building(24, 1, 6, 8, 8, 30, { wall: C.brick[0], roofStyle: 'flat', chimneys: 0, litP: 0.75 });
    void b;
    // external lift frame on -x face
    for (let y = 1; y <= 30; y++) {
      world.set(22, y, 9, C.darkIron);
      world.set(22, y, 10, C.darkIron);
    }
    anchors.elevators.push({ x: 22.5, z: 9.5, y0: 1, y1: 29, face: -1 });
  }

  // ---- waterfall + stream ----
  {
    // stream from plaza area to SE edge
    const path = [[12, 12], [16, 16], [20, 22], [23, 28], [26, 33], [28, 38]];
    for (const [x, z] of path) {
      world.set(x, 0, z, C.water, T_WATER);
      world.set(x + 1, 0, z, C.water, T_WATER);
    }
    // pond
    for (let a = 0; a < 14; a++) {
      const ang = a / 14 * Math.PI * 2;
      const x = 10 + Math.round(Math.cos(ang) * 2.4), z = 10 + Math.round(Math.sin(ang) * 2.4);
      world.set(x, 0, z, C.water, T_WATER);
    }
    // falling column over the edge
    for (let y = -1; y > -36; y--) {
      const t = (-1 - y) / 35;
      const wdt = 2 + Math.round(t * 1.5);
      const jitter = Math.round(Math.sin(y * 0.7) * 1.2);
      for (let x = -wdt; x <= wdt; x++) {
        if (hash3(x, y, 7) > 0.12 + t * 0.25)
          world.set(28 + x + jitter, y, 39 + Math.round(t * 2), C.water, T_WATER);
      }
    }
    anchors.mist.push(new THREE.Vector3(28, -34, 40));
    anchors.vents.push(new THREE.Vector3(28.5, -30, 40.5));
  }

  // ---- trees in parks ----
  for (let i = 0; i < 14; i++) {
    const ang = rng() * Math.PI * 2;
    const r = 20 + rng() * 16;
    const x = Math.round(Math.cos(ang) * r), z = Math.round(Math.sin(ang) * r);
    if (isRoad(x, z) || (x > 8 && x < 38 && z < -8 && z > -38)) continue;
    if (Math.abs(x) < 5 && Math.abs(z) < 5) continue;
    tree(x, 1, z, 0.9 + rng() * 0.5);
  }

  // ---- street vents (steam) ----
  for (const [vx, vz] of [[-12, 24], [24, -6], [-24, -18]]) {
    world.box(vx, 1, vz, vx + 1, 1, vz + 1, C.iron);
    anchors.vents.push(new THREE.Vector3(vx + 1, 1.8, vz + 1));
  }

  // ---------------------------------------------------------- SHIPYARD ISLAND
  island(92, -62, 8, 24, 'Irongull Yard');
  {
    const ty = 8;
    // main shed
    building(84, ty + 1, -70, 14, 9, 7, { wall: C.wood[1], roofStyle: 'pitch', roofCol: C.roofDark[0], chimneys: 1 });
    // control tower
    building(100, ty + 1, -56, 5, 5, 13, { wall: C.stone[0], roofStyle: 'flat', chimneys: 0, litP: 0.85 });
    // fuel tanks
    world.cylinder(88, ty + 1, -52, 3.4, 7, C.iron[0]);
    world.cylinder(88, ty + 8, -52, 3.6, 1, C.darkIron);
    world.cylinder(95, ty + 1, -50, 2.8, 6, C.iron[1]);
    world.cylinder(95, ty + 7, -50, 3.0, 1, C.darkIron);
    // slipway: raised platform + half-built airship frame
    world.box(96, ty + 1, -66, 108, ty + 1, -60, C.wood[0]); // deck
    for (let x = 96; x <= 108; x += 3) { world.box(x, ty - 3, -64, x, ty, -62, C.darkIron); } // supports
    // keel + ribs (wood skeleton)
    const keelY = ty + 3;
    world.box(97, keelY, -63, 107, keelY, -63, C.wood[2]);
    for (let i = 0; i < 5; i++) {
      const x = 98 + i * 2;
      const rr = 3.4 - Math.abs(i - 2) * 0.7;
      for (let a = 0; a <= 10; a++) {
        const ang = a / 10 * Math.PI;
        world.set(x, keelY + 1 + Math.round(Math.sin(ang) * rr), -63 + Math.round(Math.cos(ang) * rr), C.wood[1]);
      }
    }
    // nose cone frame
    for (let a = 0; a < 6; a++) {
      const ang = a / 6 * Math.PI * 2;
      world.set(96, keelY + 1 + Math.round(Math.sin(ang) * 1.5), -63 + Math.round(Math.cos(ang) * 1.5), C.wood[2]);
    }
    anchors.sparks.push(new THREE.Vector3(96.5, keelY + 2, -62.5));
    anchors.sparks.push(new THREE.Vector3(103.5, keelY + 4.5, -61.5));
    // big gantry over slipway
    anchors.gantries.push({ x0: 94, x1: 110, z0: -68, z1: -58, y: ty + 1, height: 15, name: 'Yard Gantry' });
    // parked finished airship (static, canvas envelope)
    {
      const px = 100, pz = -56, py = ty + 4;
      for (let x = -5; x <= 5; x++) {
        const rr = 2.6 * Math.sqrt(Math.max(0.05, 1 - (x / 6) * (x / 6)));
        for (let y = -2; y <= 2; y++)
          for (let z = -2; z <= 2; z++) {
            if ((y * y) / (rr * rr) + (z * z) / (rr * rr) <= 1.05) {
              const stripe = (Math.abs(x) === 2 || Math.abs(x) === 3);
              world.set(px + x, py + y, pz + z, stripe ? 0x8a3d2f : C.canvasT);
            }
          }
      }
      world.box(px - 2, py - 4, pz - 1, px + 2, py - 3, pz + 1, C.wood[1]); // gondola
      world.box(px - 6, py - 1, pz, px - 5, py + 1, pz, C.roofDark[0]);      // fins
      world.box(px - 6, py, pz - 1, px - 5, py, pz + 1, C.roofDark[0]);
    }
    // lamps
    lampPost(84, ty + 1, -58); lampPost(104, ty + 1, -68); lampPost(92, ty + 1, -46);
  }

  // ---------------------------------------------------------- INDUSTRIAL ISLAND
  island(-96, 40, -5, 26, 'Cinderbank Works');
  {
    const ty = -5;
    // freight pad: solid mound rising to just under the deck (deck bottom = y5)
    world.box(-88, -5, 20, -76, 3, 32, C.cobble[1]);
    world.box(-88, 4, 20, -76, 4, 32, C.stone[0]);
    // factories
    building(-104, ty + 1, 30, 16, 10, 9, { wall: C.brick[1], roofStyle: 'pitch', roofCol: C.roofDark[1], chimneys: 0 });
    // big chimneys
    for (const [chx, chz] of [[-102, 32], [-98, 35], [-106, 38]]) {
      world.box(chx, ty + 1, chz, chx + 1, ty + 15, chz + 1, pick(rng, C.brick));
      world.box(chx - 1, ty + 15, chz - 1, chx + 2, ty + 16, chz + 2, C.darkIron);
      anchors.chimneys.push(new THREE.Vector3(chx + 1, ty + 17.5, chz + 1));
    }
    // storage tanks + coal pile
    world.cylinder(-90, ty + 1, 46, 4, 8, C.iron[0]);
    world.cylinder(-90, ty + 9, 46, 4.2, 1, C.darkIron);
    world.cylinder(-82, ty + 1, 48, 3, 6, C.rustRoof[0]);
    for (let x = -4; x <= 4; x++)
      for (let z = -4; z <= 4; z++) {
        const d = Math.sqrt(x * x + z * z);
        if (d < 4.5) {
          const h = Math.round((4.5 - d) * 1.1);
          world.box(-96 + x, ty + 1, 54 + z, -96 + x, ty + h, 54 + z, 0x26262a);
        }
      }
    // worker huts
    building(-108, ty + 1, 48, 6, 5, 5, { wall: C.wood[0], chimneys: 1 });
    building(-84, ty + 1, 54, 5, 4, 4, { wall: C.plaster[0], chimneys: 0 });
    lampPost(-88, ty + 1, 30); lampPost(-80, ty + 1, 44);
    // small dock on SW edge
    makeDock(-106, ty, 56, new THREE.Vector3(-0.75, 0, 0.66), 'Cinderbank Dock');
  }

  // ---------------------------------------------------------- RESIDENTIAL ISLAND
  island(18, 96, 12, 20, 'Brierwood');
  {
    const ty = 12;
    const houses = [[10, 90], [20, 88], [28, 94], [14, 100], [24, 102], [8, 98]];
    for (const [hx, hz] of houses) {
      building(hx, ty + 1, hz, 5, 5, 5 + ((rng() * 3) | 0), {
        wall: pick(rng, C.plaster), roofStyle: rng() < 0.5 ? 'pitch' : 'copper', chimneys: rng() < 0.7 ? 1 : 0, litP: 0.7,
      });
    }
    // chapel
    building(16, ty + 1, 94, 4, 7, 6, { wall: C.stone[1], roofStyle: 'pitch', roofCol: C.roofDark[0] });
    world.box(17, ty + 7, 93, 18, ty + 12, 94, C.stone[0]);
    world.box(17, ty + 13, 93, 18, ty + 14, 94, pick(rng, C.copper));
    world.set(17, ty + 15, 93, C.lampGlow, T_GLOW);
    // windmill
    {
      const wx = 26, wz = 90;
      world.cylinder(wx, ty + 1, wz, 2.4, 10, C.plaster[2]);
      world.cylinder(wx, ty + 11, wz, 2.6, 1, C.roofDark[0]);
      world.set(wx + 3, ty + 11, wz, C.darkIron);
      anchors.windmills.push({ pos: new THREE.Vector3(wx + 3.2, ty + 11.5, wz + 0.5), axis: 'x' });
    }
    for (let i = 0; i < 8; i++) tree(6 + ((rng() * 24) | 0), ty + 1, 86 + ((rng() * 18) | 0), 0.8 + rng() * 0.6);
    // flower plots
    for (let i = 0; i < 10; i++) {
      const x = 8 + ((rng() * 20) | 0), z = 88 + ((rng() * 16) | 0);
      if (!world.get(x, ty + 1, z)) continue;
      world.set(x, ty + 1, z, [0xc45a5a, 0xd8b84a, 0x8a5ac4, 0xd88a3e][i % 4]);
    }
    lampPost(18, ty + 1, 92); lampPost(12, ty + 1, 96);
  }

  // ---------------------------------------------------------- ISLETS
  const islets = [
    [150, -12, -80, 6], [-140, 4, -110, 5], [60, -20, 150, 7],
    [-64, 12, -150, 4], [170, 2, 60, 5], [-160, -10, 130, 6], [10, -30, -190, 8],
    [120, 8, 120, 5], [-60, -16, -60, 4],
  ];
  for (const [ix, iy, iz, ir] of islets) {
    island(ix, iz, iy, ir, 'islet', { grassy: true, spikes: true });
    if (rng() < 0.8) tree(ix, iy + 1, iz, 1);
    if (rng() < 0.4) tree(ix + 2, iy + 1, iz + 1, 0.7);
    if (rng() < 0.35) lampPost(ix - 1, iy + 1, iz - 1);
  }

  // ---- lighthouse islet ----
  {
    const lx = -40, lz = -150, ly = 6;
    island(lx, lz, ly, 6, 'lighthouse', { grassy: false });
    // striped tower
    for (let y = 0; y < 14; y++) {
      const rr = 2.2 - y * 0.06;
      const col = (y % 4 < 2) ? 0xd8d2c4 : 0x9a3430;
      world.cylinder(lx, ly + 1 + y, lz, rr, 1, col);
    }
    world.cylinder(lx, ly + 15, lz, 2.0, 0.6, C.darkIron);
    world.box(lx - 1, ly + 16, lz - 1, lx + 1, ly + 17, lz + 1, 0xf5eed8, T_GLOW);
    world.cylinder(lx, ly + 18, lz, 1.4, 0.8, 0x9a3430);
    anchors.lighthouse = new THREE.Vector3(lx + 0.5, ly + 17, lz + 0.5);
    lampPost(lx + 3, ly + 1, lz + 2);
  }

  // ---- windmill islet ----
  {
    const wx = 60, wz = 150, wy = -20;
    world.cylinder(wx, wy + 1, wz, 2.2, 9, C.plaster[2]);
    world.cylinder(wx, wy + 10, wz, 2.4, 1, C.roofDark[0]);
    world.set(wx + 2, wy + 10, wz, C.darkIron);
    anchors.windmills.push({ pos: new THREE.Vector3(wx + 2.4, wy + 10.5, wz + 0.5), axis: 'x' });
    tree(wx - 2, wy + 1, wz + 1, 0.9);
  }

  // ---------------------------------------------------------- AIRSHIP DOCKS
  function makeDock(x, baseY, z, outward, name) {
    // tower
    for (let y = 1; y <= 13; y++) {
      for (let dx = -1; dx <= 1; dx++)
        for (let dz = -1; dz <= 1; dz++) {
          if (Math.abs(dx) === 1 || Math.abs(dz) === 1)
            world.set(x + dx, baseY + y, z + dz, y % 5 === 0 ? C.stone[1] : C.brick[0]);
        }
    }
    // platform
    const py = baseY + 14;
    world.box(x - 4, py, z - 4, x + 4, py, z + 4, C.wood[0]);
    // railing + corner lamps
    for (let i = -4; i <= 4; i++) {
      world.set(x + i, py + 1, z - 4, C.darkIron); world.set(x + i, py + 1, z + 4, C.darkIron);
      world.set(x - 4, py + 1, z + i, C.darkIron); world.set(x + 4, py + 1, z + i, C.darkIron);
    }
    for (const [lx, lz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
      world.set(x + lx, py + 2, z + lz, C.lampGlow, T_GLOW);
    }
    // mooring mast
    const mx = Math.round(x + outward.x * 3), mz = Math.round(z + outward.z * 3);
    world.box(mx, py + 1, mz, mx, py + 6, mz, C.darkIron);
    world.set(mx, py + 7, mz, C.lampGlow, T_GLOW);
    // pennant on the mast
    world.set(mx + 1, py + 6, mz, 0x9a3430);
    world.set(mx + 1, py + 5, mz, 0x9a3430);
    // small cargo crane on the platform
    const cx = Math.round(x - outward.x * 3), cz = Math.round(z - outward.z * 3);
    world.box(cx, py + 1, cz, cx, py + 4, cz, C.darkIron);
    for (let k = 1; k <= 3; k++) world.set(cx + Math.round(outward.x * k), py + 5, cz + Math.round(outward.z * k), C.darkIron);
    world.set(cx + Math.round(outward.x * 3), py + 4, cz + Math.round(outward.z * 3), C.iron[0]);
    world.box(cx + Math.round(outward.x * 3), py + 2, cz + Math.round(outward.z * 3), cx + Math.round(outward.x * 3), py + 2, cz + Math.round(outward.z * 3), pick(rng, C.container));
    // crates on the platform
    world.box(x - 2, py + 1, z - 2, x - 1, py + 2, z - 1, pick(rng, C.container));
    world.box(x + 1, py + 1, z + 2, x + 2, py + 1, z + 2, pick(rng, C.wood));

    const platform = new THREE.Vector3(x + 0.5, py + 1, z + 0.5);
    const hover = new THREE.Vector3(
      x + outward.x * 8.5, py + 4.5, z + outward.z * 8.5
    );
    // NB: hover stays out of anchors.dockLights - those are bird roost
    // perches and must be solid lamp tops, not mid-air points.
    docks.push({ name, platform, hover, approach: outward.clone().normalize(), baseY });
  }

  makeDock(-24, 0, -24, new THREE.Vector3(-0.6, 0, -0.8), 'Civic Reach West Dock');
  makeDock(34, 0, -8, new THREE.Vector3(0.95, 0, -0.3), 'Civic Reach East Dock');
  makeDock(79, 8, -53, new THREE.Vector3(-0.8, 0, 0.6), 'Irongull Dock');

  // ---------------------------------------------------------- RAIL NETWORK
  const RAIL_Y = 7;
  const ringPts = [];
  const RING_R = 40;
  for (let i = 0; i < 28; i++) {
    const a = i / 28 * Math.PI * 2;
    ringPts.push(new THREE.Vector3(Math.cos(a) * RING_R, RAIL_Y, Math.sin(a) * RING_R));
  }
  // ring as closed loop (Path3 imported in rails.js; store raw points here)
  const junctionAngle = Math.atan2(15.4, -36.9);
  const junction = new THREE.Vector3(Math.cos(junctionAngle) * RING_R, RAIL_Y, Math.sin(junctionAngle) * RING_R);
  const bridgePts = [
    junction.clone(),
    new THREE.Vector3(-48, RAIL_Y, 20),
    new THREE.Vector3(-60, RAIL_Y, 25),
    new THREE.Vector3(-72, RAIL_Y, 30),
    new THREE.Vector3(-80, RAIL_Y, 28),
    new THREE.Vector3(-84, RAIL_Y, 26),
  ];
  // freight spur: junction -> chord across the island -> station (avoids sharing ring track)
  const spurPts = [
    new THREE.Vector3(-24, RAIL_Y, 28),
    new THREE.Vector3(-10, RAIL_Y, 36),
    new THREE.Vector3(0, RAIL_Y, 40),
  ];
  const freightPts = [
    new THREE.Vector3(-84, RAIL_Y, 26),
    ...bridgePts.slice().reverse(),
    ...spurPts,
  ];

  // station platforms (south, inside ring)
  {
    // low platform so the viaduct deck (y5..6) never intersects it
    world.box(-10, 4, 34, 10, 4, 37, C.cobble[2]);
    // canopy posts + roof (posts stand on the platform, roof above deck line)
    for (let x = -8; x <= 8; x += 4) {
      world.box(x, 5, 34, x, 8, 34, C.darkIron);
    }
    world.box(-9, 9, 33, 9, 9, 36, C.roofDark[0]);
    world.set(-9, 10, 34, C.lampGlow, T_GLOW); world.set(9, 10, 34, C.lampGlow, T_GLOW);
    // waiting room
    building(-16, 1, 33, 5, 5, 5, { wall: C.plaster[1], chimneys: 1 });
    lampPost(-11, 1, 37); lampPost(11, 1, 37);
  }
  // westgate halt (small shelter on ring, NW)
  {
    const a = 210 * Math.PI / 180;
    const hx = Math.cos(a) * 36.5, hz = Math.sin(a) * 36.5;
    world.box(Math.round(hx) - 3, 6, Math.round(hz) - 1, Math.round(hx) + 3, 6, Math.round(hz) + 1, C.cobble[2]);
    world.box(Math.round(hx) - 3, 7, Math.round(hz) - 1, Math.round(hx) + 3, 8, Math.round(hz) - 1, C.wood[1]);
    world.set(Math.round(hx), 9, Math.round(hz), C.lampGlow, T_GLOW);
  }

  // ---------------------------------------------------------- MARSHALLING YARD (Cinderbank freight end)
  // The freight line arrives at yardEnd (-84,7,26). rails.js lays the instanced
  // sleeper/rail voxels for the stub tracks + throat fan using the `yard` spec
  // below; this section builds the supporting deck (fill over ground, piers over
  // void), water crane, coal stage, brick sheds, turntable pit and semaphore
  // masts, and exposes anchors.signals / anchors.parkedSpots for animation.
  // NB: placed last so the rng stream of every earlier structure is untouched.
  const yard = {
    stubZ: [17, 20, 23, 26],   // the 4 parallel stub tracks
    stubX0: -88,               // east (throat) end of each stub
    stubX1: -106,              // west end (buffers at bufferX)
    throatFrom: [-84.5, 25.5], // fan point, just past the existing buffer stop
    throatToX: -88,
    bufferX: -107,
  };
  {
    const X0 = -109, X1 = -82, Z0 = 11, Z1 = 28; // yard deck footprint
    const stoneCol = new THREE.Color(0x6e675e);  // matches rails.js pier stone
    const voidCols = [];

    // topmost existing voxel in a column (island surface / freight pad), or null
    function topOfColumn(x, z) {
      for (let y = 4; y >= -40; y--) if (world.get(x, y, z)) return y;
      return null;
    }
    // hard rule: never deck a column with nothing beneath - fill down to the
    // island where there is ground, otherwise mark it void and pier it below.
    for (let x = X0; x <= X1; x++) {
      for (let z = Z0; z <= Z1; z++) {
        if (world.get(x, 4, z)) continue; // existing freight pad / viaduct pier top: untouched
        const g = topOfColumn(x, z);
        if (g !== null && g >= -8) {
          for (let y = g + 1; y <= 4; y++)
            if (!world.get(x, y, z)) world.set(x, y, z, y >= 3 ? pick(rng, C.dirt) : pick(rng, C.rock));
        } else {
          voidCols.push([x, z]);
        }
        if (!world.get(x, 5, z)) world.set(x, 5, z, pick(rng, C.cobble)); // deck layer, matches rail deck height
      }
    }
    // piers under void columns (deck-on-piers over the void, viaduct style)
    const pitC = [-97, 14];
    for (const [x, z] of voidCols) {
      if (((x - X0) % 3 !== 0) || ((z - Z0) % 3 !== 0)) continue;
      if (Math.hypot(x - pitC[0], z - pitC[1]) < 4.5) continue; // keep the turntable pit clear
      for (let y = 4; y >= -16; y--) if (!world.get(x, y, z)) world.set(x, y, z, stoneCol);
    }

    // ---- turntable pit + static bridge girder set at a slight angle ----
    {
      const [tx, tz] = pitC;
      for (let x = tx - 3; x <= tx + 3; x++)
        for (let z = tz - 3; z <= tz + 3; z++) {
          const d = Math.hypot(x - tx, z - tz);
          if (d <= 2.3) world.map.delete(x + ',5,' + z); // dig the pit through the deck
          if (d <= 2.6) {
            if (!world.get(x, 3, z)) world.set(x, 3, z, C.rockDeep[0]);
            if (!world.get(x, 4, z)) world.set(x, 4, z, C.rockDeep[1]);
          }
        }
      world.set(tx, 4, tz, C.darkIron); // center bearing
      for (let i = -2; i <= 2; i++) {   // bridge girder, slight angle across the pit
        world.set(tx + i, 5, tz + Math.round(i * 0.35), C.wood[1]);
      }
    }

    // ---- water crane (column + copper tank, boom reaching over stub 26) ----
    world.box(-90, 6, 28, -90, 10, 28, C.darkIron);
    world.cylinder(-90, 11, 28, 1.0, 1.5, C.copper[0]);
    world.set(-90, 11, 27, C.iron[0]);
    world.set(-90, 11, 26, C.copper[1]); // spout over the track

    // ---- coal stage (hopper over stub 26, between the parked-spot cars) ----
    world.box(-97, 6, 28, -97, 10, 28, C.darkIron);
    world.set(-97, 11, 28, C.iron[0]);
    world.set(-97, 11, 27, C.iron[0]);
    world.set(-97, 11, 26, C.iron[0]);
    world.box(-98, 12, 26, -96, 14, 28, 0x26262a); // coal
    world.box(-98, 15, 26, -96, 15, 28, C.darkIron);

    // ---- brick sheds (eaves kept clear of the stub-17 car envelope) ----
    building(-107, 6, 11, 7, 4, 5, { wall: C.brick[0], roofStyle: 'pitch', roofCol: C.roofDark[0], chimneys: 1 });
    building(-93, 6, 11, 6, 4, 4, { wall: C.brick[1], roofStyle: 'pitch', roofCol: C.rustRoof[0], chimneys: 0 });

    // ---- semaphore signal masts (arms are runtime groups; parent animates pivot) ----
    function semaphore(x, z) {
      world.box(x, 6, z, x, 10, z, C.darkIron);
      world.set(x, 11, z, C.darkIron); // head block
      world.set(x, 9, z, C.lampGlow, T_GLOW);
      const pivot = new THREE.Group();
      pivot.position.set(x + 0.5, 11.7, z + 0.5);
      const arm = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 0.28, 0.14),
        new THREE.MeshLambertMaterial({ color: 0x9a3430 })
      );
      arm.position.set(1.2, 0, 0); // extends +x from the pivot; rotate pivot.z to clear
      arm.castShadow = true;
      pivot.add(arm);
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.28, 0.16),
        new THREE.MeshLambertMaterial({ color: 0xe8e2d0 })
      );
      stripe.position.set(2.15, 0, 0);
      pivot.add(stripe);
      world.scene.add(pivot);
      anchors.signals.push({ pivot });
    }
    semaphore(-86, 28);
    semaphore(-104, 28);

    // ---- yard lamps ----
    lampPost(-100, 6, 28);
    lampPost(-86, 6, 16);

    // ---- parked-car spots on the stubs (car origin sits at rail-top height) ----
    for (const z of yard.stubZ) {
      for (const x of [-93, -101]) {
        anchors.parkedSpots.push({ pos: new THREE.Vector3(x, 6.45, z), yaw: -Math.PI / 2 });
      }
    }
  }

  // ---------------------------------------------------------- street graph (pedestrians)
  const nodes = [];
  const nodeIndex = new Map();
  function addNode(x, z) {
    const k = x + ',' + z;
    if (nodeIndex.has(k)) return nodeIndex.get(k);
    const n = { x, z, edges: [] };
    nodes.push(n);
    nodeIndex.set(k, nodes.length - 1);
    return nodes.length - 1;
  }
  for (const gx of gridLines) {
    for (const gz of gridLines) {
      if (Math.sqrt(gx * gx + gz * gz) < 38) addNode(gx, gz);
    }
  }
  addNode(0, 0); // plaza center
  addNode(8, 12); // fountain
  addNode(-13, 35); // station
  addNode(13, 35);
  // connect near-collinear nodes
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j];
      const dx = Math.abs(a.x - b.x), dz = Math.abs(a.z - b.z);
      const sameLine = (dx === 0 && Math.abs(a.z - b.z) <= 13) || (dz === 0 && Math.abs(a.x - b.x) <= 13);
      const near = dx <= 13 && dz <= 13;
      if (sameLine || (near && dx + dz <= 14 && (dx === 0 || dz === 0 || Math.abs(dx - dz) <= 2))) {
        a.edges.push(j); b.edges.push(i);
      }
    }
  }

  // ---------------------------------------------------------- result
  return {
    anchors,
    islands,
    docks,
    streets: { nodes },
    rail: {
      ringPoints: ringPts,
      ringRadius: RING_R,
      railY: RAIL_Y,
      junction,
      bridgePoints: bridgePts,
      freightPoints: freightPts,
      stations: [
        { name: 'Civic Reach Station', angle: 90 },
        { name: 'Westgate Halt', angle: 210 },
      ],
      yardEnd: new THREE.Vector3(-84, RAIL_Y, 26),
    },
    plaza: new THREE.Vector3(0, 0, 0),
    mainIsland: main,
    yard, // marshalling-yard spec consumed by rails.js (stub tracks + buffers)
  };
}