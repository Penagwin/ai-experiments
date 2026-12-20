import * as THREE from 'three';
import { ISLAND_BY_ID, distanceToTrack, groundAt } from './layout.js';
import {
  BoxMeshBuilder,
  TAU,
  hdrColor,
  makeSoftDiscTexture,
  mulberry32,
  smoothstep,
} from './utils.js';

const col = (hex, mul = 1) => new THREE.Color(hex).multiplyScalar(mul);

function buildAirship({ length = 18, radius = 3.2, palette = 0, seed = 1 } = {}) {
  const b = new BoxMeshBuilder();
  const g = new BoxMeshBuilder({ ao: false });
  const rng = mulberry32(seed);
  const schemes = [
    { main: 0xf7e6c8, band: 0xcf4c40, accent: 0xffc45c, belly: 0x8f3c46, fin: 0xcf4c40, gondola: 0x2f4f66 },
    { main: 0xd7e0f0, band: 0x3c8c8a, accent: 0xffd27a, belly: 0x2d5d6c, fin: 0x3c8c8a, gondola: 0x4a3b54 },
    { main: 0xf5d8c4, band: 0x7c5ca8, accent: 0xffd27a, belly: 0x5a3f7c, fin: 0x7c5ca8, gondola: 0x31485e },
  ];
  const pal = schemes[palette % schemes.length];
  const slices = 13;
  const step = length / slices;
  const centerI = (slices - 1) / 2;
  for (let i = 0; i < slices; i++) {
    const t = ((i + 0.5) / slices) * 2 - 1;
    const prof = Math.pow(Math.max(0.04, 1 - t * t), 0.55);
    const R = radius * (0.2 + 0.8 * prof);
    const z = -length / 2 + (i + 0.5) * step;
    const dist = Math.abs(i - centerI);
    let mainHex = pal.main;
    let lowHex = pal.belly;
    let sideHex = pal.main;
    if (dist <= 1.0) { mainHex = pal.band; lowHex = pal.accent; sideHex = pal.band; }
    else if (dist <= 2.0) { mainHex = pal.accent; lowHex = pal.belly; sideHex = pal.accent; }
    else if (dist <= 3.0) { mainHex = pal.main; lowHex = pal.belly; sideHex = pal.main; }
    const shade = 0.94 + 0.08 * prof;
    // octagonal voxel cross-section: center, top, bottom and two flank slabs
    b.box(0, 0, z, R * 1.78, R * 1.2, step * 1.07, col(mainHex, shade));
    b.box(0, R * 0.78, z, R * 1.36, R * 0.46, step * 1.07, col(mainHex, shade * 1.03));
    b.box(0, -R * 0.78, z, R * 1.36, R * 0.46, step * 1.07, col(lowHex, shade * 0.9));
    for (const sg of [-1, 1]) {
      b.box(sg * R * 0.97, 0.02, z, R * 0.46, R * 1.52, step * 1.07, col(sideHex, shade * 0.97));
    }
    // sun-catching top rib
    b.box(0, R * 1.0 + 0.02, z, R * 0.52, R * 0.16, step * 1.01, col(i % 2 ? pal.accent : pal.main, 1.01));
    // portholes along the flank
    if (i > 1 && i < slices - 2 && i % 2 === 1) {
      const xOut = R * 1.2 + 0.06;
      g.box(xOut, 0.12, z, 0.12, 0.38, 0.58, hdrColor(0xffcf82, 2.2));
      g.box(-xOut, 0.12, z, 0.12, 0.38, 0.58, hdrColor(0xffcf82, 2.2));
    }
  }
  // nose cap and tail cone
  b.box(0, 0, length / 2 + step * 0.34, radius * 0.62, radius * 0.62, step * 0.62, col(pal.accent));
  b.box(0, 0, length / 2 + step * 0.62, radius * 0.32, radius * 0.34, step * 0.34, col(pal.main));
  b.box(0, 0, -length / 2 - step * 0.25, radius * 0.36, radius * 0.36, step * 0.45, col(pal.belly));
  // dorsal and ventral keel
  b.box(0, radius * 0.58, -length * 0.12, 0.34, radius * 0.34, length * 0.42, col(pal.accent, 0.94));
  b.box(0, -radius * 1.08, 0.4, 0.56, 0.3, length * 0.36, col(pal.accent, 0.9));
  // tail fins (stepped and tapered)
  const tailZ = -length / 2 + 1.0;
  b.box(0, radius * 0.85, tailZ, 0.28, radius * 0.82, length * 0.16, col(pal.fin));
  b.box(0, radius * 1.34, tailZ - 0.3, 0.28, radius * 0.42, length * 0.115, col(pal.fin, 1.05));
  b.box(0, radius * 1.72, tailZ - 0.55, 0.3, radius * 0.24, length * 0.07, col(pal.accent));
  for (const sg of [-1, 1]) {
    b.box(sg * (radius * 1.0 + radius * 0.38), 0.05, tailZ, radius * 0.78, 0.28, length * 0.15, col(pal.fin));
    b.box(sg * (radius * 1.0 + radius * 0.86), 0.05, tailZ - 0.3, radius * 0.34, 0.28, length * 0.09, col(pal.accent));
  }
  g.box(0, radius * 1.9, tailZ - 0.65, 0.3, 0.3, 0.3, hdrColor(0xff5a4b, 2.6));
  // gondola suspended beneath the hull
  const gy = -radius * 1.08 - 0.8;
  b.box(0, gy, 0.6, 1.65, 1.15, length * 0.28, col(pal.gondola));
  b.box(0, gy + 0.7, 0.6, 1.95, 0.22, length * 0.31, col(pal.accent, 0.92));
  b.box(0, gy - 0.58, 0.6, 1.35, 0.26, length * 0.24, col(0x23314e));
  for (const zz of [-length * 0.08, 0, length * 0.08]) {
    for (const sg of [-1, 1]) b.box(sg * 0.6, gy + 1.3, 0.6 + zz, 0.16, 0.85, 0.16, col(0x2c2a4a));
  }
  for (let i = 0; i < 5; i++) {
    const z = 0.6 - length * 0.105 + i * (length * 0.0525);
    g.box(0.86, gy + 0.12, z, 0.1, 0.42, 0.5, hdrColor(0xffcd7f, 2.3));
    g.box(-0.86, gy + 0.12, z, 0.1, 0.42, 0.5, hdrColor(0xffcd7f, 2.3));
  }
  g.box(0, gy - 0.92, 0.6 + length * 0.115, 0.3, 0.3, 0.3, hdrColor(0xffb35a, 2.5));
  // engine pods with pylons
  const engX = radius * 1.2 + 1.05;
  const engY = -0.15;
  const engZ = length * 0.06;
  for (const sg of [-1, 1]) {
    b.box(sg * (engX - 0.62), engY + 0.1, engZ + 0.1, 0.9, 0.28, 0.6, col(0x2c2a4a));
    b.box(sg * engX, engY, engZ, 0.88, 0.88, 2.0, col(pal.gondola, 1.02));
    b.box(sg * engX, engY, engZ + 1.05, 0.96, 0.96, 0.26, col(pal.accent, 0.96));
    b.box(sg * engX, engY, engZ - 1.02, 0.7, 0.7, 0.18, col(0x1f1d38));
  }
  void rng;
  const opaque = b.buildGeometry();
  const glow = g.buildGeometry();

  // three-blade propeller (spins around Z)
  const pb = new BoxMeshBuilder({ ao: false });
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * TAU;
    const ca = Math.cos(a), sa = Math.sin(a);
    pb.box(sa * 0.68, ca * 0.68, 0, 0.24, 1.15, 0.1, col(0x2a2848), { rz: -a });
    pb.box(sa * 1.3, ca * 1.3, 0, 0.28, 0.34, 0.11, col(pal.accent), { rz: -a });
  }
  pb.box(0, 0, 0.08, 0.42, 0.42, 0.3, col(pal.accent));
  return { opaque, glow, prop: pb.buildGeometry(), propPositions: [[-engX, engY, engZ - 1.18], [engX, engY, engZ - 1.18]], gy };
}

export function createLife(ctx) {
  const { scene, solidBatch, glowBatch, cloudTextures } = ctx;
  const rng = mulberry32(0x1a1f3);
  const hdrGlowMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: true });
  const updaters = [];

  // =========================================================================
  // Astral halo around the spire + pulsing beacon
  // =========================================================================
  {
    const R = 10.3;
    const ob = new BoxMeshBuilder({ ao: false });
    const gb = new BoxMeshBuilder({ ao: false });
    const segs = 30;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * TAU;
      const x = Math.cos(a) * R;
      const z = Math.sin(a) * R;
      const ry = -(a + Math.PI / 2);
      const segLen = (TAU * R) / segs;
      if (i % 5 === 0) {
        ob.box(x, 0, z, segLen * 1.05, 0.72, 0.78, col(0xffd27a), { ry });
        gb.box(Math.cos(a) * (R + 0.1), 0, Math.sin(a) * (R + 0.1), 0.58, 0.85, 0.58, hdrColor(0x64e8ff, 2.4), { ry });
      } else if (i % 3 === 0) {
        gb.box(x, 0, z, segLen * 0.9, 0.34, 0.46, hdrColor(0x5fdcff, 1.9), { ry });
      } else {
        ob.box(x, 0, z, segLen * 1.04, 0.42, 0.52, i % 2 ? col(0x386f80) : col(0xf1c574), { ry });
      }
    }
    // floating crystals just outside the ring
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.3;
      const x = Math.cos(a) * (R + 1.9);
      const z = Math.sin(a) * (R + 1.9);
      gb.box(x, 0.9 + (i % 3) * 0.5, z, 0.52, 1.3, 0.52, i % 2 ? hdrColor(0x68e8ff, 2.2) : hdrColor(0xffcf7a, 2.2), { ry: a, rz: 0.2 });
    }
    const group = new THREE.Group();
    group.position.set(0, 78.8, -4);
    group.rotation.x = 0.14;
    group.rotation.z = -0.1;
    const om = new THREE.Mesh(ob.buildGeometry(), ctx.staticMat);
    om.castShadow = true;
    const gm = new THREE.Mesh(gb.buildGeometry(), hdrGlowMat);
    group.add(om, gm);
    scene.add(group);
    updaters.push((time) => {
      group.rotation.y = time * 0.22;
      group.position.y = 78.8 + Math.sin(time * 0.5) * 0.3;
    });

    // pulsing beacon at the spire tip
    const tipTex = makeSoftDiscTexture(64, 'rgba(255,240,210,1)', 'rgba(255,190,110,0)');
    const tipMat = new THREE.SpriteMaterial({
      map: tipTex, color: new THREE.Color(1.9, 1.35, 0.75), transparent: true, opacity: 0.7,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const tip = new THREE.Sprite(tipMat);
    const tipY = ctx.spireTip || 102.6;
    tip.position.set(0, tipY + 0.6, -4);
    scene.add(tip);
    updaters.push((time) => {
      const s = 7.2 + Math.sin(time * 2.1) * 1.6;
      tip.scale.set(s, s, 1);
      tipMat.opacity = 0.52 + 0.18 * Math.sin(time * 2.1 + 0.6);
    });
  }

  // =========================================================================
  // Wind turbines
  // =========================================================================
  {
    const rotorB = new BoxMeshBuilder();
    const rotorG = new BoxMeshBuilder({ ao: false });
    // hub
    rotorB.box(0, 0, 0.3, 0.85, 0.85, 0.9, col(0xfff0d4));
    rotorG.box(0, 0, 0.8, 0.42, 0.42, 0.26, hdrColor(0xffc45c, 2.3));
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * TAU;
      // each blade is built upright then rotated around Z
      const ca = Math.cos(a), sa = Math.sin(a);
      const place = (r, w, len, thick, hex) => {
        rotorB.box(sa * r, ca * r, 0.15, w, len, thick, col(hex), { rz: -a });
      };
      place(1.6, 0.52, 2.6, 0.24, 0xfff0d4);
      place(3.5, 0.4, 2.2, 0.2, 0xf6e2c0);
      place(4.9, 0.28, 1.4, 0.16, 0xfff3de);
      rotorG.box(sa * 5.5, ca * 5.5, 0.18, 0.24, 0.6, 0.24, hdrColor(0xff5a4b, 2.3), { rz: -a });
    }
    const rotorGeo = rotorB.buildGeometry();
    const rotorGlowGeo = rotorG.buildGeometry();
    const turbineDefs = [
      { x: 24.8, z: -49.0, base: ISLAND_BY_ID.ne.top, h: 14.5, yaw: 0.6, speed: 1.35, scale: 1.0 },
      { x: 42.2, z: -42.6, base: ISLAND_BY_ID.ne.top, h: 12.5, yaw: 1.0, speed: -1.15, scale: 0.86 },
      { x: -52.4, z: 32.6, base: ISLAND_BY_ID.sw.top, h: 13.0, yaw: 0.7, speed: 1.2, scale: 0.95 },
    ];
    for (const d of turbineDefs) {
      // tower in the static batch
      solidBatch.add(d.x, d.base + 0.5, d.z, 2.6, 1.0, 2.6, col(0xa8a2c4));
      solidBatch.add(d.x, d.base + 1.3, d.z, 1.8, 0.7, 1.8, col(0x7f7cac));
      solidBatch.add(d.x, d.base + 2.0 + (d.h - 2.0) / 2, d.z, 1.15, d.h - 2.0, 1.15, col(0xf1e8dc));
      solidBatch.add(d.x, d.base + d.h * 0.45, d.z, 1.35, 0.35, 1.35, col(0xd7a45a));
      solidBatch.add(d.x, d.base + d.h, d.z, 1.7, 0.8, 1.7, col(0x38707c));
      const pivot = new THREE.Group();
      pivot.position.set(d.x, d.base + d.h + 0.1, d.z);
      pivot.rotation.y = d.yaw;
      const rotor = new THREE.Group();
      rotor.scale.setScalar(d.scale);
      const rm = new THREE.Mesh(rotorGeo, ctx.staticMat);
      rm.castShadow = true;
      const rg = new THREE.Mesh(rotorGlowGeo, hdrGlowMat);
      rotor.add(rm, rg);
      rotor.position.z = 0.75;
      pivot.add(rotor);
      scene.add(pivot);
      updaters.push((time) => {
        rotor.rotation.z = time * d.speed;
      });
    }
  }

  // =========================================================================
  // Rotating radar dish on the observatory annex
  // =========================================================================
  {
    const b = new BoxMeshBuilder();
    const g = new BoxMeshBuilder({ ao: false });
    // dish in local XY plane, opening toward +Y after a tilt on the pivot
    for (let i = -2; i <= 2; i++) {
      const w = 2.9 - Math.abs(i) * 0.55;
      b.box(0, i * 0.34, -Math.abs(i) * 0.16, w, 0.36, 0.26, col(i % 2 ? 0xe7e0f2 : 0xc5bfe2));
    }
    for (const sx of [-1.5, 1.5]) b.box(sx, 0, 0.25, 0.26, 1.9, 0.44, col(0x7f7cac));
    b.box(0, 0.45, 1.5, 0.28, 0.28, 2.8, col(0x7f7cac));
    g.box(0, 0.45, 3.0, 0.42, 0.42, 0.3, hdrColor(0x6fe6ff, 2.4));
    const dishGeo = b.buildGeometry();
    const glowGeo = g.buildGeometry();
    const pivot = new THREE.Group();
    pivot.position.set(38.2, ISLAND_BY_ID.ne.top + 7.4, -46.8);
    const tilt = new THREE.Group();
    tilt.rotation.x = 2.35; // tilt the panel toward the sky
    const dm = new THREE.Mesh(dishGeo, ctx.staticMat);
    dm.castShadow = true;
    tilt.add(dm, new THREE.Mesh(glowGeo, hdrGlowMat));
    pivot.add(tilt);
    scene.add(pivot);
    updaters.push((time) => {
      pivot.rotation.y = time * 0.42 + 0.6;
      tilt.rotation.x = 2.35 + Math.sin(time * 0.21) * 0.12;
    });
  }

  // =========================================================================
  // Airships
  // =========================================================================
  {
    const defs = [
      { length: 19, radius: 3.5, palette: 0, seed: 5, rx: 86, rz: 78, y: 70, speed: 0.043, phase: 2.05, bank: 0.06 },
      { length: 14, radius: 2.6, palette: 1, seed: 9, rx: 118, rz: 104, y: 84, speed: -0.033, phase: 3.2, bank: -0.05 },
      { length: 11.5, radius: 2.15, palette: 2, seed: 13, rx: 74, rz: 66, y: 52, speed: 0.058, phase: 4.15, bank: 0.08 },
    ];
    const up = new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3();
    const fwd = new THREE.Vector3();
    const mat = new THREE.Matrix4();
    for (const d of defs) {
      const parts = buildAirship(d);
      const group = new THREE.Group();
      const om = new THREE.Mesh(parts.opaque, ctx.staticMat);
      om.castShadow = true;
      om.receiveShadow = true;
      const gm = new THREE.Mesh(parts.glow, hdrGlowMat);
      group.add(om, gm);
      // propellers (two wing engines, spinning around Z)
      const props = [];
      for (const pos of parts.propPositions) {
        const pivot = new THREE.Group();
        pivot.position.set(pos[0], pos[1], pos[2]);
        const pm = new THREE.Mesh(parts.prop, ctx.staticMat);
        pm.scale.setScalar(0.95 + (d.radius / 3.2) * 0.35);
        pivot.add(pm);
        group.add(pivot);
        props.push(pm);
      }
      scene.add(group);
      updaters.push((time) => {
        const a = d.phase + time * d.speed;
        const px = Math.cos(a) * d.rx;
        const pz = Math.sin(a) * d.rz;
        const py = d.y + Math.sin(time * 0.23 + d.phase * 2) * 1.7;
        group.position.set(px, py, pz);
        fwd.set(-Math.sin(a) * d.rx * d.speed, Math.cos(time * 0.23 + d.phase * 2) * 0.35, Math.cos(a) * d.rz * d.speed).normalize();
        right.crossVectors(up, fwd).normalize();
        const upT = new THREE.Vector3().crossVectors(fwd, right).normalize();
        mat.makeBasis(right, upT, fwd);
        group.quaternion.setFromRotationMatrix(mat);
        group.rotateZ(d.bank + Math.sin(time * 0.4 + d.phase) * 0.02);
        for (let i = 0; i < props.length; i++) props[i].rotation.z = time * (11 + i * 1.5) * Math.sign(d.speed || 1);
      });
    }
  }

  // =========================================================================
  // Hot-air balloons
  // =========================================================================
  {
    const balloonDefs = [
      { x: -31, y: 33, z: 45, scale: 1.05, a: 0xe25d58, b: 0xfff0d8, c: 0x3f8f8a, phase: 0.2 },
      { x: 36, y: 44, z: 50, scale: 0.86, a: 0xf2c46a, b: 0xfff3df, c: 0xd9878e, phase: 1.8 },
      { x: 68, y: 47, z: -14, scale: 0.95, a: 0x5b9bd5, b: 0xfff0d8, c: 0xffc45c, phase: 3.1 },
      { x: -30, y: 52, z: -48, scale: 0.9, a: 0xd27bff, b: 0xffe9d6, c: 0xf2a07c, phase: 4.4 },
      { x: -74, y: 26, z: 12, scale: 0.82, a: 0x3f8f8a, b: 0xfff0d8, c: 0xe58aa8, phase: 5.3 },
      { x: 14, y: 57, z: 62, scale: 0.74, a: 0xff8d6a, b: 0xfff4e2, c: 0x5b7fd5, phase: 2.6 },
    ];
    const balloonGeoCache = new Map();
    function balloonGeos(a, b, c) {
      const key = `${a}-${b}-${c}`;
      if (balloonGeoCache.has(key)) return balloonGeoCache.get(key);
      const B = new BoxMeshBuilder();
      const G = new BoxMeshBuilder({ ao: false });
      // stepped voxel envelope (from bottom to top)
      const levels = [
        [1.15, 0.8], [2.0, 0.85], [2.75, 0.95], [3.15, 1.0], [3.15, 1.0], [2.8, 0.95], [2.1, 0.9], [1.35, 0.85], [0.6, 0.6],
      ];
      let y = 0;
      for (let i = 0; i < levels.length; i++) {
        const [half, h] = levels[i];
        const colHex = i % 4 === 0 || i === 3 ? a : i % 4 === 2 ? c : b;
        const depth = half * 1.25;
        B.box(0, y + h / 2, 0, half * 1.15, h, depth * 1.18, col(colHex, 0.95 + 0.05 * (i % 2)));
        // side lobes make the cross-section rounder and show accent stripes
        for (const sg of [-1, 1]) {
          B.box(sg * half * 0.62, y + h / 2, 0, half * 0.62, h, depth * 1.28, col(i % 4 === 1 ? c : i % 4 === 3 ? a : colHex, 0.93));
          B.box(0, y + h / 2, sg * half * 0.62, half * 0.7, h, depth * 0.6, col(i % 4 === 1 ? c : colHex, 0.9));
        }
        y += h * 0.98;
      }
      // burner glow + basket
      const basketTop = -3.2;
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        B.box(sx * 0.62, basketTop + 1.2, sz * 0.62, 0.12, 2.4 - (levels[0][0] * 0 + 1.4), 0.12, col(0x5a4038));
      }
      B.box(0, basketTop, 0, 1.25, 1.0, 1.25, col(0x8a5a45));
      B.box(0, basketTop + 0.52, 0, 1.38, 0.16, 1.38, col(0xc9a070));
      B.box(0, basketTop + 1.45, 0, 0.7, 0.5, 0.7, col(0x3b3454));
      G.box(0, basketTop + 1.85, 0, 0.5, 0.6, 0.5, hdrColor(0xffa64a, 2.8));
      G.box(0, basketTop - 0.4, 0.68, 0.3, 0.3, 0.18, hdrColor(0xffbf68, 2.3));
      const res = { opaque: B.buildGeometry(), glow: G.buildGeometry() };
      balloonGeoCache.set(key, res);
      return res;
    }
    for (const d of balloonDefs) {
      const geos = balloonGeos(d.a, d.b, d.c);
      const group = new THREE.Group();
      const om = new THREE.Mesh(geos.opaque, ctx.staticMat);
      om.castShadow = true;
      om.receiveShadow = true;
      group.add(om, new THREE.Mesh(geos.glow, hdrGlowMat));
      group.scale.setScalar(d.scale);
      scene.add(group);
      updaters.push((time) => {
        group.position.set(
          d.x + Math.sin(time * 0.07 + d.phase) * 5.0,
          d.y + Math.sin(time * 0.24 + d.phase) * 1.9,
          d.z + Math.cos(time * 0.055 + d.phase * 1.3) * 4.2
        );
        group.rotation.y = time * 0.06 + d.phase;
        group.rotation.z = Math.sin(time * 0.3 + d.phase) * 0.035;
      });
    }
  }

  // =========================================================================
  // Sky lanterns (instanced glowing cubes rising from the city)
  // =========================================================================
  {
    const COUNT = 46;
    const geo = new THREE.BoxGeometry(0.34, 0.46, 0.34);
    const mat = new THREE.MeshBasicMaterial({ toneMapped: true });
    const mesh = new THREE.InstancedMesh(geo, mat, COUNT);
    mesh.frustumCulled = false;
    const items = [];
    const palette = [hdrColor(0xffb65e, 2.7), hdrColor(0xffd58a, 2.7), hdrColor(0xff8d62, 2.6), hdrColor(0xff6fa8, 2.5), hdrColor(0x7fe6ff, 2.4)];
    for (let i = 0; i < COUNT; i++) {
      const a = rng() * TAU;
      const r = 10 + Math.pow(rng(), 0.72) * 44;
      items.push({
        x: Math.cos(a) * r,
        z: Math.sin(a) * r,
        y0: rng() * 96,
        rise: rng.range(0.55, 1.45),
        sway: rng.range(0.3, 1.1),
        phase: rng() * TAU,
        scale: rng.range(0.7, 1.25),
      });
      mesh.setColorAt(i, palette[i % palette.length].clone().multiplyScalar(rng.range(0.8, 1.1)));
    }
    mesh.instanceColor.needsUpdate = true;
    scene.add(mesh);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const p = new THREE.Vector3();
    const s = new THREE.Vector3();
    const e = new THREE.Euler();
    updaters.push((time) => {
      for (let i = 0; i < COUNT; i++) {
        const it = items[i];
        const y = 8 + ((it.y0 + time * it.rise) % 96);
        p.set(it.x + Math.sin(time * 0.3 + it.phase) * it.sway + time * 0.25, y, it.z + Math.cos(time * 0.22 + it.phase) * it.sway);
        e.set(Math.sin(time * 0.7 + it.phase) * 0.2, time * 0.4 + it.phase, Math.cos(time * 0.6 + it.phase) * 0.2);
        q.setFromEuler(e);
        const sc = it.scale * (0.85 + 0.15 * Math.sin(time * 2.2 + it.phase));
        s.set(sc, sc, sc);
        m4.compose(p, q, s);
        mesh.setMatrixAt(i, m4);
      }
      mesh.instanceMatrix.needsUpdate = true;
    });
  }

  // =========================================================================
  // Birds in two flocks
  // =========================================================================
  {
    const birdsPerFlock = 9;
    const flocks = [
      { cx: 4, cz: 2, rx: 48, rz: 38, y: 61, speed: 0.115, dir: 1 },
      { cx: -8, cz: 4, rx: 63, rz: 52, y: 74, speed: 0.085, dir: -1 },
    ];
    const total = birdsPerFlock * flocks.length;
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const mat = new THREE.MeshBasicMaterial({ color: 0x2a2146, toneMapped: true });
    const wings = new THREE.InstancedMesh(geo, mat, total * 2);
    wings.frustumCulled = false;
    scene.add(wings);
    const birds = [];
    const br = mulberry32(8812);
    for (let f = 0; f < flocks.length; f++) {
      for (let i = 0; i < birdsPerFlock; i++) {
        const spread = f === 0 ? 6.5 : 8.0;
        birds.push({
          flock: f,
          ox: br.range(-spread, spread),
          oz: br.range(-spread * 1.5, spread * 1.5),
          oy: br.range(-2.6, 2.6),
          phase: br() * TAU,
          speed: br.range(5.2, 6.8),
          size: br.range(0.85, 1.2),
        });
      }
    }
    const m4 = new THREE.Matrix4();
    const mBase = new THREE.Matrix4();
    const mLocal = new THREE.Matrix4();
    const mRot = new THREE.Matrix4();
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const eul = new THREE.Euler();
    const scl = new THREE.Vector3();
    const one = new THREE.Vector3(1, 1, 1);
    const off = new THREE.Vector3();
    const rotZ = new THREE.Matrix4();
    const trans = new THREE.Matrix4();
    updaters.push((time) => {
      let idx = 0;
      for (const b of birds) {
        const fl = flocks[b.flock];
        const a = time * fl.speed * fl.dir + b.flock * 1.3;
        const fx = fl.cx + Math.cos(a) * fl.rx;
        const fz = fl.cz + Math.sin(a) * fl.rz;
        const tx = -Math.sin(a) * fl.rx * fl.dir;
        const tz = Math.cos(a) * fl.rz * fl.dir;
        const yaw = Math.atan2(tx, tz);
        // local offset relative to the flock heading
        const cs = Math.cos(yaw), sn = Math.sin(yaw);
        const wx = fx + b.ox * cs + b.oz * sn;
        const wz = fz - b.ox * sn + b.oz * cs;
        const wy = fl.y + b.oy + Math.sin(time * 0.5 + b.phase) * 1.1;
        const flap = Math.sin(time * b.speed + b.phase) * 0.36 + 0.5;
        eul.set(0, yaw, 0);
        quat.setFromEuler(eul);
        pos.set(wx, wy, wz);
        scl.set(b.size, b.size, b.size);
        mBase.compose(pos, quat, scl);
        for (const side of [-1, 1]) {
          // wing extends along +x (or -x) from the body, flapping around forward (z) axis
          rotZ.makeRotationZ(side * flap);
          trans.makeTranslation(side * 0.56, 0.05, 0);
          off.set(0, 0, 0);
          mLocal.makeScale(0.92, 0.085, 0.38);
          m4.copy(mBase).multiply(rotZ).multiply(trans).multiply(mLocal);
          wings.setMatrixAt(idx++, m4);
        }
      }
      wings.instanceMatrix.needsUpdate = true;
    });
    void one; void mRot; void rotZ;
  }

  // =========================================================================
  // Searchlight beams
  // =========================================================================
  {
    const beamGeo = new THREE.CylinderGeometry(6.4, 0.28, 82, 14, 1, true);
    beamGeo.translate(0, 41, 0);
    const makeBeamMat = (color, opacity) =>
      new THREE.ShaderMaterial({
        uniforms: { uColor: { value: new THREE.Color(color).multiplyScalar(1.5) }, uOpacity: { value: opacity } },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        fragmentShader: /* glsl */ `
          precision highp float;
          uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv;
          void main() {
            float fade = pow(1.0 - vUv.y, 1.7);
            float a = fade * uOpacity;
            gl_FragColor = vec4(uColor * a, a);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        fog: false,
      });
    const beams = [
      { pos: [0, 93.5, -4], color: 0xffd08a, opacity: 0.3, tilt: 0.52, speed: 0.22, phase: 0.2, len: 0.72 },
      { pos: [31.6, 37.6, -48.2], color: 0x8fe6ff, opacity: 0.26, tilt: -0.62, speed: -0.3, phase: 1.7, len: 0.7 },
      { pos: [-46, 27.0, -38.4], color: 0x8fe6ff, opacity: 0.24, tilt: 0.48, speed: 0.34, phase: 3.3, len: 0.7 },
    ];
    for (const def of beams) {
      const pivot = new THREE.Group();
      pivot.position.set(...def.pos);
      const mesh = new THREE.Mesh(beamGeo, makeBeamMat(def.color, def.opacity));
      mesh.rotation.z = def.tilt;
      mesh.scale.set(1, def.len, 1);
      mesh.renderOrder = 6;
      pivot.add(mesh);
      scene.add(pivot);
      updaters.push((time) => {
        pivot.rotation.y = def.phase + time * def.speed;
      });
    }
  }

  // =========================================================================
  // Small floating islets tethered around the archipelago
  // =========================================================================
  {
    const islets = [
      [-25, 4.5, 43, 3.2, 2.6, 'tree'],
      [31, -8.5, 47, 3.0, 2.4, 'crystal'],
      [65, 9, 15, 2.8, 2.3, 'tree'],
      [-72, 8, 14, 2.6, 3.0, 'crystal'],
      [12, 27, -58, 2.8, 2.4, 'tree'],
      [-22, 25, -49, 2.6, 2.2, 'crystal'],
      [-9, -2, 47, 2.0, 1.7, 'crystal'],
    ];
    for (let k = 0; k < islets.length; k++) {
      const [cx, topY, cz, rx, rz, feature] = islets[k];
      const ir = mulberry32(770 + k * 31);
      for (let ix = -Math.ceil(rx); ix <= rx; ix++) {
        for (let iz = -Math.ceil(rz); iz <= rz; iz++) {
          const rr = Math.hypot(ix / rx, iz / rz);
          if (rr > 1.0) continue;
          const depth = 1.0 + Math.pow(Math.max(0, 1 - rr * rr), 0.65) * rx * 1.15;
          // rock body in two bands
          const midCut = Math.min(depth, 2.0 + rr * rx * 0.55);
          solidBatch.add(cx + ix, topY - 0.5 - (depth - 1) / 2, cz + iz, 1.0, depth - 1, 1.0, col(ir() < 0.5 ? 0x4b3569 : 0x5a3f68, ir.range(0.86, 1.06)));
          solidBatch.add(cx + ix, topY - 0.5 - midCut / 2, cz + iz, 1.0, midCut, 1.0, col(ir() < 0.5 ? 0x2f2857 : 0x3a2d60, ir.range(0.86, 1.06)));
          solidBatch.add(cx + ix, topY - 0.5, cz + iz, 1.0, 1.0, 1.0, col(ir.pick([0x6f9a5f, 0x7ba662, 0x648f5c, 0x8ab86d]), ir.range(0.9, 1.08)));
        }
      }
      if (feature === 'tree') {
        solidBatch.add(cx, topY + 0.8, cz, 0.42, 1.6, 0.42, col(0x6d4a3f));
        solidBatch.add(cx, topY + 2.1, cz, 1.9, 1.5, 1.9, col(0x6aa565));
        solidBatch.add(cx - 0.5, topY + 2.8, cz + 0.3, 1.1, 1.0, 1.1, col(0x82b369));
        solidBatch.add(cx + 0.6, topY + 2.2, cz - 0.3, 1.0, 0.95, 1.0, col(0x5c9455));
      } else {
        glowBatch.add(cx, topY + 0.9, cz, 0.7, 2.0, 0.7, hdrColor(0x5fe6ff, 2.1), 0.2);
        glowBatch.add(cx + 0.7, topY + 0.5, cz - 0.2, 0.45, 1.2, 0.45, hdrColor(0x9b84ff, 1.9), -0.3);
        glowBatch.add(cx - 0.6, topY + 0.4, cz + 0.5, 0.4, 1.0, 0.4, hdrColor(0x5fe6ff, 2.0), 0.1);
      }
    }
  }

  function update(time) {
    for (const fn of updaters) fn(time);
  }

  return { update };
}
