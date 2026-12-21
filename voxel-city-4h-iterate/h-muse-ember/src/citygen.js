// src/citygen.js — main island city, satellite islands, bridges, ferris wheel,
// windmills, crane, tunnel hill and waterfalls. See .brief-city.md.
import * as THREE from 'three';
import { makeRng, clamp, lerp, stdMat, box, cyl, canvasTexture, VoxelBatch } from './util.js';

const PALETTE = [0xe8dcc3, 0xb5654a, 0xd9c29a, 0x71808f, 0x4f8a8b, 0xa9a294, 0xcbb7a0, 0x9c6b52, 0xd8cfc0, 0x7d9b76];
const ROOFS = [0x4a4f57, 0x6e4a3a, 0x3f4a52, 0x7a5a44];
const GREENS = [0x5f9e4b, 0x6cab56, 0x548c43, 0x79b45f]; // desaturated foliage, picked per tree
const TRIMS = [0xf2ead8, 0x8a8f96, 0xd8cdb4];
const LIT_WARM = [0xffc978, 0xffb36b, 0xffe3a1, 0xffd27a];
const LIT_COOL = [0xbfe3ff, 0xd9f2ff, 0xaedcff];
const GLASS = [0xaec6d8, 0x9fb8c8, 0xc4d6de, 0x8fb0c4];
const FLOWERS = [0xe94f6d, 0xf2c14e, 0x9b6dd6, 0xffffff, 0xf28bb4, 0xff7a45];

// Distance (XZ) from a point to the train rounded-rect centreline:
// half=40, cornerR=18, corner centres (+-22,+-22).
function trackDist(x, z) {
  const ax = Math.abs(x), az = Math.abs(z);
  let d = Math.hypot(Math.max(ax - 22, 0), az - 40); // N/S straights
  d = Math.min(d, Math.hypot(ax - 40, Math.max(az - 22, 0))); // E/W straights
  const dx = ax - 22, dz = az - 22;
  if (dx >= 0 && dz >= 0) d = Math.min(d, Math.abs(Math.hypot(dx, dz) - 18)); // corner arcs
  return d;
}

export function createCity() {
  const rng = makeRng(987123);
  const pick = (arr) => arr[Math.floor(rng() * arr.length) % arr.length];
  const group = new THREE.Group();
  group.name = 'city';

  const opaqueMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.1 });
  const opaque = new VoxelBatch(opaqueMat);
  const glass = new VoxelBatch(glassMat);

  const litWindows = []; // {x,y,z,sx,sy,sz,color} -> instanced basic (windowMat)
  const lampHeads = [];  // {x,y,z,sx,sy,sz,color} -> instanced basic (lampMat)
  const beaconPositions = [];

  const B = (x, y, z, sx, sy, sz, color, ry = 0) => opaque.add(x, y, z, sx, sy, sz, color, ry);
  const G = (x, y, z, sx, sy, sz, color, ry = 0) => glass.add(x, y, z, sx, sy, sz, color, ry);

  // Beam between two points (local coords of a parent group), box length along Y.
  function beam(a, b, w, color, parent) {
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const m = box(w, len, w, color);
    m.position.copy(a).addScaledVector(dir, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    parent.add(m);
    return m;
  }

  // ---------- road / exclusion geometry ----------
  const roadRects = []; // {x0,x1,z0,z1}
  const addRoadRect = (x0, x1, z0, z1) => roadRects.push({ x0, x1, z0, z1 });
  for (const c of [-17, 0, 17]) {
    addRoadRect(c - 2.6, c + 2.6, -34, 34);
    addRoadRect(-34, 34, c - 2.6, c + 2.6);
  }
  for (const H of [19.5, 30.5]) {
    addRoadRect(-H - 3, H + 3, H - 3, H + 3); addRoadRect(-H - 3, H + 3, -H - 3, -H + 3);
    addRoadRect(H - 3, H + 3, -H + 3, H - 3); addRoadRect(-H - 3, -H + 3, -H + 3, H - 3);
  }
  const rectOverlap = (x0, x1, z0, z1, r, pad = 0) =>
    x0 < r.x1 + pad && x1 > r.x0 - pad && z0 < r.z1 + pad && z1 > r.z0 - pad;
  const inRoads = (x0, x1, z0, z1, pad = 0) => roadRects.some((r) => rectOverlap(x0, x1, z0, z1, r, pad));
  const STATION = { x0: -19, x1: 19, z0: 33.5, z1: 42 };
  const HILL = { x0: -17, x1: 17, z0: -47, z1: -34 };
  const CRANE_PLOT = { x0: -27.6, x1: -22.4, z0: 22.4, z1: 27.6 };

  // ---------- main island: top plate (per quadrant, corners cut) + skirt ----------
  const GRASS = 0x5da24a, DIRT = 0x9c8266, ROCKG = 0xa2988a, DARKROCK = 0x7c7468;
  function mainLayer(cx0, half, yC, h, color, cut) {
    // One strata layer. If cut, per-quadrant L boxes leaving |x|>32,|z|>32 corners off.
    if (!cut || half <= 32) { B(0, yC, 0, half * 2, h, half * 2, color); return; }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      B(sx * half / 2, yC, sz * 16, half, h, 32, color);              // x 0..half, z 0..32
      B(sx * 16, yC, sz * (32 + (half - 32) / 2), 32, h, half - 32, color); // x 0..32, z 32..half
    }
    void cx0;
  }
  mainLayer(0, 48, -0.5, 1, GRASS, true);
  mainLayer(0, 46, -1.5, 3, DIRT, true);
  mainLayer(0, 43, -4, 2, ROCKG, true);
  mainLayer(0, 38, -7, 4, DARKROCK, true);
  mainLayer(0, 31, -10.5, 3, 0x6e675c, false);
  mainLayer(0, 23, -13.5, 3, 0x8f8474, false);
  mainLayer(0, 15, -16.5, 3, 0x817768, false);
  mainLayer(0, 8, -18.8, 2.6, 0x756c61, false);
  B(0, -20.2, 0, 3.2, 1.6, 3.2, 0x6e675c, Math.PI / 4); // point ~y=-20
  // Slight voxel jitter along island edges + along the cut diagonals.
  for (let t = -46; t <= 46; t += 3.7) {
    if (Math.abs(t) > 32) continue;
    for (const s of [-1, 1]) {
      B(t + (rng() - 0.5), -0.35, s * 47.6, 1.4, 0.7, 1.2, pick([GRASS, ROCKG, DIRT]));
      B(s * 47.6, -0.35, t + (rng() - 0.5), 1.2, 0.7, 1.4, pick([GRASS, 0x8a8d90, DIRT]));
    }
  }
  // Jitter along the stepped corner-cut edges (plate exists for z<=32 resp. x<=32).
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const bridgeCorner = (sx > 0 && sz > 0) || (sx < 0 && sz < 0); // SE / NW bridge spits cross here
    for (let t = 34; t <= 47; t += 3.2) {
      if (bridgeCorner && t < 38) continue;
      B(sx * t, -0.35, sz * 31.6, 1.4, 0.7, 1.2, pick([GRASS, ROCKG]));
      B(sx * 31.6, -0.35, sz * t, 1.2, 0.7, 1.4, pick([GRASS, ROCKG]));
    }
  }

  // ---------- roads, sidewalks, rings, dashes, plaza, promenade ----------
  const ASPH = 0x30343a, ASPH2 = 0x343942, SIDE = 0xb9b3a4, DASH = 0xd8d2bd;
  for (const c of [-17, 0, 17]) {
    for (const s of [-1, 1]) {
      B(c, 0.035, s * 22, 5.2, 0.07, 24, ASPH);            // avenue (stops at plaza |z|=10)
      B(s * 22, 0.035, c, 24, 0.07, 5.2, ASPH);
      for (const o of [-3.25, 3.25]) {
        B(c + o, 0.07, s * 22, 1.3, 0.14, 24, SIDE);       // avenue sidewalks
        B(s * 22, 0.10, c + o, 24, 0.14, 1.3, SIDE);
      }
    }
    // centre dashes, skipping plaza / crossings where possible
    for (let t = -33; t <= 33; t += 4) {
      const at = Math.abs(t);
      if (at < 11 || Math.abs(at - 17) < 3.4 || Math.abs(at - 19.5) < 3.4 || Math.abs(at - 30.5) < 3.4) continue;
      B(c, 0.115, t, 0.35, 0.05, 2, DASH);
      B(t, 0.145, c, 2, 0.05, 0.35, DASH);
    }
  }
  for (const H of [19.5, 30.5]) {
    B(0, 0.055, -H, (H + 3) * 2, 0.11, 6, ASPH2); B(0, 0.055, H, (H + 3) * 2, 0.11, 6, ASPH2);
    B(-H, 0.055, 0, 6, 0.11, (H - 3) * 2, ASPH2); B(H, 0.055, 0, 6, 0.11, (H - 3) * 2, ASPH2);
    for (const s of [-1, 1]) for (const off of [3.7, -3.7]) {
      const hh = H + off;
      B(0, 0.13, s * hh, Math.abs(hh) * 2 + (off > 0 ? 2.8 : 0), 0.14, 1.4, SIDE); // N/S ring sidewalks
      B(s * hh, 0.16, 0, 1.4, 0.14, Math.abs(hh) * 2 - 2.8, SIDE);                  // E/W ring sidewalks
    }
  }
  // Promenade paving in front of the station (only paving allowed in that box).
  B(0, 0.04, 37.75, 38, 0.08, 8.5, 0xcabfa8);
  // Plaza octagon (radius ~9.6, stone paving) + darker underlay.
  const plazaUnder = cyl(10.3, 10.3, 0.08, 0x8f8570, { seg: 8, y: 0.04, cast: false });
  const plaza = cyl(9.6, 9.6, 0.14, 0xbfb49c, { seg: 8, y: 0.07, cast: false });
  group.add(plazaUnder, plaza);
  const octInside = (x, z) => { // regular-octagon test, vertices on axes, R=9.6
    const ap = 9.6 * Math.cos(Math.PI / 8);
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 8 + k * Math.PI / 4;
      if (Math.abs(x * Math.cos(a) + z * Math.sin(a)) > ap) return false;
    }
    return true;
  };

  // ---------- windows helper ----------
  function windowsOnFace(cx, cz, w, d, topY, face, firstY = 2.4) {
    // face: '+z','-z','+x','-x'; firstY is absolute (gy+offset for satellite buildings)
    const along = (face === '+z' || face === '-z') ? w : d;
    const n = Math.max(1, Math.floor((along - 1.4) / 1.6));
    for (let y = firstY; y < topY - 0.9; y += 2.7) {
      for (let i = 0; i < n; i++) {
        const off = -((n - 1) * 1.6) / 2 + i * 1.6;
        let wx, wz, sx, sz;
        const proud = 0.14;
        if (face === '+z') { wx = cx + off; wz = cz + d / 2 + proud; sx = 1.0; sz = 0.14; }
        else if (face === '-z') { wx = cx + off; wz = cz - d / 2 - proud; sx = 1.0; sz = 0.14; }
        else if (face === '+x') { wx = cx + w / 2 + proud; wz = cz + off; sx = 0.14; sz = 1.0; }
        else { wx = cx - w / 2 - proud; wz = cz + off; sx = 0.14; sz = 1.0; }
        if (rng() < 0.45) {
          const col = rng() < 0.72 ? pick(LIT_WARM) : pick(LIT_COOL);
          litWindows.push({ x: wx, y, z: wz, sx, sy: 1.25, sz, color: col });
        } else {
          G(wx, y, wz, sx, 1.25, sz, pick(GLASS));
        }
      }
    }
  }

  // ---------- buildings ----------
  const buildingRects = [];
  const HERO_SPOTS = [];
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4;
    HERO_SPOTS.push([Math.cos(a) * 9.8, Math.sin(a) * 9.8]);
  }
  function rectDistToPoint(x0, x1, z0, z1, px, pz) {
    const dx = Math.max(x0 - px, 0, px - x1), dz = Math.max(z0 - pz, 0, pz - z1);
    return Math.hypot(dx, dz);
  }
  function buildingClear(x, z, w, d) {
    const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2;
    if (x1 > 33.2 || x0 < -33.2 || z1 > 33.2 || z0 < -33.2) return false;
    for (const px of [x0, x, x1]) for (const pz of [z0, z, z1]) if (trackDist(px, pz) < 4.3) return false;
    if (inRoads(x0, x1, z0, z1, 0.03)) return false;
    // plaza octagon: sample corners + edge midpoints must be outside
    for (const [px, pz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1], [x, z0], [x, z1], [x0, z], [x1, z]])
      if (octInside(px, pz)) return false;
    if (rectOverlap(x0, x1, z0, z1, { x0: 7.2, x1: 11.8, z0: 7.2, z1: 11.8 }, 0.9)) return false; // fountain
    if (rectOverlap(x0, x1, z0, z1, CRANE_PLOT, 0.3)) return false;
    if (rectOverlap(x0, x1, z0, z1, STATION, 0)) return false;
    if (rectOverlap(x0, x1, z0, z1, HILL, 0)) return false;
    if (Math.hypot(x + 30, z + 30) < 8) return false; // cable pylon A
    for (const [hx, hz] of HERO_SPOTS) if (rectDistToPoint(x0, x1, z0, z1, hx, hz) < 1.15) return false;
    for (const r of buildingRects) if (rectOverlap(x0, x1, z0, z1, r, 0.12)) return false;
    return true;
  }

  const mainBuildings = []; // {x,z,w,d,h,faces,clutter:[{x,z,r}],tier} for rooftop gardens
  function addBuilding(x, z, w, d, h, faces) {
    const col = pick(PALETTE), roof = pick(ROOFS), trim = pick(TRIMS);
    const rec = { x, z, w, d, h, faces: [...faces], clutter: [], tier: null };
    mainBuildings.push(rec);
    B(x, h / 2, z, w, h, d, col);
    // trim bands between window floors
    for (let y = 3.75; y < h - 0.6; y += 2.7) B(x, y, z, w + 0.18, 0.28, d + 0.18, trim);
    // setback tier on tall buildings
    let topForWindows = h;
    if (h > 17) {
      const tw = w * 0.72, td = d * 0.72, th = Math.min(6, h * 0.28);
      rec.tier = { w: tw, d: td, topY: h + th + 0.4 };
      B(x, h + th / 2, z, tw, th, td, col);
      B(x, h + th + 0.2, z, tw + 0.35, 0.4, td + 0.35, roof);
      topForWindows = h + th;
    }
    // parapet + roof slab
    B(x, h + 0.1, z, w - 0.7, 0.2, d - 0.7, roof);
    B(x, h + 0.35, z + d / 2 - 0.12, w + 0.15, 0.7, 0.35, col);
    B(x, h + 0.35, z - d / 2 + 0.12, w + 0.15, 0.7, 0.35, col);
    B(x + w / 2 - 0.12, h + 0.35, z, 0.35, 0.7, d + 0.15, col);
    B(x - w / 2 + 0.12, h + 0.35, z, 0.35, 0.7, d + 0.15, col);
    for (const f of faces) windowsOnFace(x, z, w, d, Math.min(topForWindows, h + 0.01), f);
    // rooftop clutter
    const r = rng();
    if (r < 0.28) { // rooftop box
      const bx2 = x + (rng() - 0.5) * (w - 3), bz2 = z + (rng() - 0.5) * (d - 3);
      rec.clutter.push({ x: bx2, z: bz2, r: 1.35, top: h + 1.4 });
      B(bx2, h + 0.8, bz2, 1.8, 1.2, 1.8, pick([0x9a9486, 0x7d7668]));
    } else if (r < 0.44) { // water tower: legs + tank + stepped cap
      const tx = x + (rng() - 0.5) * (w - 3.4), tz = z + (rng() - 0.5) * (d - 3.4);
      rec.clutter.push({ x: tx, z: tz, r: 1.6, top: h + 3.9 });
      for (const ox of [-0.7, 0.7]) for (const oz of [-0.7, 0.7]) B(tx + ox, h + 1.0, tz + oz, 0.22, 2.0, 0.22, 0x5a4632);
      B(tx, h + 2.7, tz, 2.0, 1.5, 2.0, 0x8a6a4a);
      B(tx, h + 3.65, tz, 1.4, 0.5, 1.4, 0x5a4632);
    } else if (r < 0.58) { // antenna + beacon
      const ax = x + (rng() - 0.5) * (w - 2.5), az = z + (rng() - 0.5) * (d - 2.5), ah = 3 + rng() * 2.5;
      rec.clutter.push({ x: ax, z: az, r: 0.55, top: h + ah });
      B(ax, h + ah / 2, az, 0.18, ah, 0.18, 0x3a3d42);
      beaconPositions.push(new THREE.Vector3(ax, h + ah + 0.2, az));
    }
    // front door / shopfront + awning + balconies on first face
    const f = faces[0];
    const sgn = (f === '+z' || f === '+x') ? 1 : -1;
    const alongZ = (f === '+z' || f === '-z');
    const fOff = (alongZ ? d / 2 : w / 2) + 0.08;
    const fx = alongZ ? x : x + sgn * fOff, fz = alongZ ? z + sgn * fOff : z;
    if (rng() < 0.5) { // shopfront glass + awning
      if (alongZ) G(fx, 1.25, fz, Math.min(w * 0.62, 4.4), 1.7, 0.14, 0xbcd2de);
      else G(fx, 1.25, fz, 0.14, 1.7, Math.min(d * 0.62, 4.4), 0xbcd2de);
      const aw = pick([0xb5524a, 0x3f7d7a, 0xd9a441, 0x5a6e9e]);
      if (alongZ) B(x, 2.25, z + sgn * (d / 2 + 0.55), Math.min(w * 0.7, 4.8), 0.14, 1.1, aw);
      else B(x + sgn * (w / 2 + 0.55), 2.25, z, 1.1, 0.14, Math.min(d * 0.7, 4.8), aw);
    } else {
      if (alongZ) B(fx, 1.15, fz, 1.25, 2.3, 0.16, 0x4a3826);
      else B(fx, 1.15, fz, 0.16, 2.3, 1.25, 0x4a3826);
    }
    if (rng() < 0.4 && h > 7) { // balcony slab + rail on front face, mid floor
      const by = 5.1;
      if (alongZ) {
        B(x, by - 0.75, z + sgn * (d / 2 + 0.45), 2.0, 0.16, 0.9, trim);
        B(x, by - 0.25, z + sgn * (d / 2 + 0.85), 2.0, 0.55, 0.1, 0x3c4046);
      } else {
        B(x + sgn * (w / 2 + 0.45), by - 0.75, z, 0.9, 0.16, 2.0, trim);
        B(x + sgn * (w / 2 + 0.85), by - 0.25, z, 0.1, 0.55, 2.0, 0x3c4046);
      }
    }
    buildingRects.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
  }

  function buildingHeight(big) {
    const r = rng();
    if (big && r < 0.12) return 32 + rng() * 6;
    if (r < 0.35) return 16 + rng() * 14;
    return 5 + rng() * 9;
  }
  let mainBuildingCount = 0;
  // Inner-quadrant blocks (between central avenues and the x/z=+-17 avenues).
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const cands = [
      [sx * 10.6, sz * 10.6, 5.0, 5.0], // quadrant corner
      [sx * 11.3, sz * 5.2, 4.8, 4.8],  // side strips
      [sx * 5.2, sz * 11.3, 4.8, 4.8],
    ];
    for (const [cx, cz, w, d] of cands) {
      const jx = cx + (rng() - 0.5) * 0.24, jz = cz + (rng() - 0.5) * 0.24;
      if (!buildingClear(jx, jz, w, d)) continue;
      const faces = [];
      faces.push(sx * (w) >= 0 && Math.abs(cx) >= Math.abs(cz) ? (sx > 0 ? '+x' : '-x') : (sz > 0 ? '+z' : '-z'));
      if (faces[0] === '+x' || faces[0] === '-x') faces.push(sz > 0 ? '+z' : '-z'); else faces.push(sx > 0 ? '+x' : '-x');
      let hh2 = buildingHeight(true);
      if (Math.hypot(jx + 26.8, jz - 23.2) < 21) hh2 = Math.min(hh2, 20); // keep crane slew sweep clear
      addBuilding(jx, jz, w, d, hh2, faces);
      mainBuildingCount++;
    }
  }
  // Between-rings strips: band centres at |coord|=25 (roads occupy 22.5..27.5 in the other axis).
  const stripIntervals = [5.5, 11.3, 23.4]; // along-axis centres between the avenues
  const sides = [
    { axis: 'z', fixed: -25, faces: ['-z', '+z'] }, { axis: 'z', fixed: 25, faces: ['+z', '-z'] },
    { axis: 'x', fixed: 25, faces: ['+x', '-x'] }, { axis: 'x', fixed: -25, faces: ['-x', '+x'] },
  ];
  for (const side of sides) {
    for (const c of stripIntervals) {
      const along = c + (rng() - 0.5) * 0.24;
      for (const s of [-1, 1]) {
        const p = s * along;
        const w = side.axis === 'z' ? 5.4 : 4.9, d = side.axis === 'z' ? 4.9 : 5.4;
        const bx = side.axis === 'z' ? p : side.fixed, bz = side.axis === 'z' ? side.fixed : p;
        if (!buildingClear(bx, bz, w, d)) continue;
        let hh3 = buildingHeight(false);
        if (Math.hypot(bx + 26.8, bz - 23.2) < 21) hh3 = Math.min(hh3, 20); // keep crane slew sweep clear
        addBuilding(bx, bz, w, d, hh3, side.faces);
        mainBuildingCount++;
      }
    }
  }

  // ---------- central tower ----------
  const tower = new THREE.Group(); group.add(tower);
  B(0, 1.5, 0, 13, 3, 13, 0xb0a58e); // podium
  B(0, 0.4, 8.5, 6, 0.8, 4, 0x8f8570); // south entrance step/platform
  const tiers = [
    { w: 11, y0: 3, y1: 21 }, { w: 9.4, y0: 21, y1: 35 }, { w: 7.6, y0: 35, y1: 44 },
  ];
  for (const t of tiers) {
    B(0, (t.y0 + t.y1) / 2, 0, t.w, t.y1 - t.y0, t.w, 0xdccdb2);
    for (let y = t.y0 + 3.2; y < t.y1 - 0.8; y += 4.2) B(0, y, 0, t.w + 0.22, 0.3, t.w + 0.22, 0xf2ead8);
    for (const f of ['+z', '-z', '+x', '-x']) {
      const along = t.w, n = Math.max(2, Math.floor((along - 1.6) / 1.7));
      for (let y = t.y0 + 2.2; y < t.y1 - 0.9; y += 2.7) for (let i = 0; i < n; i++) {
        const off = -((n - 1) * 1.7) / 2 + i * 1.7, proud = 0.14;
        let wx, wz, sx, sz;
        if (f === '+z') { wx = off; wz = t.w / 2 + proud; sx = 1.05; sz = 0.14; }
        else if (f === '-z') { wx = off; wz = -t.w / 2 - proud; sx = 1.05; sz = 0.14; }
        else if (f === '+x') { wx = t.w / 2 + proud; wz = off; sx = 0.14; sz = 1.05; }
        else { wx = -t.w / 2 - proud; wz = off; sx = 0.14; sz = 1.05; }
        if (rng() < 0.5) litWindows.push({ x: wx, y, z: wz, sx, sy: 1.3, sz, color: rng() < 0.8 ? pick(LIT_WARM) : pick(LIT_COOL) });
        else G(wx, y, wz, sx, 1.3, sz, pick(GLASS));
      }
    }
  }
  B(0, 22.5, 0, 10.2, 1.2, 10.2, 0xb0a58e); // setback slabs
  B(0, 36.5, 0, 8.6, 1.2, 8.6, 0xb0a58e);
  B(0, 45.2, 0, 8.8, 2.6, 8.8, 0x8f8570); // crown
  for (const f of ['+z', '-z', '+x', '-x']) { // warm crown band (lit)
    for (let i = -2; i <= 2; i++) {
      const off = i * 1.7, proud = 4.4 + 0.14, wy = 45.2;
      if (f === '+z') litWindows.push({ x: off, y: wy, z: proud, sx: 1.2, sy: 1.1, sz: 0.14, color: 0xffd9a0 });
      if (f === '-z') litWindows.push({ x: off, y: wy, z: -proud, sx: 1.2, sy: 1.1, sz: 0.14, color: 0xffd9a0 });
      if (f === '+x') litWindows.push({ x: proud, y: wy, z: off, sx: 0.14, sy: 1.1, sz: 1.2, color: 0xffd9a0 });
      if (f === '-x') litWindows.push({ x: -proud, y: wy, z: off, sx: 0.14, sy: 1.1, sz: 1.2, color: 0xffd9a0 });
    }
  }
  B(0, 47.2, 0, 5.5, 1.4, 5.5, 0x6e6759); // crown cap
  B(0, 49.8, 0, 0.35, 4.2, 0.35, 0x3a3d42); // antenna to ~52
  B(0, 3.2, 5.62, 3.4, 4.4, 0.16, 0x2e4a5a); // south entrance glass
  B(0, 5.6, 6.3, 5.2, 0.3, 1.6, 0x8f8570); // entrance canopy
  beaconPositions.push(new THREE.Vector3(0, 52, 0));
  for (const cx of [-4.4, 4.4]) for (const cz of [-4.4, 4.4])
    beaconPositions.push(new THREE.Vector3(cx, 46.8, cz));

  // Clock on the tower south face (tier-3 face at z=+3.8).
  let clockHands = null;
  {
    const faceTex = canvasTexture(256, 256, (g, w, h) => {
      g.fillStyle = '#f4ecd8'; g.beginPath(); g.arc(128, 128, 126, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#2e2a24'; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 118, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#2e2a24'; g.strokeStyle = '#2e2a24'; g.lineWidth = 7;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2, big = i % 3 === 0;
        g.lineWidth = big ? 9 : 4;
        g.beginPath();
        g.moveTo(128 + Math.sin(a) * (big ? 86 : 96), 128 - Math.cos(a) * (big ? 86 : 96));
        g.lineTo(128 + Math.sin(a) * 108, 128 - Math.cos(a) * 108); g.stroke();
      }
      g.font = 'bold 34px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('12', 128, 38); g.fillText('3', 218, 130); g.fillText('6', 128, 220); g.fillText('9', 38, 130);
    });
    const rim = cyl(1.75, 1.75, 0.35, 0x4a4238, { seg: 24, rx: Math.PI / 2 });
    rim.position.set(0, 39.6, 3.95); tower.add(rim);
    const face = new THREE.Mesh(new THREE.CircleGeometry(1.58, 32),
      new THREE.MeshBasicMaterial({ map: faceTex }));
    face.position.set(0, 39.6, 4.16); face.castShadow = false; tower.add(face);
    const hour = new THREE.Group(); hour.position.set(0, 39.6, 4.24); tower.add(hour);
    const hh = box(0.17, 0.95, 0.05, 0x2e2a24, { cast: false }); hh.position.y = 0.36; hour.add(hh);
    const minute = new THREE.Group(); minute.position.set(0, 39.6, 4.31); tower.add(minute);
    const mh = box(0.12, 1.35, 0.05, 0x2e2a24, { cast: false }); mh.position.y = 0.55; minute.add(mh);
    clockHands = { hour, minute };
  }

  // Fountain basin near (9.5, 0, 9.5).
  const fountainPos = new THREE.Vector3(9.5, 0, 9.5);
  {
    const fg = new THREE.Group(); fg.position.copy(fountainPos); group.add(fg);
    const basin = cyl(2.3, 2.55, 0.7, 0xa99f88, { seg: 12, y: 0.35 }); fg.add(basin);
    // Open ring (no cap) so the water surface inside stays visible from above.
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 0.25, 12, 1, true), stdMat(0xbfb49c, { rough: 0.9 }));
    rim.position.y = 0.78; rim.castShadow = true; rim.receiveShadow = true; fg.add(rim);
    const water = cyl(1.95, 1.95, 0.14, 0x3a7ca5, { seg: 12, y: 0.72, rough: 0.15, cast: false }); fg.add(water);
    const pillar = cyl(0.32, 0.5, 1.5, 0xa99f88, { seg: 8, y: 0.9 }); fg.add(pillar);
    const bowl = cyl(0.95, 0.45, 0.35, 0xbfb49c, { seg: 10, y: 1.75 }); fg.add(bowl);
  }

  // ---------- tunnel hill (north, over the z=-40 straight) ----------
  // Bore kept completely empty x[-15.5,15.5] y[15,21.6] z[-42.6,-37.4] (kept wider: z[-44,-36]).
  {
    const rock = 0x9a8f7d, rock2 = 0x8d8271, stone = 0xa89a86; // warm rock strata (hill only)
    const portalTrim = 0xc9bda6;
    // side walls north & south of the bore, stepped inward with height
    B(0, 4, -45.5, 33, 8, 3, rock); B(0, 4, -35, 33, 8, 2, rock);
    B(0, 12, -45.3, 31, 8, 2.6, rock2); B(0, 12, -35.2, 31, 8, 1.8, rock2);
    B(0, 18.8, -45, 29.5, 5.6, 2, rock); B(0, 18.8, -35.4, 29.5, 5.6, 1.4, rock2);
    // roof shell above y=21.6 + stepped hill top
    B(0, 22.8, -40.5, 33, 2.4, 13, rock2);
    B(0, 25.5, -40.5, 28, 3, 11, rock);
    B(0, 28.2, -40.5, 22, 2.4, 8.6, rock2);
    B(0, 30.6, -40.5, 15, 2.4, 6, 0x5da24a); // grassy summit cap (thicker), top y=31.8
    for (let i = 0; i < 22; i++) { // slope jitter rocks / grass tufts
      const sx2 = (rng() - 0.5) * 30, sideS = rng() < 0.5 ? -1 : 1;
      const lvl = rng();
      const yy = lvl < 0.5 ? 24 + rng() * 2 : 27 + rng() * 2;
      B(sx2, yy, -40.5 + sideS * (4.6 + rng() * 1.2), 1.4, 1.1, 1.2, rng() < 0.6 ? rock : GRASS, rng() * 0.8);
    }
    // Rocky outcrops jutting from the north (-z) and south (+z) faces; z stays outside the bore band.
    for (const [ox, oy, oz, os, oc] of [
      [-11, 12, -47.1, 2.0, rock2], [7, 18.5, -46.6, 1.7, rock], [13, 10, -47.2, 1.6, stone],
      [-8, 18, -34.1, 1.7, rock], [10, 11, -33.9, 2.0, rock2], [-14, 19, -34.3, 1.5, stone],
    ]) B(ox, oy, oz, os, os * 0.85, 1.7, oc, (ox % 3) * 0.12);
    // portal faces at x=+-16.2: pillars beside an opening z[-44,-36] (>=5.2 wide),
    // tall from y=16.2 to 21.6 (5.4), lintel above.
    for (const sx of [-1, 1]) {
      const px = sx * 16.2;
      B(px, 8, -45, 1.2, 16, 2, stone); B(px, 8, -35, 1.2, 16, 2, stone);          // lower pillars z[-46,-44],[-36,-34]
      B(px, 18.8, -45, 1.2, 5.6, 2, stone); B(px, 18.8, -35, 1.2, 5.6, 2, stone);  // pillars beside opening y16..21.6
      B(px, 24, -40, 1.2, 4.8, 12, stone);                                          // lintel y21.6..26.4
      // Lighter architrave framing the opening: lintel (bottom at bore clearance y=21.6) + verticals,
      // proud of the portal face (face at px+sx*0.6) by 0.15. Verticals at z=-44.2/-35.8 stay
      // outside the bore band z[-42.4,-37.6] for y[15,22].
      const trimX = px + sx * 0.6 + sx * 0.15;
      B(trimX, 22.15, -40, 0.3, 1.1, 9.4, portalTrim);                            // lintel architrave y21.6..22.7
      B(trimX, 10.8, -44.2, 0.3, 21.6, 0.9, portalTrim); B(trimX, 10.8, -35.8, 0.3, 21.6, 0.9, portalTrim); // verticals
      B(px + sx * 0.3, 22.6, -40, 1.8, 1.7, 1.6, rock2);                           // keystone
      B(px, 3, -46.6, 1.6, 6, 0.9, stone); B(px, 3, -33.4, 1.6, 6, 0.9, stone);     // corner stones
      // Two warm lamp boxes flanking each portal at y~19, on the pillars (z=-45/-35, outside bore band).
      for (const lz of [-45, -35]) {
        B(trimX, 19, lz, 0.3, 0.65, 0.4, 0x3c4046);                               // dark fixture housing
        lampHeads.push({ x: trimX + sx * 0.3, y: 19, z: lz, sx: 0.35, sy: 0.5, sz: 0.55, color: 0xffd9a0 });
      }
    }
  }

  // ---------- cable pylon A (-30,0,-30 -> y22) ----------
  {
    for (let i = 0; i < 8; i++) {
      const s = lerp(3.2, 1.4, i / 7);
      B(-30, 1.4 + i * 2.75, -30, s, 2.75, s, i % 2 ? 0x8a8d90 : 0x9a958a);
    }
    B(-30, 0.5, -30, 4.4, 1, 4.4, 0x8f8570);
    B(-30, 20.6, -30, 4.4, 0.6, 0.7, 0x4a4238); B(-30, 20.6, -30, 0.7, 0.6, 4.4, 0x4a4238);
    beaconPositions.push(new THREE.Vector3(-30, 22.3, -30));
  }

  // ---------- construction plot + crane at (-25,0,25) ----------
  let craneSlew, craneTrolley, craneHook;
  {
    const cx = -25, cz = 25, fc = 0xb8b4ac;
    for (const ox of [-2.05, 2.05]) for (const oz of [-2.05, 2.05])
      B(cx + ox, 6, cz + oz, 0.5, 12, 0.5, fc);
    B(cx, 3, cz, 4.6, 0.35, 4.6, fc); B(cx, 6, cz, 4.6, 0.35, 4.6, fc);
    B(cx - 1.1, 9, cz, 2.4, 0.35, 4.6, fc); B(cx, 12, cz - 1.1, 4.6, 0.35, 2.4, fc);
    B(cx, 4.6, cz + 2.38, 4.7, 1.3, 0.14, 0xe86a24); // orange netting strips
    B(cx + 2.38, 7.6, cz, 0.14, 1.3, 4.7, 0xe86a24);
    B(cx, 10.4, cz + 2.38, 4.7, 1.1, 0.14, 0xe86a24);
    for (const ox of [-2.05, 2.05]) for (const oz of [-2.05, 2.05])
      B(cx + ox, 12.7, cz + oz, 0.14, 1.5, 0.14, 0x6e5a44); // rebar
    B(cx + 1.6, 0.6, cz - 1.9, 1.6, 1.2, 1.1, 0x9c8a70); // materials + container bits inside plot
    B(cx - 1.8, 0.5, cz + 1.7, 1.2, 1.0, 1.6, 0x4f7a8a);
    // mast at the plot corner, to y=26
    const mx = -26.8, mz = 23.2;
    B(mx, 13, mz, 0.95, 26, 0.95, 0xe8a33d);
    for (let y = 3; y <= 24; y += 3.4) B(mx, y, mz, 1.35, 0.3, 1.35, 0xc47f24);
    beaconPositions.push(new THREE.Vector3(mx, 26.8, mz));
    // slew group at the mast top
    const slew = new THREE.Group(); slew.position.set(mx, 26, mz); slew.rotation.y = 0.65; group.add(slew);
    const turn = box(2.1, 0.8, 2.1, 0xc47f24); turn.position.y = 0.2; slew.add(turn);
    const cab = box(1.5, 1.5, 1.4, 0xe8dcc3); cab.position.set(1.0, 1.1, 0.85); slew.add(cab);
    const cabGlass = box(1.3, 0.8, 0.1, 0x9fb8c8, { rough: 0.25 }); cabGlass.position.set(1.0, 1.35, 1.58); slew.add(cabGlass);
    const jib = box(17, 0.45, 0.45, 0xe8a33d); jib.position.set(8.5, 0.55, 0); slew.add(jib);
    const jibTop = box(17, 0.3, 0.3, 0xe8a33d); jibTop.position.set(8.5, 1.35, 0); slew.add(jibTop);
    for (let i = 1; i <= 5; i++) { const v = box(0.18, 0.9, 0.18, 0xc47f24); v.position.set(i * 3.1, 0.95, 0); slew.add(v); }
    const cjib = box(5.2, 0.4, 0.4, 0xe8a33d); cjib.position.set(-2.6, 0.55, 0); slew.add(cjib);
    const cwt = box(1.6, 2.1, 1.8, 0x8a8d90); cwt.position.set(-5.0, -0.4, 0); slew.add(cwt);
    beam(new THREE.Vector3(0, 3.1, 0), new THREE.Vector3(16.2, 1.1, 0), 0.12, 0x3a3d42, slew);
    beam(new THREE.Vector3(0, 3.1, 0), new THREE.Vector3(-4.8, 0.9, 0), 0.12, 0x3a3d42, slew);
    const apex = box(0.5, 3.4, 0.5, 0xe8a33d); apex.position.set(0, 1.8, 0); slew.add(apex);
    const trolley = new THREE.Group(); trolley.position.set(11, 0.35, 0); slew.add(trolley);
    const tb = box(0.95, 0.5, 0.95, 0x3c4046); trolley.add(tb);
    const hook = new THREE.Group(); hook.position.set(0, -0.2, 0); trolley.add(hook);
    const cable = cyl(0.055, 0.055, 4.0, 0x2c2e33, { seg: 6, cast: false }); cable.position.y = -2.1; hook.add(cable);
    const block = box(0.42, 0.6, 0.32, 0xc47f24); block.position.y = -4.35; hook.add(block);
    const loadBeam = box(3.4, 0.35, 0.42, 0x7d8a96); loadBeam.position.y = -4.85; hook.add(loadBeam);
    craneSlew = slew; craneTrolley = trolley; craneHook = hook;
  }

  // ---------- trees (batch), hero trees, lamps, benches, flowers ----------
  function addTreeBatch(x, z, gy, s = 1) {
    const th = (1.5 + rng() * 0.5) * s;
    B(x, gy + th / 2, z, 0.42 * s, th, 0.42 * s, 0x6e5138);
    const foliageCol = pick(GREENS); // one seeded green per tree, varied across trees
    const n = 2 + Math.floor(rng() * 2); // 2-3 foliage cubes
    for (let i = 0; i < n; i++) {
      const fs = (1.7 + rng() * 0.9) * s * (i === 0 ? 1.15 : 0.85);
      B(x + (rng() - 0.5) * 1.1 * s, gy + th + 0.7 * s + i * 0.85 * s, z + (rng() - 0.5) * 1.1 * s,
        fs, fs * 0.85, fs, foliageCol);
    }
  }
  function treeClearMain(x, z) {
    if (Math.abs(x) > 46.5 || Math.abs(z) > 46.5) return false;
    if (Math.abs(x) > 32 && Math.abs(z) > 32) return false; // cut corners
    if (trackDist(x, z) < 5.2) return false;
    if (inRoads(x - 0.9, x + 0.9, z - 0.9, z + 0.9, 0.4)) return false;
    if (octInside(x, z)) return false;
    if (Math.hypot(x, z) < 11.8) return false;
    if (rectOverlap(x - 1, x + 1, z - 1, z + 1, STATION, 0.5)) return false;
    if (rectOverlap(x - 1, x + 1, z - 1, z + 1, HILL, 0.5)) return false;
    if (rectOverlap(x - 1, x + 1, z - 1, z + 1, CRANE_PLOT, 0.8)) return false;
    if (Math.hypot(x + 30, z + 30) < 3.2) return false;
    if (Math.hypot(x - 9.5, z - 9.5) < 3.6) return false; // fountain
    for (const r of buildingRects) if (rectOverlap(x - 1, x + 1, z - 1, z + 1, r, 0.7)) return false;
    for (const [hx, hz] of HERO_SPOTS) if (Math.hypot(x - hx, z - hz) < 2.2) return false;
    return true;
  }
  // Lamps first (trees then avoid them).
  const lampPts = [];
  function lampClear(x, z) {
    if (Math.abs(x) > 45 || Math.abs(z) > 45) return false;
    if (octInside(x * 1.15, z * 1.15) || Math.hypot(x, z) < 11) return false;
    if (rectOverlap(x - 0.4, x + 0.4, z - 0.4, z + 0.4, STATION, 0)) return false;
    if (rectOverlap(x - 0.4, x + 0.4, z - 0.4, z + 0.4, HILL, 0)) return false;
    if (Math.hypot(x + 30, z + 30) < 3) return false;
    if (trackDist(x, z) < 4.4) return false;
    for (const r of buildingRects) if (rectOverlap(x - 0.3, x + 0.3, z - 0.3, z + 0.3, r, 0.4)) return false;
    return true;
  }
  function addLamp(x, z, gy, dx = 0, dz = 0) {
    B(x, gy + 1.7, z, 0.2, 3.4, 0.2, 0x3c4046);
    if (dx) B(x + dx * 0.55, gy + 3.38, z, 1.1, 0.14, 0.14, 0x3c4046); // arm toward the road
    if (dz) B(x, gy + 3.38, z + dz * 0.55, 0.14, 0.14, 1.1, 0x3c4046);
    lampHeads.push({ x: x + dx * 1.05, y: gy + 3.5, z: z + dz * 1.05, sx: 0.55, sy: 0.28, sz: 0.55, color: 0xffd9a0 });
    lampPts.push([x, z]);
  }
  for (const c of [-17, 0, 17]) {
    let i = 0;
    for (let t = -32; t <= 32; t += 8, i++) {
      const s = i % 2 ? 1 : -1;
      if (Math.abs(t) > 10 && lampClear(c + s * 3.5, t)) addLamp(c + s * 3.5, t, 0, -s, 0);
      if (Math.abs(t) > 10 && lampClear(t, c - s * 3.5)) addLamp(t, c - s * 3.5, 0, 0, s);
    }
  }
  for (const H of [19.5, 30.5]) for (const s of [-1, 1]) {
    const pts = [[s * (H + 4.2), s * (H + 4.2)], [0, s * (H + 4.2)], [s * (H + 4.2), 0], [s * (H + 4.2), -s * (H + 4.2)]];
    for (const [lx, lz] of pts) if (lampClear(lx, lz)) {
      const dx = Math.abs(lx) >= Math.abs(lz) ? -Math.sign(lx) : 0;
      const dz = dx ? 0 : -Math.sign(lz);
      addLamp(lx, lz, 0, dx, dz);
    }
  }
  // Batch trees on the main island (~55 by rejection sampling).
  let mainTrees = 0;
  for (let attempt = 0; attempt < 4000 && mainTrees < 55; attempt++) {
    const x = (rng() * 2 - 1) * 46, z = (rng() * 2 - 1) * 46;
    if (!treeClearMain(x, z)) continue;
    if (lampPts.some(([lx, lz]) => Math.hypot(x - lx, z - lz) < 1.4)) continue;
    addTreeBatch(x, z, 0, 0.9 + rng() * 0.5);
    mainTrees++;
  }
  // Hill-top + upper-slope trees (7 small, above/outside the bore): summit cap top y=31.8,
  // the y=29.4 ledge beside the summit, and the y=24 north/south ledges of the roof shell.
  addTreeBatch(-6, -40.5, 31.8, 0.85); addTreeBatch(5, -41, 31.8, 0.8); addTreeBatch(0, -39.5, 31.8, 0.7);
  addTreeBatch(-9.3, -40.8, 29.4, 0.75); addTreeBatch(9.3, -39.8, 29.4, 0.75);
  addTreeBatch(-8, -46.5, 24, 0.7); addTreeBatch(8, -34.5, 24, 0.7);
  // Hero trees near the plaza: Groups with a foliage pivot for sway.
  const swayTrees = [];
  {
    let phase = 0;
    for (const [hx, hz] of HERO_SPOTS) {
      B(hx, 0.3, hz, 1.5, 0.6, 1.5, 0x9a958a); // planter
      const g = new THREE.Group(); g.position.set(hx, 0, hz); group.add(g);
      const trunk = cyl(0.2, 0.32, 2.5, 0x6e4f30, { seg: 7 }); trunk.position.y = 1.55; g.add(trunk);
      const foliage = new THREE.Group(); foliage.position.y = 2.6; g.add(foliage);
      const f1 = box(2.2, 1.9, 2.2, pick(GREENS), { flat: true }); f1.position.y = 0.85; foliage.add(f1);
      const f2 = box(1.55, 1.3, 1.55, pick(GREENS), { flat: true }); f2.position.set(0.75, 1.95, 0.3); foliage.add(f2);
      const f3 = box(1.35, 1.2, 1.35, pick(GREENS), { flat: true }); f3.position.set(-0.8, 1.75, -0.4); foliage.add(f3);
      swayTrees.push({ foliage, phase: (phase += 1.37) });
    }
  }
  // Benches around the plaza (facing it) + by the fountain.
  function bench(x, z, ryFace, gy = 0) {
    const dx = Math.sin(ryFace), dz = Math.cos(ryFace);
    B(x, gy + 0.52, z, 2.1, 0.16, 0.62, 0x8a6a4a, ryFace);
    B(x + dx * 0.32, gy + 0.95, z + dz * 0.32, 2.1, 0.55, 0.12, 0x7a5c40, ryFace);
    B(x - 0.8 * Math.cos(ryFace), gy + 0.26, z + 0.8 * Math.sin(ryFace), 0.14, 0.52, 0.5, 0x3c4046, ryFace);
    B(x + 0.8 * Math.cos(ryFace), gy + 0.26, z - 0.8 * Math.sin(ryFace), 0.14, 0.52, 0.5, 0x3c4046, ryFace);
  }
  // Benches in the clear grass between the plaza and the inner-quadrant buildings,
  // back outward, seat facing the plaza centre.
  for (const [bx, bz] of [[6, 4.5], [-6, 4.5], [6, -4.5], [-6, -4.5]]) {
    if (buildingRects.some((r) => rectDistToPoint(r.x0, r.x1, r.z0, r.z1, bx, bz) < 1.2)) continue;
    if (HERO_SPOTS.some(([hx, hz]) => Math.hypot(bx - hx, bz - hz) < 2)) continue;
    const a = Math.atan2(bz, bx);
    bench(bx, bz, Math.PI / 2 - a, 0); // backrest offset = radial outward
  }
  bench(12.9, 9.5, -Math.PI / 2, 0); // by the fountain, facing it

  // ---------- bridges + landing spits ----------
  function spit(cx, cz, dirx, dirz, steps) {
    for (let i = 0; i < steps; i++) {
      const px = cx + dirx * i * 2.4, pz = cz + dirz * i * 2.4;
      const s = 6.5 - i * 0.55;
      B(px, -0.6, pz, s, 1.2, s, i % 2 ? GRASS : ROCKG, rng() * 0.5);
      B(px, -2.4, pz, s * 0.68, 2.4, s * 0.68, DARKROCK, rng() * 0.5);
    }
  }
  spit(33.5, 33.5, Math.SQRT1_2, Math.SQRT1_2, 6); // from the SE plate corner to bridge start (44,44)
  spit(-33, -33, -0.85, -0.53, 5);                  // toward bridge NW start (-44,-38)
  function addBridge(ax, ay, az, bx, by, bz) {
    const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz);
    const ry = -Math.atan2(dz, dx);
    const pxn = -dz / len, pzn = dx / len; // perpendicular in XZ
    const n = Math.ceil(len / 3);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const x = lerp(ax, bx, t), z = lerp(az, bz, t), y = lerp(ay, by, t);
      const segLen = len / n + 0.4;
      B(x, y - 0.35, z, segLen, 0.7, 4.25, i % 2 ? 0xb5ab9c : 0xaea294, ry); // deck ~15% narrower
      for (const s of [-1, 1])
        B(x + pxn * s * 1.95, y + 0.35, z + pzn * s * 1.95, segLen, 0.9, 0.5, 0xa2988a, ry);
    }
    for (const t of [0.35, 0.68]) { // piers: tapered, pointed ends, ~12 below deck
      const x = lerp(ax, bx, t), z = lerp(az, bz, t), y = lerp(ay, by, t);
      B(x, y - 0.9, z, 5.6, 0.8, 4.6, 0xa2988a, ry); // pier cap
      for (let j = 0; j < 6; j++) {
        const f = j / 5, s = lerp(4.3, 1.1, f * f * 0.7 + f * 0.3);
        B(x, y - 2.2 - j * 1.85, z, s, 1.9, s * 0.78, j % 2 ? 0xa2988a : 0x7c7468, ry);
      }
      B(x, y - 13.4, z, 1.3, 1.8, 1.3, 0x7c7468, ry + Math.PI / 4); // pointed tip
    }
    // landing steps
    B(ax, ay - 0.25, az, 6, 0.5, 6, 0xb5ab9c, ry);
    B(bx, by - 0.25, bz, 6, 0.5, 6, 0xb5ab9c, ry);
  }
  addBridge(44, 0, 44, 82, -2, 74);       // main -> SE
  addBridge(-44, -1, -38, -74, -4, -58);  // main -> NW

  // ---------- satellite island helper ----------
  function satellite(cx, cz, topY, w, d, taper) {
    B(cx, topY - 0.5, cz, w, 1, d, GRASS);
    const layers = [
      [0.92, 2, DIRT], [0.82, 3, ROCKG], [0.68, 2.5, DARKROCK], [0.52, 2, 0x6e675c],
      [0.34, 2, 0x8f8474],
    ];
    let yy = topY - 1;
    for (const [f, h, col] of layers) {
      B(cx, yy - h / 2, cz, w * f, h, d * f, col, (rng() - 0.5) * 0.06);
      yy -= h;
    }
    const tipY = topY - taper, rem = Math.max(2, yy - tipY); // stepped point below the last layer
    B(cx, yy - rem * 0.3, cz, 2.6, rem * 0.62, 2.6, 0x817768, Math.PI / 4);
    B(cx, yy - rem * 0.85, cz, 1.2, rem * 0.5, 1.2, 0x756c61, Math.PI / 4);
    for (let i = 0; i < 7; i++) { // underside rocks
      const a = rng() * Math.PI * 2, rr = 0.3 + rng() * 0.35;
      B(cx + Math.cos(a) * w * rr, topY - 3 - rng() * (taper - 6), cz + Math.sin(a) * d * rr,
        1.6 + rng() * 2, 1.4, 1.6 + rng() * 2, pick([DARKROCK, ROCKG, 0x8a8072]), rng() * 3);
    }
  }
  function pathSeries(x0, z0, x1, z1, gy, width = 2) {
    const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz), n = Math.ceil(len / 3);
    const ry = -Math.atan2(dz, dx);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      B(lerp(x0, x1, t), gy + 0.06, lerp(z0, z1, t), len / n + 0.3, 0.12, width, 0xcbbfa4, ry);
    }
  }
  function satelliteTrees(cx, cz, topY, w, d, count, avoid) {
    let placed = 0;
    for (let a = 0; a < count * 40 && placed < count; a++) {
      const x = cx + (rng() * 2 - 1) * (w / 2 - 2.5), z = cz + (rng() * 2 - 1) * (d / 2 - 2.5);
      if (avoid && avoid.some(([ax, az, ar]) => Math.hypot(x - ax, z - az) < ar)) continue;
      addTreeBatch(x, z, topY, 0.9 + rng() * 0.6);
      placed++;
    }
    return placed;
  }

  // ---------- SE island (100,-3,90) 40x32: ferris, lawns, kiosks ----------
  satellite(100, 90, -3, 40, 32, 16);
  {
    B(92, -2.94, 84, 13, 0.12, 8, 0x6db35a); B(110, -2.94, 98, 12, 0.12, 7, 0x68a957); // lawns
    pathSeries(83, 75, 98, 88, -3, 2.4);
    pathSeries(98, 88, 112, 80, -3, 2);
    pathSeries(98, 88, 94, 100, -3, 2);
    const kioskCols = [0xd9764f, 0x4f8a8b, 0xd9a441];
    const kioskPts = [[88, 102], [114, 78], [86, 82]];
    kioskPts.forEach(([kx, kz], i) => {
      B(kx, -3 + 1.3, kz, 3.4, 2.6, 3.4, kioskCols[i]);
      B(kx, -3 + 2.85, kz, 4.4, 0.5, 4.4, ROOFS[i % ROOFS.length]);
      B(kx, -3 + 2.1, kz + 2.1, 3.2, 0.14, 1.1, i === 1 ? 0xb5524a : 0x3f7d7a);
      G(kx, -3 + 1.2, kz + 1.74, 2.2, 1.3, 0.14, 0xbcd2de);
      windowsOnFace(kx, kz, 3.4, 3.4, -3 + 2.6, '-z', -3 + 1.5);
    });
    satelliteTrees(100, 90, -3, 40, 32, 10, [[100, 90, 13], [88, 102, 3.5], [114, 78, 3.5], [86, 82, 3.5]]);
    bench(108, 84, Math.PI / 3, -3); bench(93, 96, -Math.PI / 2, -3);
  }
  // Ferris wheel: centre (100,9,90), R=10, axle along Z.
  let ferrisWheel, ferrisGondolas = [];
  {
    const centre = new THREE.Vector3(100, 9, 90);
    for (const zo of [-1.5, 1.5]) { // A-frame supports to the island top (y=-3)
      beam(new THREE.Vector3(92.5, -3, 90 + zo), new THREE.Vector3(100, 9, 90 + zo), 0.55, 0x8a4a4a, group);
      beam(new THREE.Vector3(107.5, -3, 90 + zo), new THREE.Vector3(100, 9, 90 + zo), 0.55, 0x8a4a4a, group);
      beam(new THREE.Vector3(95.5, 2.5, 90 + zo), new THREE.Vector3(104.5, 2.5, 90 + zo), 0.3, 0x6e3a3a, group);
    }
    const wheel = new THREE.Group(); wheel.position.copy(centre); group.add(wheel);
    const R = 10, SEG = 18;
    const rimLights = [0xff5a5a, 0xffd94f, 0x5ad9ff, 0xff8ad9].map(
      (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false }));
    const rimMat = stdMat(0xc23b3b, { rough: 0.6 });
    for (let i = 0; i < SEG; i++) {
      const a = (i / SEG) * Math.PI * 2;
      const seg = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.4, 0.4), rimMat);
      seg.position.set(Math.cos(a) * R, Math.sin(a) * R, 0);
      seg.rotation.z = a + Math.PI / 2;
      seg.castShadow = true; seg.receiveShadow = true;
      wheel.add(seg);
      const li = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), rimLights[i % 4]);
      li.position.set(Math.cos(a) * R, Math.sin(a) * R, 0.38); li.castShadow = false;
      wheel.add(li);
      const li2 = li.clone(); li2.material = rimLights[(i + 2) % 4]; li2.position.z = -0.38; wheel.add(li2);
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      beam(new THREE.Vector3(0, 0, 0), new THREE.Vector3(Math.cos(a) * R, Math.sin(a) * R, 0), 0.22, 0xd8d2c4, wheel);
    }
    const hub = cyl(0.75, 0.75, 3.8, 0x4a4238, { seg: 10, rx: Math.PI / 2 }); wheel.add(hub);
    const cabinCols = [0xe94f6d, 0xf2c14e, 0x4f8a8b, 0x5a6e9e, 0xd9764f, 0x7db35a];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const pivot = new THREE.Group();
      pivot.position.set(Math.cos(a) * R, Math.sin(a) * R, 0);
      wheel.add(pivot);
      const armL = box(0.16, 0.8, 0.16, 0x4a4238); armL.position.set(-0.35, -0.4, 0); armL.rotation.z = 0.5; pivot.add(armL);
      const armR = box(0.16, 0.8, 0.16, 0x4a4238); armR.position.set(0.35, -0.4, 0); armR.rotation.z = -0.5; pivot.add(armR);
      const col = cabinCols[i % cabinCols.length];
      const cabin = box(1.55, 1.05, 1.25, col); cabin.position.y = -1.25; pivot.add(cabin);
      const cglass = box(1.35, 0.62, 1.32, 0xaec6d8, { rough: 0.25, metal: 0.1 }); cglass.position.y = -1.18; pivot.add(cglass);
      const croof = box(1.8, 0.28, 1.5, 0xf2ead8); croof.position.y = -0.62; pivot.add(croof);
      ferrisGondolas.push(pivot);
    }
    ferrisWheel = wheel;
  }

  // ---------- NW island (-96,-5,-76) 48x36: windmills, pond, paths, cable mast B ----------
  satellite(-96, -76, -5, 48, 36, 17);
  // Spur eastward carrying the cable mast at (-70,-5,-60).
  B(-71, -5.5, -60, 9, 1, 6, GRASS);
  B(-71, -8, -60, 7, 4, 4.6, DARKROCK);
  B(-71, -11.5, -60, 4.5, 3, 3.2, 0x8f8474);
  B(-71, -14.5, -60, 2.2, 3, 2.2, 0x756c61, Math.PI / 4);
  const windmillRotors = [];
  {
    // pond: dark blue inset with a sandy rim, upper-west of the island
    B(-108, -4.92, -88, 15, 0.16, 10, 0xcbbfa4);
    const pond = box(13.5, 0.18, 8.5, 0x24425e, { rough: 0.15, cast: false });
    pond.position.set(-108, -4.88, -88); group.add(pond);
    const mills = [[-82, -66, 14], [-104, -68, 12], [-90, -86, 16]];
    for (const [mx, mz, mh] of mills) {
      const base = -5, layers = 5, lh = mh / layers;
      for (let i = 0; i < layers; i++) {
        const s = lerp(4.4, 2.5, i / (layers - 1));
        B(mx, base + lh * (i + 0.5), mz, s, lh, s, i % 2 ? 0xd8cfc0 : 0xcbb7a0);
      }
      B(mx, base + mh + 0.5, mz, 3.1, 1.0, 3.1, 0x8a5a44); // cap
      B(mx, base + mh + 1.25, mz, 2.0, 0.6, 2.0, 0x6e4a3a);
      B(mx, base + mh + 1.8, mz, 1.0, 0.6, 1.0, 0x5a4632);
      beaconPositions.push(new THREE.Vector3(mx, base + mh + 2.3, mz));
      B(mx, base + 1.1, mz + 1.55, 1.1, 2.2, 0.3, 0x4a3826); // door south
      // rotor group at the top front, facing +Z
      const rotor = new THREE.Group();
      rotor.position.set(mx, base + mh - 0.6, mz + 2.1);
      group.add(rotor);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const blade = box(0.62, 4.5, 0.14, 0xe8dcc3);
        blade.position.set(-Math.sin(a) * 2.45, Math.cos(a) * 2.45, 0);
        blade.rotation.z = a;
        rotor.add(blade);
        const tip = box(0.72, 0.9, 0.16, 0xb5524a);
        tip.position.set(-Math.sin(a) * 4.35, Math.cos(a) * 4.35, 0);
        tip.rotation.z = a;
        rotor.add(tip);
      }
      const hub = cyl(0.42, 0.42, 0.8, 0x4a4238, { seg: 8, rx: Math.PI / 2 }); rotor.add(hub);
      beam(new THREE.Vector3(0, 0, -1.1), new THREE.Vector3(0, 0, 0.2), 0.3, 0x6e5a44, rotor); // shaft to the cap
      windmillRotors.push(rotor);
    }
    // small barn (extra building on the island)
    B(-80, -5 + 1.8, -88, 6, 3.6, 4.6, 0xa98a68);
    B(-80, -5 + 3.9, -88, 6.6, 0.7, 3.4, 0x7a4a38);
    B(-80, -5 + 4.55, -88, 6.6, 0.7, 2.1, 0x6e4232);
    B(-80, -5 + 5.2, -88, 6.6, 0.6, 0.9, 0x5f382a);
    windowsOnFace(-80, -88, 6, 4.6, -5 + 3.6, '+z', -5 + 1.9);
    pathSeries(-75, -59, -84, -67, -5, 2.2);
    pathSeries(-84, -67, -104, -69, -5, 2);
    pathSeries(-84, -67, -108, -84, -5, 2);
    pathSeries(-75, -59, -80, -86, -5, 2);
    satelliteTrees(-96, -76, -5, 48, 36, 12, [[-82, -66, 4], [-104, -68, 4], [-90, -86, 4], [-108, -88, 8], [-80, -88, 4.5]]);
    bench(-103, -80, Math.PI * 0.8, -5);
  }
  // Cable mast B: voxel pylon on the spur, up to y=17.
  {
    for (let i = 0; i < 8; i++) {
      const s = lerp(2.6, 1.2, i / 7);
      B(-70, -5 + 1.4 + i * 2.75, -60, s, 2.75, s, i % 2 ? 0x9a958a : 0x8a8d90);
    }
    B(-70, 15.8, -60, 3.6, 0.55, 0.6, 0x4a4238); B(-70, 15.8, -60, 0.6, 0.55, 3.6, 0x4a4238);
    beaconPositions.push(new THREE.Vector3(-70, 17.3, -60));
  }

  // ---------- NE island (100,-7,-88) 38x30: houses with pitched roofs, gardens ----------
  satellite(100, -88, -7, 38, 30, 15);
  {
    const housePts = [[88, -95], [96, -95], [104, -95], [112, -95], [92, -82], [102, -82], [111, -82]];
    for (const [hx, hz] of housePts) {
      const gy = -7, col = pick(PALETTE);
      B(hx, gy + 1.6, hz, 5.2, 3.2, 4.4, col);
      // stepped pitched roof, ridge along X
      B(hx, gy + 3.5, hz, 5.9, 0.65, 3.7, 0x7a4a38);
      B(hx, gy + 4.15, hz, 5.9, 0.65, 2.5, 0x6e4232);
      B(hx, gy + 4.8, hz, 5.9, 0.65, 1.3, 0x5f382a);
      B(hx + 1.8, gy + 4.4, hz, 0.7, 1.6, 0.7, 0x9a958a); // chimney
      B(hx - 1.9, gy + 1.15, hz + 2.28, 1.15, 2.3, 0.16, 0x4a3826); // door
      windowsOnFace(hx, hz, 5.2, 4.4, gy + 3.2, '+z', gy + 1.7);
      windowsOnFace(hx, hz, 5.2, 4.4, gy + 3.2, '-z', gy + 1.7);
      // garden: flower bed + low fence in front
      B(hx, gy + 0.18, hz + 3.4, 4.6, 0.3, 1.1, 0x6e5136);
      for (let fx = -2; fx <= 2; fx++) B(hx + fx * 1.05, gy + 0.5, hz + 3.4, 0.32, 0.35, 0.32, pick(FLOWERS));
      for (let fx = -2.6; fx <= 2.6; fx += 0.85) B(hx + fx, gy + 0.45, hz + 4.4, 0.14, 0.9, 0.14, 0x8a6a4a);
      B(hx, gy + 0.8, hz + 4.4, 5.4, 0.12, 0.1, 0x8a6a4a);
    }
    pathSeries(84, -88.5, 116, -88.5, -7, 2);
    pathSeries(96, -88.5, 96, -93, -7, 1.8);
    pathSeries(102, -88.5, 102, -93, -7, 1.8);
    satelliteTrees(100, -88, -7, 38, 30, 8, housePts.map(([hx, hz]) => [hx, hz, 4.2]));
  }

  // ---------- waterfalls x3 ----------
  const waterfallMats = [];
  const waterfallDefs = [];
  function waterfall(x, yTop, z, width, height, ry) {
    const seed = Math.floor(rng() * 1e9);
    const tex = canvasTexture(128, 256, (g, w, h) => {
      const r2 = makeRng(seed);
      g.fillStyle = 'rgba(80,150,210,0.9)'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 46; i++) {
        const sx = r2() * w, sw = 1.5 + r2() * 4, y0 = r2() * h, ln = 30 + r2() * 80;
        g.fillStyle = `rgba(255,255,255,${0.35 + r2() * 0.5})`;
        for (const oy of [-h, 0, h]) g.fillRect(sx, y0 + oy, sw, ln);
      }
    });
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    const mat = new THREE.MeshBasicMaterial({
      map: tex, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide, color: 0xd6efff,
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
    m.position.set(x, yTop - height / 2, z);
    m.rotation.y = ry;
    m.castShadow = false; m.receiveShadow = false;
    m.renderOrder = 5;
    group.add(m);
    waterfallMats.push(tex);
    waterfallDefs.push({
      position: new THREE.Vector3(x, yTop - height / 2, z),
      x, y: yTop - height / 2, z, width, height, ry, topY: yTop, bottomY: yTop - height,
    });
    return m;
  }
  // main island south edge (x~20, z=48, y0 -> -34): rock lip blocks either side of the sheet
  B(15.5, 0.3, 47.9, 4.5, 1.4, 1.2, DARKROCK); B(24.5, 0.3, 47.9, 4.5, 1.4, 1.2, DARKROCK);
  B(20, 0.1, 47.2, 5, 0.8, 0.8, 0x8a8072);
  waterfall(20, 0, 48.15, 5.2, 34, 0);
  // NW island west edge (x=-120, top y=-5)
  B(-119.7, -4.6, -80, 1.2, 1.4, 4, DARKROCK); B(-119.7, -4.6, -72, 1.2, 1.4, 4, DARKROCK);
  waterfall(-120.15, -5, -76, 7, 16, -Math.PI / 2);
  // SE island east edge (x=120, top y=-3)
  B(119.7, -2.6, 86, 1.2, 1.4, 4, DARKROCK); B(119.7, -2.6, 94, 1.2, 1.4, 4, DARKROCK);
  waterfall(120.15, -3, 90, 7, 16, Math.PI / 2);

  // ---------- small floating rock islets x6 ----------
  {
    const islets = [
      [-55, -18, 20, true], [58, -22, -30, false], [-40, -26, -72, true],
      [86, -20, 28, true], [-68, -24, 48, false], [28, -28, -78, true],
    ];
    for (const [ix, iy, iz, withTree] of islets) {
      B(ix, iy, iz, 5.5, 1, 5, GRASS);
      B(ix, iy - 1.4, iz, 4.2, 1.8, 3.8, DARKROCK, rng() * 0.4);
      B(ix, iy - 3.2, iz, 2.8, 1.8, 2.5, 0x8f8474, rng() * 0.4);
      B(ix, iy - 4.8, iz, 1.4, 1.6, 1.3, 0x756c61, Math.PI / 4 + rng() * 0.4); // tapered point
      if (withTree) addTreeBatch(ix + 0.6, iz - 0.4, iy + 0.5, 0.85);
    }
  }

  // ---------- flowers (small coloured voxels) ----------
  {
    const flowerSpot = (x, z, gy) => {
      for (let i = 0; i < 5; i++)
        B(x + (rng() - 0.5) * 2.4, gy + 0.22, z + (rng() - 0.5) * 2.4, 0.32, 0.36, 0.32, pick(FLOWERS));
    };
    for (const [fx, fz] of [[6.2, 6.2], [-6.2, 6.2], [6.2, -6.2], [-6.2, -6.2]]) flowerSpot(fx, fz, 0);
    flowerSpot(12.5, 6, 0); flowerSpot(6, 12.5, 0); // SE quadrant is kept clear for the fountain
    let placed = 0;
    for (let a = 0; a < 900 && placed < 42; a++) {
      const mine = rng();
      let x, z, gy;
      if (mine < 0.62) { x = (rng() * 2 - 1) * 46; z = (rng() * 2 - 1) * 46; gy = 0; if (!treeClearMain(x, z)) continue; }
      else if (mine < 0.76) { x = 100 + (rng() * 2 - 1) * 17; z = 90 + (rng() * 2 - 1) * 13; gy = -3; if (Math.hypot(x - 100, z - 90) < 12.5) continue; }
      else if (mine < 0.9) { x = -96 + (rng() * 2 - 1) * 20; z = -76 + (rng() * 2 - 1) * 15; gy = -5; if (Math.hypot(x + 108, z + 88) < 9) continue; }
      else { x = 100 + (rng() * 2 - 1) * 16; z = -88 + (rng() * 2 - 1) * 12; gy = -7; }
      flowerSpot(x, z, gy); placed++;
    }
  }

  // ---------- plaza market stalls, rooftop gardens, flower boxes (static detail) ----------
  // Placed after all existing RNG consumers so no existing geometry shifts.
  // Market stalls: plaza ring is the axial strips between the tower podium
  // (|x|,|z| <= 6.5) and the octagon edge; stalls sit axis-aligned in those
  // strips (centres at r=7.9, canopies clear the podium by >=0.2, all parts
  // within r<=9.3, and >6 from the fountain basin centre at (9.5,9.5)).
  {
    const produceCols = [0xd94f3d, 0xf28c28, 0xf2d13d, 0x7db35a, 0x9b6dd6, 0xf28bb4, 0xe94f6d];
    const woodDark = 0x6e5136;
    function addStall(x, z, ry, accent, seedOff) {
      if (Math.hypot(x, z) > 9.2 || Math.hypot(x - 9.5, z - 9.5) < 4.5) return false;
      const c = Math.cos(ry), s = Math.sin(ry);
      const SB = (lx, y, lz, sx, sy, sz, col) =>
        B(x + lx * c + lz * s, y, z - lx * s + lz * c, sx, sy, sz, col, ry);
      SB(0, 0.64, 0, 2.2, 1.0, 1.0, 0x8a6a4a);              // counter
      SB(0, 1.2, 0, 2.34, 0.12, 1.16, woodDark);             // counter top
      SB(0, 0.86, 0.53, 2.2, 0.3, 0.06, accent);             // front stripe
      for (const px of [-1.05, 1.05]) for (const pz of [-0.68, 0.68])
        SB(px, 1.29, pz, 0.14, 2.3, 0.14, woodDark);        // corner posts
      for (let i = 0; i < 5; i++)                            // striped flat canopy
        SB(-1.12 + i * 0.56, 2.52, 0, 0.58, 0.1, 1.7, i % 2 ? 0xf5efe0 : accent);
      const nGoods = 3 + (seedOff % 3);                      // 3-5 goods on the counter
      for (let i = 0; i < nGoods; i++)
        SB(-0.75 + i * (1.5 / Math.max(1, nGoods - 1)), 1.43, 0.12, 0.34, 0.34, 0.34,
          produceCols[(seedOff + i) % produceCols.length]);
      for (const side of [-1, 1]) {                          // crate + goods each side
        SB(side * 1.52, 0.39, 0.28, 0.68, 0.5, 0.68, 0xb08a5a);
        SB(side * 1.52, 0.69, 0.28, 0.72, 0.1, 0.72, woodDark);
        SB(side * 1.52 - 0.15, 0.87, 0.28, 0.26, 0.26, 0.26, produceCols[(seedOff + side + 3) % produceCols.length]);
        SB(side * 1.52 + 0.16, 0.87, 0.28, 0.26, 0.26, 0.26, produceCols[(seedOff + side + 5) % produceCols.length]);
      }
      return true;
    }
    // [x, z, rotY (front facing out), canopy accent] — south/east/west/north plaza strips.
    const stallDefs = [
      [-2.4, 7.55, 0, 0xc23b3b], [2.4, 7.55, 0, 0x2f8f86],
      [7.55, 2.4, Math.PI / 2, 0xd9a441],
      [-7.55, 2.4, -Math.PI / 2, 0xe07a3f], [-7.55, -2.4, -Math.PI / 2, 0x8e5aa8],
      [2.4, -7.55, Math.PI, 0x5f9e4b],
    ];
    stallDefs.forEach(([sx, sz, ry, accent], i) => addStall(sx, sz, ry, accent, i));
  }

  // Rooftop gardens on 5 mid/high roofs: main roofs (h>=11, no clutter, inside
  // the parapet) first, then setback-tier tops whose recorded clutter stays
  // below the tier slab. Pergolas on the first two main-roof gardens.
  {
    const roofSurfaces = [];
    for (const b of mainBuildings) {
      if (b.tier) {
        const clutterHot = b.clutter.some((cl) => cl.top > b.tier.topY - 0.6 &&
          Math.abs(cl.x - b.x) < b.tier.w / 2 + 0.4 && Math.abs(cl.z - b.z) < b.tier.d / 2 + 0.4);
        if (!clutterHot)
          roofSurfaces.push({ b, topY: b.tier.topY, hw: (b.tier.w + 0.35) / 2 - 0.45, hd: (b.tier.d + 0.35) / 2 - 0.45, kind: 'tier' });
      } else if (b.h >= 11 && !b.clutter.length) {
        roofSurfaces.push({ b, topY: b.h + 0.2, hw: b.w / 2 - 0.75, hd: b.d / 2 - 0.75, kind: 'roof' });
      }
    }
    roofSurfaces.sort((p, q) => (p.kind === q.kind ? q.b.h - p.b.h : p.kind === 'roof' ? -1 : 1));
    function rooftopGarden(surf, withPergola) {
      const { b, topY, hw, hd } = surf, cx = b.x, cz = b.z;
      const slabTop = topY + 0.16;
      B(cx, topY + 0.08, cz, hw * 2, 0.16, hd * 2, 0x74b25e); // green inset slab
      const woodDark = 0x6e5136;
      let pcx = 0, pcz = 0; // pergola centre offset (only when withPergola)
      if (withPergola) {
        pcx = hw * 0.42; pcz = -hd * 0.42;
        for (const ox of [-0.78, 0.78]) for (const oz of [-0.78, 0.78])
          B(cx + pcx + ox, slabTop + 0.9, cz + pcz + oz, 0.13, 1.8, 0.13, woodDark);
        for (const oz of [-0.78, 0.78]) B(cx + pcx, slabTop + 1.74, cz + pcz + oz, 1.9, 0.12, 0.14, woodDark);
        for (let i = 0; i < 5; i++) B(cx + pcx, slabTop + 1.86, cz + pcz - 0.8 + i * 0.4, 1.9, 0.1, 0.26, 0xb08a5a);
      }
      const treeOff = withPergola ? [-hw * 0.45, hd * 0.45] : [-hw * 0.4, -hd * 0.4];
      addTreeBatch(cx + treeOff[0], cz + treeOff[1], slabTop, 0.5); // tiny tree
      const hedgeSpots = [[-0.75, -0.75], [0.75, 0.75], [-0.75, 0.75], [0.75, -0.75], [0, -0.78], [0, 0.78]];
      let hedges = 0;
      for (const [fx, fz] of hedgeSpots) {
        if (hedges >= 3) break;
        const ox = fx * hw, oz = fz * hd;
        if (withPergola && Math.abs(ox - pcx) < 1.2 && Math.abs(oz - pcz) < 1.2) continue;
        if (Math.hypot(ox - treeOff[0], oz - treeOff[1]) < 1.0) continue;
        const hs = 0.62 + rng() * 0.22;
        B(cx + ox, slabTop + hs * 0.42, cz + oz, hs, hs * 0.85, hs, pick(GREENS));
        hedges++;
      }
      for (const [ox, oz] of [[0.8, -0.5], [-0.7, 0.65], [0.2, 0.85]])
        B(cx + treeOff[0] + ox, slabTop + 0.11, cz + treeOff[1] + oz, 0.22, 0.22, 0.22, pick(FLOWERS));
    }
    roofSurfaces.slice(0, 5).forEach((surf, i) => rooftopGarden(surf, i < 2 && surf.kind === 'roof'));
  }

  // Flower boxes under first-floor windows on the +z (south) faces of 3
  // buildings whose entrance face is elsewhere (no door/awning clash here).
  {
    const boxCols = [0xe94f6d, 0xf28bb4, 0xf2c14e, 0x9b6dd6];
    const targets = mainBuildings.filter((b) => b.faces.includes('+z') && b.faces[0] !== '+z').slice(0, 3);
    for (const b of targets) {
      const fz = b.z + b.d / 2;
      B(b.x, 1.48, fz + 0.33, b.w - 1.4, 0.34, 0.6, 0x6e5136); // trough, proud of the face
      const nF = 7, span = b.w - 1.9;
      for (let i = 0; i < nF; i++)
        B(b.x - span / 2 + i * (span / (nF - 1)), 1.79, fz + 0.45, 0.3, 0.28, 0.3, pick(boxCols));
    }
  }

  // ---------- build batches + instanced basic meshes ----------
  group.add(opaque.build({ cast: true, receive: true }));
  group.add(glass.build({ cast: false, receive: true }));

  function instancedBasic(list, material) {
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), material, Math.max(1, list.length));
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    const p = new THREE.Vector3(), s = new THREE.Vector3();
    list.forEach((it, i) => {
      p.set(it.x, it.y, it.z); s.set(it.sx, it.sy, it.sz);
      m4.compose(p, q, s);
      mesh.setMatrixAt(i, m4);
      mesh.setColorAt(i, new THREE.Color(it.color));
    });
    mesh.count = list.length;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.castShadow = false; mesh.receiveShadow = false;
    mesh.frustumCulled = false;
    return mesh;
  }
  const windowMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  group.add(instancedBasic(litWindows, windowMat));
  group.add(instancedBasic(lampHeads, lampMat));
  const beaconList = beaconPositions.map((v) => ({ x: v.x, y: v.y, z: v.z, sx: 0.55, sy: 0.55, sz: 0.55, color: 0xff2a22 }));
  group.add(instancedBasic(beaconList, beaconMat));

  const cableAnchors = {
    a: new THREE.Vector3(-30, 22, -30),
    b: new THREE.Vector3(-70, 17, -60),
  };

  return {
    group, windowMat, lampMat, beaconMat, beaconPositions, swayTrees,
    windmillRotors,
    ferris: { wheel: ferrisWheel, gondolas: ferrisGondolas, centre: new THREE.Vector3(100, 9, 90) },
    crane: { slew: craneSlew, trolley: craneTrolley, hook: craneHook },
    waterfallMats, waterfallDefs, cableAnchors, fountainPos, clockHands,
  };
}
