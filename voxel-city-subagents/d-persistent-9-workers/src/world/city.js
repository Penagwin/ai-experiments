// Aurelia — voxel city builder.
// createCity(scene, options) builds the floating archipelago, dense districts,
// signature landmarks and living details, merges static voxels into a handful
// of InstancedMesh batches and returns the contract API.

import * as THREE from 'three';
import { PALETTE } from '../layout.js';
import { clamp, hash2 } from '../shared/utils.js';
import { createContext } from './city/voxel.js';
import { buildIslands } from './city/islands.js';
import { buildBuildings } from './city/buildings.js';
import { buildLandmarks } from './city/landmarks.js';
import { buildProps } from './city/props.js';

const BOX = () => new THREE.BoxGeometry(1, 1, 1);

function makeInstanced(group, batch, geometry, material, opts = {}) {
  if (!batch || !batch.count) return null;
  const mesh = new THREE.InstancedMesh(geometry, material, batch.count);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  const col = new THREE.Color();
  for (let i = 0; i < batch.count; i++) {
    pos.set(batch.x[i], batch.y[i], batch.z[i]);
    scl.set(batch.sx[i], batch.sy[i], batch.sz[i]);
    const yaw = batch.yaw[i];
    if (yaw) {
      e.set(0, yaw, 0);
      q.setFromEuler(e);
    } else {
      q.identity();
    }
    m.compose(pos, q, scl);
    mesh.setMatrixAt(i, m);
    col.setHex(batch.c[i]);
    const k = batch.k[i];
    if (k !== 1) col.multiplyScalar(k);
    mesh.setColorAt(i, col);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.castShadow = !!opts.cast;
  mesh.receiveShadow = !!opts.receive;
  mesh.frustumCulled = false;
  mesh.name = `city-${batch.name}`;
  group.add(mesh);
  return mesh;
}

// ---------------------------------------------------------------------------
// Animated flag cloth (single merged mesh + vertex shader)
// ---------------------------------------------------------------------------
function buildFlags(flags) {
  if (!flags || !flags.length) return null;
  const NX = 6, NY = 2;
  const vpf = (NX + 1) * (NY + 1);
  const ipf = NX * NY * 6;
  const positions = new Float32Array(flags.length * vpf * 3);
  const uvs = new Float32Array(flags.length * vpf * 2);
  const colors = new Float32Array(flags.length * vpf * 3);
  const phases = new Float32Array(flags.length * vpf);
  const normals = new Float32Array(flags.length * vpf * 2);
  const indices = new Uint16Array(flags.length * ipf);
  const ca = new THREE.Color();
  const cb = new THREE.Color();
  let vi = 0, ui = 0, ci = 0, ii = 0, pi = 0, ni = 0;
  for (const f of flags) {
    const dx = Math.cos(f.yaw), dz = Math.sin(f.yaw);
    const nx = -dz, nz = dx;
    ca.setHex(f.colorA);
    cb.setHex(f.colorB);
    const baseVertex = vi / 3;
    for (let iy = 0; iy <= NY; iy++) {
      const v = iy / NY;
      for (let ix = 0; ix <= NX; ix++) {
        const u = ix / NX;
        // gentle base drape; primary waving happens in the vertex shader
        positions[vi++] = f.x + dx * u * f.w;
        positions[vi++] = f.y - v * f.h - u * 0.08;
        positions[vi++] = f.z + dz * u * f.w;
        uvs[ui++] = u;
        uvs[ui++] = v;
        const c = v < 0.3 ? cb : ca;
        colors[ci++] = c.r;
        colors[ci++] = c.g;
        colors[ci++] = c.b;
        phases[pi++] = f.phase || 0;
        normals[ni++] = nx;
        normals[ni++] = nz;
      }
    }
    for (let iy = 0; iy < NY; iy++) {
      for (let ix = 0; ix < NX; ix++) {
        const a = baseVertex + iy * (NX + 1) + ix;
        const b = a + 1;
        const c = a + (NX + 1);
        const d = c + 1;
        indices[ii++] = a; indices[ii++] = c; indices[ii++] = b;
        indices[ii++] = b; indices[ii++] = c; indices[ii++] = d;
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geo.setAttribute('aNormal', new THREE.BufferAttribute(normals, 2));
  geo.setIndex(new THREE.BufferAttribute(indices, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */`
      uniform float uTime;
      attribute float aPhase;
      attribute vec2 aNormal;
      attribute vec3 color;
      varying vec3 vColor;
      varying float vWave;
      void main() {
        vColor = color;
        float w1 = sin(uv.x * 6.4 - uTime * 5.2 + aPhase) * 0.34;
        float w2 = sin(uv.x * 3.0 - uTime * 2.3 + aPhase * 1.7) * 0.14;
        float wave = w1 + w2;
        vec3 p = position + vec3(aNormal.x, 0.0, aNormal.y) * (wave * (0.15 + uv.x));
        p.y += -abs(wave) * 0.12 * uv.x;
        vWave = 0.5 + 0.5 * sin(uv.x * 6.4 - uTime * 5.2 + aPhase + 0.7);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */`
      varying vec3 vColor;
      varying float vWave;
      void main() {
        vec3 col = vColor * (0.84 + 0.2 * vWave);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.name = 'city-flags';
  return { mesh, mat };
}

// ---------------------------------------------------------------------------
// Waterfalls (merged ribbons + animated shader)
// ---------------------------------------------------------------------------
function buildWaterfalls(falls) {
  if (!falls || !falls.length) return null;
  const COLS = 3, ROWS = 14;
  const pos = [], uvs = [], seeds = [], norms = [], idx = [];
  let base = 0;
  for (const f of falls) {
    const tx = -f.nz, tz = f.nx;
    const height = f.topY - f.bottomY;
    for (let r = 0; r <= ROWS; r++) {
      const v = r / ROWS;
      const width = f.width * (1 + 0.44 * v);
      const y = f.topY - v * height;
      const out = v * v * 2.0;
      for (let c = 0; c <= COLS; c++) {
        const u = c / COLS;
        const across = (u - 0.5) * width;
        pos.push(f.x + tx * across + f.nx * out, y, f.z + tz * across + f.nz * out);
        uvs.push(u, v);
        seeds.push(f.seed % 997);
        norms.push(f.nx, f.nz);
      }
    }
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const a = base + r * (COLS + 1) + c;
        const b = a + 1;
        const cc = a + (COLS + 1);
        const d = cc + 1;
        idx.push(a, cc, b, b, cc, d);
      }
    }
    base += (ROWS + 1) * (COLS + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('aSeed', new THREE.Float32BufferAttribute(seeds, 1));
  geo.setAttribute('aNorm', new THREE.Float32BufferAttribute(norms, 2));
  geo.setIndex(idx);
  geo.computeBoundingSphere();
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uGlow: { value: 0.8 },
      uDeep: { value: new THREE.Color(PALETTE.waterDeep) },
      uFall: { value: new THREE.Color(PALETTE.waterfall) },
      uLight: { value: new THREE.Color(PALETTE.water) },
      uFoam: { value: new THREE.Color(0xeaf8ff) },
    },
    vertexShader: /* glsl */`
      uniform float uTime;
      attribute float aSeed;
      attribute vec2 aNorm;
      varying vec2 vUv;
      varying float vSeed;
      void main() {
        vUv = uv;
        vSeed = aSeed;
        vec3 p = position;
        float sway = sin(uTime * 1.5 + aSeed + uv.y * 5.0) * 0.14 * uv.y;
        p.x += aNorm.x * sway;
        p.z += aNorm.y * sway;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */`
      uniform float uTime;
      uniform float uGlow;
      uniform vec3 uDeep;
      uniform vec3 uFall;
      uniform vec3 uLight;
      uniform vec3 uFoam;
      varying vec2 vUv;
      varying float vSeed;
      void main() {
        float s1 = 0.5 + 0.5 * sin(vUv.y * 34.0 - uTime * 5.6 + vSeed + sin(vUv.x * 9.0 + vSeed * 0.7) * 1.4);
        float s2 = 0.5 + 0.5 * sin(vUv.y * 15.0 - uTime * 2.9 + vSeed * 1.3 + vUv.x * 3.0);
        float m = mix(s1, s2, 0.42);
        vec3 col = mix(uDeep, uFall, smoothstep(0.1, 0.75, m));
        col = mix(col, uLight * 1.12, smoothstep(0.62, 0.95, m) * 0.5);
        col = mix(col, uFoam, smoothstep(0.8, 0.98, m) * 0.55);
        col *= 0.86 + 0.3 * uGlow;
        float alpha = (0.92 - 0.28 * vUv.y) * (1.0 - smoothstep(0.82, 1.0, vUv.y));
        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  mesh.name = 'city-waterfalls';
  return { mesh, mat };
}

// ---------------------------------------------------------------------------
// Rotating beacon beams
// ---------------------------------------------------------------------------
function makeBeamGeometry(len, spread) {
  const pos = [];
  const quad = (ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz) => {
    pos.push(ax, ay, az, bx, by, bz, cx, cy, cz, ax, ay, az, cx, cy, cz, dx, dy, dz);
  };
  // vertical fan
  quad(0.7, -0.24, 0, 0.7, 0.24, 0, len, spread * 0.62, 0, len, -spread * 0.62, 0);
  // horizontal fan
  quad(0.7, 0, -0.24, 0.7, 0, 0.24, len, 0, spread, len, 0, -spread);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeBoundingSphere();
  return g;
}

// ---------------------------------------------------------------------------
// Dynamic blades & clock hands
// ---------------------------------------------------------------------------
function buildBlades(turbines, geometry) {
  let total = 0;
  for (const t of turbines) total += t.blades;
  if (!total) return null;
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.62, metalness: 0.08 });
  const mesh = new THREE.InstancedMesh(geometry, mat, total);
  const col = new THREE.Color();
  let i = 0;
  const refs = [];
  for (const t of turbines) {
    const frame = t.frameColor || 0;
    for (let b = 0; b < t.blades; b++) {
      col.setHex(t.color || 0xf1e6d2);
      mesh.setColorAt(i, col);
      refs.push({
        t, index: i,
        angleOffset: (b / t.blades) * Math.PI * 2,
        hasFrame: !!frame,
      });
      i++;
    }
  }
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.castShadow = true;
  mesh.receiveShadow = false;
  mesh.frustumCulled = false;
  mesh.name = 'city-blades';
  return { mesh, refs, mat };
}

function buildClocks(clocks, geometry) {
  if (!clocks || !clocks.length) return null;
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const mesh = new THREE.InstancedMesh(geometry, mat, clocks.length * 3);
  const col = new THREE.Color();
  let i = 0;
  const refs = [];
  for (const c of clocks) {
    for (let h = 0; h < 3; h++) {
      col.setHex(h === 2 ? 0xd8503f : 0x1d2233);
      mesh.setColorAt(i, col);
      refs.push({ c, hand: h, index: i });
      i++;
    }
  }
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.frustumCulled = false;
  mesh.name = 'city-clock-hands';
  return { mesh, refs, mat };
}

// ---------------------------------------------------------------------------
// createCity
// ---------------------------------------------------------------------------
export function createCity(scene, options = {}) {
  const group = new THREE.Group();
  group.name = 'AureliaCity';

  const ctx = createContext(options);

  // Build the world in stages (pure CPU; deterministic).
  const buildingReport = (() => {
    buildIslands(ctx);
    buildLandmarks(ctx);
    const br = buildBuildings(ctx);
    buildProps(ctx);
    return br;
  })();

  const boxGeo = BOX();
  const dynamicGeo = BOX();

  // --- Materials ---
  const groundMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0.02 });
  const solidMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.83, metalness: 0.04 });
  const detailMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86, metalness: 0.05 });
  const foliageMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.93, metalness: 0.0 });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const neonMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 0.16, metalness: 0.28,
    emissive: new THREE.Color(0x1b5e86), emissiveIntensity: 0.2,
  });

  const B = ctx.batches;
  const meshes = [];
  const push = (m) => { if (m) meshes.push(m); return m; };

  push(makeInstanced(group, B.ground, boxGeo, groundMat, { cast: false, receive: true }));
  push(makeInstanced(group, B.solid, boxGeo, solidMat, { cast: true, receive: true }));
  push(makeInstanced(group, B.detail, boxGeo, detailMat, { cast: false, receive: true }));
  push(makeInstanced(group, B.foliage, boxGeo, foliageMat, { cast: true, receive: true }));
  push(makeInstanced(group, B.glow, boxGeo, glowMat, { cast: false, receive: false }));
  push(makeInstanced(group, B.neon, boxGeo, neonMat, { cast: false, receive: false }));
  push(makeInstanced(group, B.water, boxGeo, waterMat, { cast: false, receive: false }));

  // --- Waterfalls ---
  const falls = buildWaterfalls(ctx.waterfalls);
  if (falls) {
    group.add(falls.mesh);
    meshes.push(falls.mesh);
  }

  // --- Flags ---
  const flags = buildFlags(ctx.flags);
  if (flags) {
    group.add(flags.mesh);
    meshes.push(flags.mesh);
  }

  // --- Turbine / windmill blades ---
  const blades = buildBlades(ctx.turbines, dynamicGeo);
  if (blades) {
    group.add(blades.mesh);
    meshes.push(blades.mesh);
  }

  // --- Clock hands ---
  const clocks = buildClocks(ctx.clocks, dynamicGeo);
  if (clocks) {
    group.add(clocks.mesh);
    meshes.push(clocks.mesh);
  }

  // --- Rotating beacon beams ---
  const beaconMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.25, 1.02, 0.66),
    transparent: true,
    opacity: 0.25,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const beacons = [];
  for (const b of ctx.beacons) {
    const geo = makeBeamGeometry(b.len || 24, b.spread || 2.6);
    const mesh = new THREE.Mesh(geo, beaconMat);
    mesh.position.set(b.x, b.y, b.z);
    mesh.rotation.y = b.phase || 0;
    mesh.frustumCulled = false;
    mesh.renderOrder = 3;
    mesh.name = 'city-beacon-beam';
    group.add(mesh);
    meshes.push(mesh);
    beacons.push({ mesh, spec: b });
  }

  if (scene && typeof scene.add === 'function') scene.add(group);

  // --- Per-frame scratch objects (no allocations in update) ---
  const _m = new THREE.Matrix4();
  const _q = new THREE.Quaternion();
  const _q2 = new THREE.Quaternion();
  const _p = new THREE.Vector3();
  const _s = new THREE.Vector3();
  const _e = new THREE.Euler();
  const _t = new THREE.Matrix4();
  const _zero = new THREE.Vector3(0, 0, 0);
  const _one = new THREE.Vector3(1, 1, 1);

  function update(dt, elapsed, env) {
    const t = Number.isFinite(elapsed) ? elapsed : 0;
    const lightsOn = clamp(env && Number.isFinite(env.lightsOn) ? env.lightsOn : 0.75, 0, 1.3);

    // glow windows / lamps / lanterns (HDR kept below clipping so warm/cool
    // colours survive ACES + bloom in close-ups; peak ~1.35 at full night)
    glowMat.color.setScalar(0.40 + 0.95 * lightsOn);
    // neon pulse
    const pulse = 0.82 + 0.18 * Math.sin(t * 2.7);
    neonMat.color.setScalar((0.44 + 1.04 * lightsOn) * pulse);
    // water shimmer
    waterMat.emissiveIntensity = 0.14 + 0.07 * Math.sin(t * 1.35) + 0.14 * lightsOn;

    if (falls) {
      falls.mat.uniforms.uTime.value = t;
      falls.mat.uniforms.uGlow.value = lightsOn;
    }
    if (flags) {
      flags.mat.uniforms.uTime.value = t;
    }

    // turbine / windmill rotors
    if (blades) {
      for (let i = 0; i < blades.refs.length; i++) {
        const r = blades.refs[i];
        const tb = r.t;
        const angle = t * tb.speed + tb.phase + r.angleOffset;
        _e.set(0, tb.yaw, 0);
        _q.setFromEuler(_e);
        _e.set(0, 0, angle);
        _q2.setFromEuler(_e);
        _q.multiply(_q2);
        // M = T(hub) * Ry(yaw) * Rz(angle) * T(0, len/2+0.3, 0) * S(w, len, thick)
        _m.compose(_zero, _q, _one);
        _t.makeTranslation(0, tb.len * 0.5 + 0.3, 0);
        _m.multiply(_t);
        _t.makeScale(tb.width, tb.len, tb.thick);
        _m.multiply(_t);
        _p.set(tb.x, tb.y, tb.z);
        _m.setPosition(_p);
        blades.mesh.setMatrixAt(r.index, _m);
      }
      blades.mesh.instanceMatrix.needsUpdate = true;
    }

    // clock hands follow env.timeOfDay
    if (clocks) {
      const hours = env && Number.isFinite(env.timeOfDay) ? env.timeOfDay : 17.35;
      const hAng = ((hours % 12) / 12) * Math.PI * 2;
      const mAng = (hours % 1) * Math.PI * 2;
      const sAng = (((hours * 3600) % 60) / 60) * Math.PI * 2;
      for (let i = 0; i < clocks.refs.length; i++) {
        const r = clocks.refs[i];
        const c = r.c;
        const yaw = Math.atan2(c.nx, c.nz);
        const ang = r.hand === 0 ? hAng : r.hand === 1 ? mAng : sAng;
        const len = r.hand === 0 ? c.hourLen : r.hand === 1 ? c.minLen : c.secLen;
        const wid = r.hand === 0 ? 0.19 : r.hand === 1 ? 0.14 : 0.075;
        const thick = 0.07;
        _e.set(0, yaw, 0);
        _q.setFromEuler(_e);
        _e.set(0, 0, -ang);
        _q2.setFromEuler(_e);
        _q.multiply(_q2);
        // M = T(face) * Ry(yaw) * Rz(-ang) * T(0, len/2, 0) * S(wid, len, thick)
        _m.compose(_zero, _q, _one);
        _t.makeTranslation(0, len * 0.5, 0);
        _m.multiply(_t);
        _t.makeScale(wid, len, thick);
        _m.multiply(_t);
        _m.setPosition(
          c.x + c.nx * (r.hand === 2 ? 0.1 : 0),
          c.y,
          c.z + c.nz * (r.hand === 2 ? 0.1 : 0),
        );
        clocks.mesh.setMatrixAt(r.index, _m);
      }
      clocks.mesh.instanceMatrix.needsUpdate = true;
    }

    // beacons
    if (beacons.length) {
      beaconMat.opacity = (0.04 + 0.38 * lightsOn) * (0.86 + 0.14 * Math.sin(t * 1.7));
      for (let i = 0; i < beacons.length; i++) {
        const b = beacons[i];
        const sp = b.spec;
        b.mesh.rotation.y = t * (sp.speed || 0.5) + (sp.phase || 0);
        b.mesh.visible = beaconMat.opacity > 0.01;
      }
    }
  }

  // initial pose
  update(0, 0, { lightsOn: 0.8, timeOfDay: 17.35 });

  const batchCounts = {
    ground: B.ground.count, solid: B.solid.count, detail: B.detail.count,
    foliage: B.foliage.count, glow: B.glow.count, neon: B.neon.count, water: B.water.count,
  };
  const staticVoxels = boxGeo ? Object.values(batchCounts).reduce((a, b) => a + b, 0) : 0;
  const dynamicVoxels = (blades ? blades.refs.length : 0) + (clocks ? clocks.refs.length : 0);
  const voxels = staticVoxels + dynamicVoxels;
  const nonLandmark = ctx.buildings.filter((b) => !b.landmark);
  const houseCount = nonLandmark.filter((b) => b.kind === 'house' || b.kind === 'terrace').length;
  const towerCount = nonLandmark.filter((b) => b.kind === 'tower').length;

  const stats = {
    voxels,
    buildings: nonLandmark.length,
    landmarks: ctx.landmarks.length,
    meshes: meshes.length,
    drawCallsApprox: meshes.length,
    // extra integration details
    houses: houseCount,
    towers: towerCount,
    terraces: ctx.counts.terraces,
    trees: ctx.counts.trees,
    lamps: ctx.counts.lamps,
    people: ctx.counts.people,
    stalls: ctx.counts.stalls,
    flags: ctx.flags.length,
    turbines: ctx.turbines.length,
    clocks: ctx.clocks.length,
    waterfalls: ctx.waterfalls.length,
    colliders: ctx.colliders.length,
    batches: batchCounts,
    buildingPlan: buildingReport,
  };

  return {
    group,
    update,
    colliders: ctx.colliders,
    stats,
  };
}

export default createCity;
