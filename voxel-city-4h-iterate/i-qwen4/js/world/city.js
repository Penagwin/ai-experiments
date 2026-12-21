// city.js — the voxel city on the island top: street grid, buildings with
// lit/dark window batches, central plaza + landmark tower, rim parks,
// street trees and lamps. Static geometry; only emissive intensities animate.
import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { makeRng, clamp, lerp, VoxelBatch } from '../util.js';

export function createCity(ctx) {
  const { scene, config, trackCurve } = ctx;
  const rng = makeRng(config.seed + 33);
  const city = config.city;
  const R = config.cityRadius;          // 74
  const BLOCK = city.block;             // 12
  const group = new THREE.Group();
  group.name = 'city';
  scene.add(group);

  // Track clearance samples (xz only).
  const trackPts = [];
  for (let i = 0; i < 300; i++) {
    const p = trackCurve.getPointAt(i / 300);
    trackPts.push(p.x, p.z);
  }
  function distToTrack(x, z) {
    let best = Infinity;
    for (let i = 0; i < trackPts.length; i += 2) {
      const dx = trackPts[i] - x, dz = trackPts[i + 1] - z;
      const d = dx * dx + dz * dz;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  }
  function dLine(v) {
    const m = ((v % BLOCK) + BLOCK) % BLOCK;
    return Math.min(m, BLOCK - m);
  }

  // ------------------------------------------------------------- palettes
  const WALLS = [0x8a8f98, 0x9aa0a8, 0x767c86, 0xb0a48e, 0x6e7680, 0x9c8f76];
  const GLASS = [0x3f6e8e, 0x46789a, 0x37627f];
  const ROOF_DARK = 0x3a3f46;
  const TRUNK = 0x5d4128;
  const LEAVES = [0x3f7d3a, 0x4f9447, 0x356e33, 0x5da24f];

  const buildings = new VoxelBatch({ jitter: 0.05 });
  const winLit = new VoxelBatch({ jitter: 0.12 });
  const winDark = new VoxelBatch({ jitter: 0.05 });
  const greens = new VoxelBatch({ jitter: 0.09 });   // grass patches, trunks, leaves
  const poles = new VoxelBatch({ jitter: 0.0 });
  const glows = new VoxelBatch({ jitter: 0.0 });     // lamp heads + plaza bands
  const billboards = new VoxelBatch({ jitter: 0.0 });
  const beaconPts = [];

  // ------------------------------------------------------- ground + roads
  const groundGeo = new THREE.CylinderGeometry(R + 0.5, R + 2.0, 0.3, 48);
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x474d57, roughness: 0.95 });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.position.y = 0.17; // top at 0.32, bottom at 0.02 (above grass y=0)
  ground.receiveShadow = true;
  ground.name = 'city-ground';
  group.add(ground);

  const plazaGeo = new THREE.CylinderGeometry(15, 15.8, 0.44, 32);
  const plazaMat = new THREE.MeshStandardMaterial({ color: 0x9aa0a8, roughness: 0.85 });
  const plaza = new THREE.Mesh(plazaGeo, plazaMat);
  plaza.position.y = 0.24; // top 0.46
  plaza.receiveShadow = true;
  plaza.name = 'plaza';
  group.add(plaza);

  const roadItems = [];
  for (let k = -6; k <= 6; k++) {
    const c = k * BLOCK;
    // road along z at x = c, and along x at z = c
    for (const horiz of [false, true]) {
      const span = Math.sqrt(Math.max(0, (R + 0.5) * (R + 0.5) - c * c));
      for (let s = -span; s <= span; s += 3) {
        const x = horiz ? s : c;
        const z = horiz ? c : s;
        if (Math.hypot(x, z) < 16.5) continue; // plaza covers the middle
        roadItems.push({ x, y: 0.38, z, sx: horiz ? 3.1 : 4, sy: 0.12, sz: horiz ? 4 : 3.1, c: 0x2e3138 });
      }
    }
  }
  const roadMesh = buildFlatBatch(roadItems, { roughness: 0.95 }, 'roads');
  group.add(roadMesh);

  function buildFlatBatch(items, matOpts, name) {
    const mesh = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshStandardMaterial(matOpts),
      items.length
    );
    const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    const p = new THREE.Vector3(), s = new THREE.Vector3(), col = new THREE.Color();
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      p.set(it.x, it.y, it.z); s.set(it.sx, it.sy, it.sz);
      m.compose(p, q, s);
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, col.setHex(it.c));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.name = name;
    return mesh;
  }

  // ------------------------------------------------------------ buildings
  const tallSpots = []; // for billboards later
  function addWindows(x0, y0, z0, w, d, h, litChance) {
    const stepY = 2.7, stepXZ = 2.6;
    const floors = Math.floor((h - 1.6) / stepY);
    if (floors < 1) return;
    for (let f = 0; f < floors; f++) {
      const y = y0 + 1.6 + f * stepY;
      if (y > y0 + h - 0.9) break;
      const nx = Math.max(1, Math.floor((w - 1.0) / stepXZ));
      const nz = Math.max(1, Math.floor((d - 1.0) / stepXZ));
      for (let i = 0; i < nx; i++) {
        const off = (i - (nx - 1) / 2) * stepXZ;
        for (const sgn of [-1, 1]) {
          const lit = rng.chance(litChance) ? winLit : winDark;
          lit.add(x0 + off, y, z0 + sgn * (d / 2 + 0.05), 0xffffff, 0.95, 1.05, 0.1);
          const lit2 = rng.chance(litChance) ? winLit : winDark;
          lit2.add(x0 + sgn * (w / 2 + 0.05), y, z0 + off, 0xffffff, 0.1, 1.05, 0.95);
        }
      }
      if (nz > nx) {
        for (let i = 0; i < nz - nx; i++) {
          const off = (i - (nz - nx - 1) / 2) * stepXZ;
          const lit = rng.chance(litChance) ? winLit : winDark;
          lit.add(x0 + off, y, z0 + (d / 2 + 0.05), 0xffffff, 0.95, 1.05, 0.1);
        }
      }
    }
  }

  function addBuilding(cx, cz, lotW, lotD) {
    const r = Math.hypot(cx, cz);
    const t = clamp((r - 18) / (R - 20), 0, 1);
    let h = lerp(33, 8, Math.pow(t, 0.85)) * rng.range(0.7, 1.25);
    h = clamp(h, 6, 38);
    const glassy = rng.chance(0.28) && h > 14;
    const baseCol = glassy
      ? rng.pick(GLASS)
      : rng.pick(WALLS);
    const nTiers = h > 24 ? rng.int(2, 3) : (h > 12 ? rng.int(1, 2) : 1);
    let w = lotW, d = lotD;
    let y = 0.32;
    let remaining = h;
    for (let ti = 0; ti < nTiers; ti++) {
      const th = ti === nTiers - 1 ? remaining : remaining * rng.range(0.45, 0.62);
      remaining -= th;
      buildings.add(cx, y + th / 2, cz, ti === 0 ? baseCol : shade(baseCol, ti % 2 ? 0.92 : 1.06), w, th, d);
      // roof lip on setback tiers
      if (ti < nTiers - 1) {
        buildings.add(cx, y + th + 0.12, cz, ROOF_DARK, w + 0.3, 0.24, d + 0.3);
      }
      addWindows(cx, y, cz, w, d, th, glassy ? 0.6 : 0.42);
      y += th;
      w *= rng.range(0.78, 0.9);
      d *= rng.range(0.78, 0.9);
    }
    // rooftop clutter
    const nAC = rng.int(0, 2);
    for (let i = 0; i < nAC; i++) {
      const s = rng.range(0.7, 1.3);
      buildings.add(cx + rng.range(-w / 2, w / 2), y + 0.3 + s * 0.25, cz + rng.range(-d / 2, d / 2),
        0x565c66, s, 0.5 + s * 0.3, s);
    }
    if (h > 22 && rng.chance(0.65)) {
      const ah = rng.range(3, 6.5);
      buildings.add(cx, y + ah / 2, cz, 0x2e3238, 0.16, ah, 0.16);
      beaconPts.push(cx, y + ah + 0.2, cz);
    }
    if (h > 26) tallSpots.push({ x: cx, z: cz, h: y, w, d });
  }

  function shade(hex, f) {
    const c = new THREE.Color(hex);
    c.multiplyScalar(f);
    return c;
  }

  // Fill the grid.
  const parkCells = [];
  for (let i = -6; i <= 6; i++) {
    for (let j = -6; j <= 6; j++) {
      const cx = i * BLOCK + BLOCK / 2;
      const cz = j * BLOCK + BLOCK / 2;
      const r = Math.hypot(cx, cz);
      if (r > R - 3) continue;
      if (r < 20) continue;                       // plaza + landmark
      if (distToTrack(cx, cz) < 13) continue;     // rail corridor
      if (r > 55 && rng.chance(0.5)) {            // rim parks
        parkCells.push({ cx, cz });
        continue;
      }
      if (rng.chance(0.3) && r < 50) {
        // two slim towers on one lot
        addBuilding(cx - 1.7, cz, 2.5, rng.range(4.4, 5.6));
        addBuilding(cx + 1.7, cz, 2.5, rng.range(4.4, 5.6));
      } else {
        addBuilding(cx, cz, rng.range(4.8, 5.6), rng.range(4.8, 5.6));
      }
    }
  }

  // ---------------------------------------------------------------- parks
  for (const park of parkCells) {
    greens.add(park.cx, 0.38, park.cz, 0x4f8a44, 7.6, 0.12, 7.6);
    const n = rng.int(3, 5);
    for (let i = 0; i < n; i++) {
      let tx = 0, tz = 0, ok = false;
      for (let a = 0; a < 8 && !ok; a++) {
        tx = park.cx + rng.range(-1.8, 1.8);
        tz = park.cz + rng.range(-1.8, 1.8);
        ok = distToTrack(tx, tz) > 4.5;
      }
      if (ok) addTree(tx, tz, 0.44, rng.range(0.85, 1.2));
    }
    // bench
    greens.add(park.cx + 2.4, 0.72, park.cz - 2.4, 0x6b4a32, 1.4, 0.16, 0.5);
  }

  // ---------------------------------------------------------------- trees
  function addTree(x, z, baseY, scale = 1) {
    const th = rng.range(1.6, 2.6) * scale;
    greens.add(x, baseY + th / 2, z, TRUNK, 0.5 * scale, th, 0.5 * scale);
    const lw = rng.range(2.0, 3.0) * scale;
    const leaf = rng.pick(LEAVES);
    greens.add(x, baseY + th + lw * 0.3, z, leaf, lw, lw * 0.72, lw);
    if (rng.chance(0.6)) {
      greens.add(x, baseY + th + lw * 0.72, z, shade(leaf, 1.1), lw * 0.55, lw * 0.45, lw * 0.55);
    }
  }

  // plaza ring trees (inner ring on the plaza slab, outer ring on the ground)
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2 + 0.13;
    addTree(Math.cos(a) * 12.8, Math.sin(a) * 12.8, 0.46, 0.9);
  }
  let outerPlaced = 0, guard = 0;
  while (outerPlaced < 16 && guard++ < 400) {
    const a = rng.range(0, Math.PI * 2);
    const x = Math.cos(a) * 17.6, z = Math.sin(a) * 17.6;
    if (dLine(x) < 2.4 || dLine(z) < 2.4) continue;
    if (distToTrack(x, z) < 4) continue;
    addTree(x, z, 0.32, 1.0);
    outerPlaced++;
  }

  // ---------------------------------------------------------- landmark ---
  (function landmark() {
    const y0 = 0.46;
    buildings.add(0, y0 + 2, 0, 0xb8bec6, 9, 4, 9);
    buildings.add(0, y0 + 4.2, 0, ROOF_DARK, 9.6, 0.4, 9.6);
    buildings.add(0, y0 + 4 + 7, 0, 0x8f959e, 6.5, 14, 6.5);
    addWindows(0, y0 + 4, 0, 6.5, 6.5, 14, 0.7);
    buildings.add(0, y0 + 18.3, 0, ROOF_DARK, 7, 0.35, 7);
    buildings.add(0, y0 + 18.5 + 5.5, 0, 0xa8aeb6, 4.5, 11, 4.5);
    addWindows(0, y0 + 18.5, 0, 4.5, 4.5, 11, 0.75);
    buildings.add(0, y0 + 29.8, 0, ROOF_DARK, 5, 0.35, 5);
    buildings.add(0, y0 + 30 + 2.5, 0, 0x9aa0a8, 2.8, 5, 2.8);
    buildings.add(0, y0 + 35 + 3.5, 0, 0x2e3238, 0.7, 7, 0.7);
    beaconPts.push(0, y0 + 42.3, 0);
    // glow bands around the shafts
    for (const [bw, by] of [[6.7, y0 + 8], [6.7, y0 + 14], [4.7, y0 + 22], [4.7, y0 + 26]]) {
      glows.add(0, by, 0, 0xffd9a0, bw, 0.22, bw);
    }
  })();

  // --------------------------------------------------------- street lamps
  const glowItems = [];
  for (let k = -6; k <= 6; k++) {
    const c = k * BLOCK;
    for (const horiz of [false, true]) {
      let side = rng.chance(0.5) ? 1 : -1;
      const span = Math.sqrt(Math.max(0, (R - 2) * (R - 2) - c * c));
      for (let s = -span; s <= span; s += city.lampSpacing) {
        side = -side;
        const off = side * 2.45;
        const x = horiz ? s : c + off;
        const z = horiz ? c + off : s;
        const r = Math.hypot(x, z);
        if (r < 17 || r > R - 1.5) continue;
        const along = horiz ? x : z;
        if (dLine(along) < 2.6) continue;
        if (distToTrack(x, z) < 3.5) continue;
        poles.add(x, 0.32 + 1.65, z, 0x2e3238, 0.18, 3.3, 0.18);
        const ax = horiz ? 0 : -side * 0.45;
        const az = horiz ? -side * 0.45 : 0;
        poles.add(x + ax, 0.32 + 3.25, z + az, 0x2e3238, horiz ? 0.14 : 0.9, 0.14, horiz ? 0.9 : 0.14);
        const hx = x + ax * 1.6, hz = z + az * 1.6;
        glows.add(hx, 0.32 + 3.1, hz, 0xffd9a0, 0.5, 0.16, 0.5);
      }
    }
  }

  // ----------------------------------------------------------- billboards
  tallSpots.sort((a, b) => b.h - a.h);
  const BB_COLORS = [0x37e0ff, 0xff4fa3, 0xffc466];
  for (let i = 0; i < Math.min(3, tallSpots.length); i++) {
    const s = tallSpots[i];
    const dirX = s.x === 0 ? 1 : -Math.sign(s.x);
    const dirZ = s.z === 0 ? 1 : -Math.sign(s.z);
    const useX = Math.abs(s.x) > Math.abs(s.z);
    const bx = s.x + (useX ? dirX * (s.w / 2 + 0.25) : 0);
    const bz = s.z + (useX ? 0 : dirZ * (s.d / 2 + 0.25));
    const by = Math.min(s.h - 3, 20) + rng.range(0, 4);
    buildings.add(bx, by, bz, 0x22262c, useX ? 0.3 : 3.8, 2.3, useX ? 3.8 : 0.3);
    billboards.add(
      bx + (useX ? dirX * 0.2 : 0), by, bz + (useX ? 0 : dirZ * 0.2),
      BB_COLORS[i], useX ? 0.1 : 3.4, 1.9, useX ? 3.4 : 0.1
    );
  }

  // ------------------------------------------------------------ materials
  const winLitMat = new THREE.MeshStandardMaterial({
    color: 0x2a3644, roughness: 0.3, metalness: 0.5,
    emissive: 0xffd9a0, emissiveIntensity: 0.05,
  });
  const winDarkMat = new THREE.MeshStandardMaterial({ color: 0x1c222b, roughness: 0.25, metalness: 0.6 });
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0xffd9a0, toneMapped: false, transparent: true, opacity: 0.05,
  });
  const bbMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff2a1e, toneMapped: false });

  const buildingMesh = buildings.build({ name: 'buildings', castShadow: true, receiveShadow: true });
  group.add(buildingMesh);
  const winLitMesh = winLit.build({ name: 'win-lit', material: winLitMat, castShadow: false, receiveShadow: false });
  group.add(winLitMesh);

  // a few dozen windows flicker slowly at night so the city feels inhabited
  const flickRng = makeRng(config.seed + 555);
  const flickBase = winLitMesh.instanceColor.array.slice();
  const flickIdx = [];
  for (let i = 0; i < Math.min(64, winLitMesh.count); i++) {
    flickIdx.push(flickRng.int(0, winLitMesh.count - 1));
  }
  let flickCursor = 0;
  let flickT = 0;
  const flickCol = new THREE.Color();
  group.add(winDark.build({ name: 'win-dark', material: winDarkMat, castShadow: false, receiveShadow: false }));
  group.add(greens.build({ name: 'greens', castShadow: true, receiveShadow: true }));
  group.add(poles.build({ name: 'lamp-poles', castShadow: false, receiveShadow: false }));
  const glowMesh = glows.build({ name: 'glows', material: glowMat, castShadow: false, receiveShadow: false });
  group.add(glowMesh);
  group.add(billboards.build({ name: 'billboards', material: bbMat, castShadow: false, receiveShadow: false }));

  // beacon tips (blinking aviation lights)
  const beaconMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), beaconMat, beaconPts.length / 3);
  {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    const p = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < beaconPts.length; i += 3) {
      p.set(beaconPts[i], beaconPts[i + 1], beaconPts[i + 2]);
      m.compose(p, q, s);
      beaconMesh.setMatrixAt(i / 3, m);
    }
    beaconMesh.instanceMatrix.needsUpdate = true;
  }
  beaconMesh.frustumCulled = false;
  beaconMesh.name = 'beacons';
  group.add(beaconMesh);

  // --------------------------------------------------------------- update
  function update(dt, elapsed, env) {
    const night = env ? (env.nightFactor ?? 0) : 0;
    winLitMat.emissiveIntensity = lerp(0.05, 1.9, night);
    glowMat.opacity = lerp(0.04, 0.95, night);
    glowMesh.visible = night > 0.03;
    // neon billboards: readable signage by day, full glow at night
    const bbDim = lerp(0.32, 1.0, night);
    bbMat.color.setRGB(bbDim, bbDim, bbDim);
    const blink = Math.pow(Math.max(0, Math.sin(elapsed * 2.0)), 8);
    beaconMat.color.setRGB(0.25 + blink * 1.6, 0.04 + blink * 0.12, 0.03 + blink * 0.08);
    flickT -= dt;
    if (flickT <= 0 && night > 0.15) {
      flickT = 0.45;
      for (let k = 0; k < 3; k++) {
        const idx = flickIdx[flickCursor++ % flickIdx.length];
        const f = flickRng.range(0.2, 1.0);
        flickCol.setRGB(
          flickBase[idx * 3] * f,
          flickBase[idx * 3 + 1] * f,
          flickBase[idx * 3 + 2] * f,
        );
        winLitMesh.setColorAt(idx, flickCol);
      }
      winLitMesh.instanceColor.needsUpdate = true;
    }
  }

  function dispose() {
    scene.remove(group);
    group.traverse((o) => {
      if (o.isMesh || o.isInstancedMesh) {
        o.geometry.dispose();
        if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
        else o.material.dispose();
      }
    });
  }

  return { update, dispose };
}