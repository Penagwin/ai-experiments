// islands.js — the floating main island, satellite islets, waterfalls.
// Top face is exactly y = 0 (grass cubes centered at y = -1, size 2).
// Underside tapers to about y = -46 at the center.
import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { makeRng, makeFbm2D, clamp } from '../util.js';
import { VoxelBatch } from '../util.js';

const VS = 2; // voxel size

export function createIslands(ctx) {
  const { scene, config } = ctx;
  const rng = makeRng(config.seed + 11);
  const fbm = makeFbm2D(config.seed + 12, 4);
  const group = new THREE.Group();
  group.name = 'islands';
  scene.add(group);

  // ---------------------------------------------------------- silhouette
  const R0 = config.islandRadius; // 88
  function radiusAt(theta) {
    const cx = Math.cos(theta), cz = Math.sin(theta);
    const n = fbm(cx * 1.7 + 10, cz * 1.7 + 10) * 2 - 1; // -1..1
    return R0 * (1 + 0.11 * n);
  }
  function depthAt(r, R) {
    const t = clamp(1 - r / R, 0, 1);
    let d = config.islandDepth * Math.pow(t, 1.45);
    d += (fbm(r * 0.06 + 40, 7.7) * 2 - 1) * 3.5;
    return Math.max(3, d);
  }

  // ------------------------------------------------------------- palettes
  const C = {
    grassA: 0x5fa054, grassB: 0x6cb35e, grassC: 0x549449,
    dirt: 0x6b4a32,
    stone: 0x70767e, stoneDeep: 0x565c66, bottom: 0x6b7482,
    crystal1: 0x7de8ff, crystal2: 0xffc466,
    trunk: 0x5d4128, leafA: 0x3f7d3a, leafB: 0x4f9447,
  };

  const main = new VoxelBatch({ jitter: 0.07 });
  const crystals = new VoxelBatch({ jitter: 0.0 });

  // ------------------------------------------------------------- terrain
  const half = Math.ceil((R0 * 1.15) / VS) * VS;
  for (let x = -half; x <= half; x += VS) {
    for (let z = -half; z <= half; z += VS) {
      const r = Math.hypot(x, z);
      const th = Math.atan2(z, x);
      const R = radiusAt(th);
      if (r > R) continue;
      const depth = depthAt(r, R);
      const bottomY = -depth;

      // grass top (slight color patching)
      const patch = fbm(x * 0.05 + 90, z * 0.05 + 90);
      const gcol = patch > 0.62 ? C.grassB : (patch < 0.38 ? C.grassC : C.grassA);
      main.add(x, -VS / 2, z, gcol, VS, VS, VS);

      const isWall = r > R - VS * 1.6;
      if (!isWall) {
        // underside cap only (interior)
        main.add(x, bottomY + VS / 2, z, C.bottom, VS, VS, VS);
        if (rng.chance(0.006)) {
          crystals.add(x, bottomY - 0.8, z, rng.chance(0.7) ? C.crystal1 : C.crystal2, 1.3, 2.2, 1.3);
        }
        continue;
      }

      // wall column: fill from top down to the underside
      let y = -VS;
      let band = 0;
      while (y > bottomY) {
        let col;
        if (y > -7) col = C.dirt;
        else {
          band = fbm(x * 0.09 + band * 3.1, y * 0.13 + 5);
          col = band > 0.55 ? C.stone : C.stoneDeep;
        }
        if (rng.chance(0.012)) {
          crystals.add(x + rng.range(-0.3, 0.3), y, z + rng.range(-0.3, 0.3),
            rng.chance(0.75) ? C.crystal1 : C.crystal2, 1.1, 1.4, 1.1);
        } else {
          main.add(x, y, z, col, VS, VS, VS);
        }
        y -= VS;
      }
      main.add(x, bottomY + VS / 2, z, C.bottom, VS, VS, VS);
    }
  }

  // ------------------------------------------- dangling chunks under rim
  for (let i = 0; i < 7; i++) {
    const th = rng.range(0, Math.PI * 2);
    const R = radiusAt(th);
    const rr = R * rng.range(0.55, 0.9);
    const cx = Math.cos(th) * rr, cz = Math.sin(th) * rr;
    const topY = -depthAt(rr, R) - rng.range(2, 8);
    let s = rng.range(3, 5.5);
    let y = topY;
    const layers = rng.int(2, 4);
    for (let l = 0; l < layers; l++) {
      main.add(cx, y - s / 2, cz, l === 0 ? C.stoneDeep : C.bottom, s, s, s);
      y -= s;
      s *= 0.62;
    }
    if (rng.chance(0.5)) {
      crystals.add(cx, y + 0.5, cz, C.crystal1, 1.0, 1.8, 1.0);
    }
  }

  // -------------------------------------------- rim trees + rocks (decor)
  for (let i = 0; i < 90; i++) {
    const th = rng.range(0, Math.PI * 2);
    const R = radiusAt(th);
    const rr = rng.range(config.cityRadius + 3, R - 3);
    const x = Math.round(Math.cos(th) * rr / VS) * VS;
    const z = Math.round(Math.sin(th) * rr / VS) * VS;
    if (rng.chance(0.62)) {
      // tree
      const h = rng.int(2, 3);
      for (let t = 0; t < h; t++) main.add(x, t * VS + VS / 2, z, C.trunk, 1, VS, 1);
      const lw = rng.range(2.6, 3.8);
      main.add(x, h * VS + lw * 0.35, z, rng.chance(0.5) ? C.leafA : C.leafB, lw, lw * 0.8, lw);
      main.add(x, h * VS + lw * 0.85, z, C.leafA, lw * 0.6, lw * 0.5, lw * 0.6);
    } else {
      const s = rng.range(1.2, 2.6);
      main.add(x, s * 0.4, z, C.stone, s, s * 0.8, s);
    }
  }

  const mainMesh = main.build({ name: 'island-terrain', castShadow: true, receiveShadow: true });
  group.add(mainMesh);
  const crystalMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const crystalMesh = crystals.build({
    name: 'island-crystals', material: crystalMat, castShadow: false, receiveShadow: false,
  });
  group.add(crystalMesh);

  // ---------------------------------------------------- satellite islets
  const satellites = [];
  function buildSatellite(cfg) {
    const batch = new VoxelBatch({ jitter: 0.08 });
    const { rx, rz } = cfg;
    const ry = rx * 0.62;
    const step = VS;
    for (let x = -rx; x <= rx; x += step) {
      for (let z = -rz; z <= rz; z += step) {
        const ex = x / rx, ez = z / rz;
        const d2 = ex * ex + ez * ez;
        if (d2 > 1) continue;
        const hMax = Math.sqrt(1 - d2) * ry;
        // grass top
        batch.add(x, -VS / 2, z, rng.chance(0.5) ? C.grassA : C.grassB, VS, VS, VS);
        // stone body tapering down
        let y = -VS;
        while (y > -hMax) {
          batch.add(x, y, z, y > -hMax * 0.5 ? C.dirt : C.stoneDeep, VS, VS, VS);
          y -= VS;
        }
        batch.add(x, -hMax - VS / 2, z, C.bottom, VS, VS, VS);
      }
    }
    // a couple of trees / a crystal spire on bigger islets
    if (rx > 9) {
      for (let i = 0; i < 3; i++) {
        const a = rng.range(0, Math.PI * 2), rr = rng.range(0, rx * 0.5);
        const x = Math.round(Math.cos(a) * rr / VS) * VS, z = Math.round(Math.sin(a) * rr / VS) * VS;
        batch.add(x, VS, z, C.trunk, 1, VS, 1);
        batch.add(x, VS * 2 + 1, z, C.leafB, 2.8, 2.2, 2.8);
      }
    }
    if (cfg.spire) {
      batch.add(0, 3, 0, C.stoneDeep, 2.4, 6, 2.4);
      batch.add(0, 7, 0, C.stone, 1.6, 3, 1.6);
      const cg = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.4),
        new THREE.MeshBasicMaterial({ color: 0x7de8ff })
      );
      cg.position.set(0, 9.6, 0);
      const g = new THREE.Group();
      g.add(batch.build({ name: 'sat', castShadow: true, receiveShadow: true }));
      g.add(cg);
      g.position.copy(cfg.pos);
      group.add(g);
      satellites.push({ g, baseY: cfg.pos.y, amp: rng.range(0.8, 1.6), freq: rng.range(0.05, 0.09), phase: rng.range(0, 6.28), spin: rng.range(-0.02, 0.02), cg });
      return;
    }
    const g = new THREE.Group();
    g.add(batch.build({ name: 'sat', castShadow: true, receiveShadow: true }));
    g.position.copy(cfg.pos);
    group.add(g);
    satellites.push({ g, baseY: cfg.pos.y, amp: rng.range(0.8, 1.6), freq: rng.range(0.05, 0.09), phase: rng.range(0, 6.28), spin: rng.range(-0.02, 0.02) });
  }

  buildSatellite({ pos: new THREE.Vector3(118, 8, 62), rx: 15, rz: 13 });
  buildSatellite({ pos: new THREE.Vector3(-142, -10, -88), rx: 11, rz: 12 });
  buildSatellite({ pos: new THREE.Vector3(-58, 20, -128), rx: 7, rz: 7, spire: true });

  // ---------------------------------------------------------- waterfalls
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x5fb9d8, roughness: 0.25, metalness: 0.1,
    emissive: 0x14405c, emissiveIntensity: 0.25,
  });
  const water = new VoxelBatch({ jitter: 0.03 });
  const falls = [];

  function buildFall(theta, width) {
    const R = radiusAt(theta);
    const dirX = Math.cos(theta), dirZ = Math.sin(theta);
    // pond + channel on top, spilling over the rim
    for (let i = 0; i < width; i++) {
      for (let j = 0; j < 3; j++) {
        const rr = R - 2 - j * VS;
        const off = (i - (width - 1) / 2) * VS;
        const px = dirX * rr - dirZ * off;
        const pz = dirZ * rr + dirX * off;
        water.add(px, 0.16, pz, 0xffffff, VS * 0.98, 0.32, VS * 0.98);
      }
    }
    // rim lip
    water.add(dirX * (R + 0.6), 0.05, dirZ * (R + 0.6), 0xffffff, width * VS * 0.9, 0.3, 1.6);

    const origin = new THREE.Vector3(dirX * (R + 1.2), -0.4, dirZ * (R + 1.2));
    const N = 650;
    const pos = new Float32Array(N * 3);
    const seed = new Float32Array(N);
    const off = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      seed[i] = rng.range(0, 1);
      off[i] = rng.range(-width * VS * 0.5, width * VS * 0.5);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    geo.setAttribute('aOff', new THREE.BufferAttribute(off, 1));
    const mat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      vertexShader: /* glsl */`
        attribute float aSeed, aOff;
        uniform float uTime;
        varying float vA;
        void main() {
          float t = fract(uTime * 0.16 + aSeed);
          vec3 p;
          p.x = aOff * (1.0 + t * 0.5) + sin(aSeed * 43.0 + uTime * 2.2) * 0.9 * t;
          p.y = -t * t * 58.0 - t * 5.0;
          p.z = t * t * 2.5 + t * 8.0;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = (1.0 + aSeed * 1.7) * (260.0 / -mv.z);
          vA = smoothstep(0.0, 0.07, t) * (1.0 - t) * 0.8;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */`
        varying float vA;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float a = smoothstep(0.5, 0.12, length(c)) * vA;
          if (a < 0.01) discard;
          gl_FragColor = vec4(0.82, 0.92, 1.0, a);
        }
      `,
    });
    const pts = new THREE.Points(geo, mat);
    pts.position.copy(origin);
    pts.rotation.y = Math.PI / 2 - theta; // local +z points outward
    pts.frustumCulled = false;
    group.add(pts);

    // mist sprites at the base
    const mistTex = makeMistTexture();
    const mists = [];
    for (let i = 0; i < 3; i++) {
      const sm = new THREE.SpriteMaterial({
        map: mistTex, transparent: true, depthWrite: false,
        opacity: 0.0, color: 0xdfefff,
      });
      const sp = new THREE.Sprite(sm);
      sp.position.set(
        origin.x + dirX * (6 + i * 3),
        -52 - i * 3,
        origin.z + dirZ * (6 + i * 3)
      );
      const s = 16 + i * 6;
      sp.scale.set(s, s * 0.7, 1);
      group.add(sp);
      mists.push({ sp, base: s, phase: rng.range(0, 6.28) });
    }
    falls.push({ mat, mists, mistTex });
  }

  function makeMistTexture() {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 64;
    const g = cv.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255,255,255,0.85)');
    grad.addColorStop(0.55, 'rgba(230,242,255,0.32)');
    grad.addColorStop(1, 'rgba(220,238,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  buildFall(Math.PI * 0.22, 5);
  buildFall(Math.PI * 0.88, 3);

  const waterMesh = water.build({ name: 'water', material: waterMat, castShadow: false, receiveShadow: false });
  group.add(waterMesh);

  // ---------------------------------------------------------------- update
  function update(dt, elapsed) {
    for (const s of satellites) {
      s.g.position.y = s.baseY + Math.sin(elapsed * s.freq * Math.PI * 2 + s.phase) * s.amp;
      s.g.rotation.y += s.spin * dt;
      if (s.cg) s.cg.rotation.y += dt * 0.8;
    }
    for (const f of falls) {
      f.mat.uniforms.uTime.value = elapsed;
      for (const m of f.mists) {
        const pulse = 0.75 + 0.25 * Math.sin(elapsed * 0.6 + m.phase);
        m.sp.material.opacity = 0.10 * pulse + 0.04;
        const sc = m.base * (0.92 + 0.1 * Math.sin(elapsed * 0.45 + m.phase));
        m.sp.scale.set(sc, sc * 0.7, 1);
      }
    }
  }

  function dispose() {
    scene.remove(group);
    mainMesh.geometry.dispose();
    crystalMesh.geometry.dispose();
    crystalMat.dispose();
    waterMesh.geometry.dispose();
    waterMat.dispose();
    for (const s of satellites) {
      s.g.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
    }
    for (const f of falls) {
      f.mat.dispose();
      f.mistTex.dispose();
      for (const m of f.mists) m.sp.material.dispose();
    }
  }

  return { update, dispose };
}