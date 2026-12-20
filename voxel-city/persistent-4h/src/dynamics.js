// Dynamic scenery: spire rings & clock, aether motes, floating islets, waterfalls,
// windmills, airships, balloons and bird flocks.
import * as THREE from 'three';
import { MeshBuilder, lin, mixHex, scaleColor } from './builder.js';
import { PAL } from './palette.js';
import {
  addTree, addPyramidRoof, pushCtx, popCtx, pushMatrixCtx, shadeCol, windowGlow,
} from './architecture.js';
import { SPIRE } from './spire.js';
import {
  buildIsletGeometry, isletTopAt, surfaceAt, isInsideIsland, mainRadius, TERRAIN,
} from './terrain.js';
import { makeFrame } from './rail.js';
import { mulberry32, randRange, clamp, lerp, mod, TAU } from './noise.js';

const UP = new THREE.Vector3(0, 1, 0);
const _v = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _m = new THREE.Matrix4();
const _m2 = new THREE.Matrix4();
const _s = new THREE.Vector3();
const _e = new THREE.Euler();

function hdr(hex, k) { const c = lin(hex); return [c[0] * k, c[1] * k, c[2] * k]; }

function miniCtx() {
  const ctx = {
    matte: new MeshBuilder(), stone: new MeshBuilder(), metal: new MeshBuilder(),
    glass: new MeshBuilder(), emissive: new MeshBuilder(),
  };
  ctx.all = [ctx.matte, ctx.stone, ctx.metal, ctx.glass, ctx.emissive];
  return ctx;
}

function addCtxMeshes(group, ctx, mats, opts = {}) {
  const list = [
    [ctx.matte, mats.matte, true, true], [ctx.metal, mats.metal, true, true],
    [ctx.glass, mats.glass, false, false], [ctx.emissive, mats.emissive, false, false],
  ];
  for (const [b, mat, cast, recv] of list) {
    const geo = b.build();
    if (!geo) continue;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = opts.castShadow ?? cast;
    mesh.receiveShadow = opts.receiveShadow ?? recv;
    group.add(mesh);
  }
}

// ===========================================================================
// 1. Spire clock hands
// ===========================================================================
function makeHandGeo(hour) {
  const b = new MeshBuilder();
  const col = [0.02, 0.024, 0.055];
  if (hour) {
    b.box(0, 0.25, 0, 0.14, 0.56, 0.055, col, { skipBottom: false });
    b.box(0, 0.0, 0.01, 0.24, 0.24, 0.06, col, { skipBottom: false });
  } else {
    b.box(0, 0.42, 0.01, 0.1, 0.92, 0.055, col, { skipBottom: false });
    b.box(0, 0.0, 0.02, 0.17, 0.17, 0.06, col, { skipBottom: false });
  }
  return b.build();
}

class SpireClock {
  constructor(scene) {
    this.mat = new THREE.MeshBasicMaterial({ color: 0x1b2234 });
    const hg = makeHandGeo(true), mg = makeHandGeo(false);
    this.hands = [];
    const R = SPIRE.clockFace + 0.19;
    const defs = [
      [0, 0, 1, 0], [0, 0, -1, Math.PI], [1, 0, 0, Math.PI / 2], [-1, 0, 0, -Math.PI / 2],
    ];
    for (const [sx, , sz, yaw] of defs) {
      const root = new THREE.Group();
      root.position.set(sx * R, SPIRE.clockY, sz * R);
      root.rotation.y = yaw;
      const hour = new THREE.Mesh(hg, this.mat);
      const minute = new THREE.Mesh(mg, this.mat);
      hour.position.z = 0.01; minute.position.z = 0.03;
      root.add(hour, minute);
      scene.add(root);
      this.hands.push({ hour, minute });
    }
  }
  update(time) {
    // in-world clock starts at 18:42 and runs at 30x real time
    const totalSeconds = 18 * 3600 + 42 * 60 + time * 30;
    const minutes = totalSeconds / 60;
    const minA = (minutes % 60) / 60 * TAU;
    const hourA = ((minutes / 60) % 12) / 12 * TAU;
    for (const h of this.hands) {
      h.minute.rotation.z = -minA;
      h.hour.rotation.z = -hourA;
    }
  }
}

// ===========================================================================
// 2. Orbiting aether rings and motes
// ===========================================================================
class SpireOrnaments {
  constructor(scene, mats) {
    this.rings = [];
    const ringDefs = [
      { y: SPIRE.ring1Y, r: SPIRE.ring1R, n: 44, cols: [PAL.gold, PAL.brightGold], tiltX: 0.24, tiltZ: 0.1, speed: 0.26, gem: [1.3, 2.9, 2.9], gemEvery: 11 },
      { y: SPIRE.ring2Y, r: SPIRE.ring2R, n: 56, cols: [0x2d8a86, PAL.brass], tiltX: -0.26, tiltZ: -0.14, speed: -0.19, gem: [3.2, 1.95, 0.62], gemEvery: 14 },
    ];
    for (const d of ringDefs) {
      const ctx = miniCtx();
      const seg = (TAU * d.r) / d.n + 0.08;
      for (let i = 0; i < d.n; i++) {
        const a = (i / d.n) * TAU;
        pushCtx(ctx, 0, 0, 0, a);
        const col = d.cols[i % 2];
        ctx.metal.box(d.r, 0, 0, 0.3, 0.24, seg, col, { skipBottom: false });
        ctx.metal.box(d.r, 0, 0, 0.46, 0.14, seg * 0.45, shadeCol(col, 1.1), { skipBottom: false });
        if (i % d.gemEvery === 4) {
          const g = d.gem;
          ctx.emissive.box(d.r, 0.02, 0, 0.32, 0.36, 0.5, [g[0], g[1], g[2]], { skipBottom: false });
          ctx.metal.box(d.r, 0.26, 0, 0.2, 0.2, 0.6, PAL.gold, { skipBottom: false });
          ctx.metal.box(d.r, -0.26, 0, 0.2, 0.2, 0.6, PAL.gold, { skipBottom: false });
        }
        popCtx(ctx);
      }
      const pivot = new THREE.Group();
      pivot.position.set(0, d.y, 0);
      pivot.rotation.x = d.tiltX; pivot.rotation.z = d.tiltZ;
      const spinner = new THREE.Group();
      const g1 = ctx.metal.build();
      const m1 = new THREE.Mesh(g1, mats.metal); m1.castShadow = true; m1.receiveShadow = false;
      const mg = ctx.emissive.build();
      const m2 = new THREE.Mesh(mg, mats.emissive); m2.castShadow = false;
      spinner.add(m1, m2);
      pivot.add(spinner);
      scene.add(pivot);
      this.rings.push({ pivot, spinner, baseY: d.y, speed: d.speed, phase: d.y });
    }

    // floating luminous motes spiralling up around the spire
    this.moteCount = 34;
    const geo = new THREE.BoxGeometry(1, 1, 1);
    this.moteMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    this.motes = new THREE.InstancedMesh(geo, this.moteMat, this.moteCount);
    this.motes.frustumCulled = false;
    this.motes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const rand = mulberry32(7788);
    this.moteData = [];
    const cols = [hdr(0x8df5ff, 2.6), hdr(0xffd27a, 2.8), hdr(0xffffff, 1.8), hdr(0xb69bff, 2.2)];
    const c = new THREE.Color();
    for (let i = 0; i < this.moteCount; i++) {
      this.moteData.push({
        radius: randRange(rand, 5.2, 12.5), y: randRange(rand, 10, 66), angle: rand() * TAU,
        speed: randRange(rand, 0.18, 0.55) * (rand() < 0.25 ? -1 : 1),
        bob: randRange(rand, 0.6, 2.6), bobSpeed: randRange(rand, 0.5, 1.4), phase: rand() * TAU,
        scale: randRange(rand, 0.1, 0.24),
      });
      c.setRGB(cols[i % cols.length][0], cols[i % cols.length][1], cols[i % cols.length][2]);
      this.motes.setColorAt(i, c);
    }
    this.motes.instanceColor.needsUpdate = true;
    scene.add(this.motes);
    this._time = 0;
  }

  update(dt, time) {
    this._time = time;
    for (const r of this.rings) {
      r.spinner.rotation.y += r.speed * dt;
      r.spinner.position.y = Math.sin(time * 0.4 + r.phase) * 0.35;
    }
    for (let i = 0; i < this.moteCount; i++) {
      const d = this.moteData[i];
      d.angle += d.speed * dt;
      const rr = d.radius + Math.sin(time * 0.3 + d.phase) * 0.8;
      const y = d.y + Math.sin(time * d.bobSpeed + d.phase) * d.bob;
      const sc = d.scale * (0.75 + 0.35 * Math.sin(time * 1.7 + d.phase * 3));
      _v.set(Math.cos(d.angle) * rr, y, Math.sin(d.angle) * rr);
      _q.setFromEuler(_e.set(d.angle * 1.3, d.angle, d.phase));
      _s.setScalar(sc);
      _m.compose(_v, _q, _s);
      this.motes.setMatrixAt(i, _m);
    }
    this.motes.instanceMatrix.needsUpdate = true;
  }
}

// ===========================================================================
// 3. Waterfalls
// ===========================================================================
const WF_VERT = /* glsl */`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const WF_FRAG = /* glsl */`
uniform float uTime;
uniform vec3 uFoam, uWater, uTint;
uniform float uSpeed;
varying vec2 vUv;
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main() {
  vec2 uv = vUv;
  float t = uTime * uSpeed;
  float x = uv.x;
  float y = uv.y; // 0 at the bottom, 1 at the lip
  // vertical streaks falling down
  float fall = (1.0 - y) * 5.0 + t * 1.4;
  float col = floor(x * 15.0);
  float rnd = hash(vec2(col, 7.3));
  float streak = noise(vec2(x * 22.0 + rnd * 13.0, fall * 2.2 + rnd * 5.0));
  float streak2 = noise(vec2(x * 46.0 - rnd * 7.0, fall * 4.2 + 2.0));
  float s = streak * 0.68 + streak2 * 0.32;
  float edge = smoothstep(0.0, 0.14, x) * smoothstep(1.0, 0.86, x);
  vec3 c = mix(uWater, uFoam, smoothstep(0.32, 0.78, s + (1.0 - uv.y) * 0.1));
  c = mix(c, uTint, 0.22 + 0.18 * (1.0 - uv.y));
  c += uFoam * smoothstep(0.78, 0.95, s) * 0.35;
  float topFade = smoothstep(1.0, 0.965, uv.y);
  float bottomFade = smoothstep(0.0, 0.22, uv.y);
  float a = (0.72 + 0.28 * s) * edge * topFade * bottomFade;
  gl_FragColor = vec4(c, a);
}`;

class Waterfalls {
  constructor(scene, mats, cloudMat, builders, city, loops) {
    this.scene = scene;
    this.time = 0;
    this.materials = [];
    this.builder = builders;
    this.cloudMat = cloudMat;
    this._addMainWaterfall(1.62, 10.5, 2.5, city, loops);
    this._addMainWaterfall(0.12, 10.0, 2.4, city, loops);
  }

  makeMaterial() {
    const m = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 }, uSpeed: { value: 1.0 },
        uFoam: { value: new THREE.Color(0xf4fbff) }, uWater: { value: new THREE.Color(0x4aa9c4) }, uTint: { value: new THREE.Color(0xf2b38d) },
      },
      vertexShader: WF_VERT, fragmentShader: WF_FRAG,
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    });
    this.materials.push(m);
    return m;
  }

  addSheet(scene, x, yTop, z, outwardAngle, width, height, parent = null) {
    const geo = new THREE.PlaneGeometry(width, height, 1, 1);
    const mat = this.makeMaterial();
    const mesh = new THREE.Mesh(geo, mat);
    const yaw = Math.PI / 2 - outwardAngle;
    mesh.rotation.y = yaw;
    mesh.position.set(x, yTop - height * 0.5, z);
    mesh.renderOrder = 4;
    mesh.frustumCulled = false;
    (parent || scene).add(mesh);
    return mesh;
  }

  _addMainWaterfall(angle, length, width, city, loops) {
    const dirX = Math.cos(angle), dirZ = Math.sin(angle);
    // walk inward from beyond the coast to find the edge column
    let edgeR = null, topY = 0;
    for (let r = mainRadius(angle) + 1.5; r > 30; r -= 0.5) {
      const x = dirX * r, z = dirZ * r;
      const sy = surfaceAt(x, z);
      if (sy !== null) { edgeR = r; topY = sy; break; }
    }
    if (edgeR === null) return;
    const startR = edgeR - length + 1.0;
    const sx = dirX * startR, sz = dirZ * startR;
    const yaw = -angle; // local +X points outward along the radius
    const { matte, stone, metal, glass, emissive } = this.builder;
    const basis = new THREE.Matrix4().makeRotationY(yaw).setPosition(sx, 0, sz);
    for (const b of [matte, metal, glass, emissive]) b.pushMatrix(basis);
    // aqueduct trough running out to the lip
    const troughY = topY + 0.55;
    matte.box(length * 0.5, troughY - 0.45, 0, length + 1.2, 0.9, 3.2, 0xcdb58f, { skipBottom: false });
    matte.box(length * 0.5, troughY - 0.95, 0, length + 0.6, 0.3, 2.5, 0xa88a6a, { skipBottom: false });
    for (const s of [-1, 1]) {
      matte.box(length * 0.5, troughY + 0.12, s * 1.45, length + 1.25, 0.5, 0.42, 0xe2cba5, { skipBottom: false });
      metal.box(length * 0.5, troughY + 0.4, s * 1.45, length + 1.25, 0.08, 0.46, PAL.gold, { skipBottom: false });
    }
    // water surface in the trough
    glass.box(length * 0.5, troughY + 0.04, 0, length + 1.0, 0.08, 2.5, 0x3f9cba, { skipBottom: false });
    // little stone arches under it
    for (let t = 1.5; t < length; t += 2.8) {
      matte.box(t, troughY - 1.75, 1.25, 0.8, 1.5, 0.7, 0xbfa680, { skipBottom: false });
      matte.box(t, troughY - 1.75, -1.25, 0.8, 1.5, 0.7, 0xbfa680, { skipBottom: false });
    }
    // lip
    matte.box(length + 1.05, troughY - 0.15, 0, 0.8, 0.6, 3.3, 0xd8c099, { skipBottom: false });
    metal.box(length + 1.05, troughY + 0.22, 0, 0.86, 0.1, 3.35, PAL.gold, { skipBottom: false });
    for (const b of [matte, metal, glass, emissive]) b.pop();
    // overflow foam blocks at the lip
    for (const s of [-1, 0, 1]) {
      emissive.box(sx + dirX * (length + 1.35) + (-dirZ) * s * 0.85, topY + 0.35, sz + dirZ * (length + 1.35) + dirX * s * 0.85, 0.62, 0.35, 0.62, [0.82, 1.08, 1.2], { skipBottom: false });
    }
    // waterfall sheet
    const lipX = sx + dirX * (length + 1.45), lipZ = sz + dirZ * (length + 1.45);
    const lipY = topY + 0.45;
    const seaY = TERRAIN.cloudSeaY + 4;
    const height = lipY - seaY;
    this.addSheet(this.scene, lipX, lipY, lipZ, angle, width, height);
    // mist puffs at the bottom (merged into cloud builders)
    const cb = new MeshBuilder();
    const rand = mulberry32(Math.floor(angle * 1000) + 7);
    for (let i = 0; i < 6; i++) {
      const a = rand() * TAU, rr = randRange(rand, 0, 4.2);
      const sz1 = randRange(rand, 2.4, 4.6);
      cb.box(lipX + Math.cos(a) * rr, seaY + randRange(rand, 1.2, 3.6), lipZ + Math.sin(a) * rr, sz1, sz1 * 0.6, sz1 * 0.9, lin(0xfff3e8), {
        skipBottom: false, faceShade: { py: 1.1, ny: 0.82, px: 0.95, nx: 1.03, pz: 0.98, nz: 0.92 },
      });
    }
    const mist = new THREE.Mesh(cb.build(), this.cloudMat);
    mist.castShadow = false; mist.receiveShadow = false;
    this.scene.add(mist);
  }

  update(dt, time) {
    for (const m of this.materials) m.uniforms.uTime.value = time;
  }
}

// ===========================================================================
// 4. Lighthouse, windmills, islets
// ===========================================================================
function buildLighthouse(ctx, rand, x, y, z, h = 11.5) {
  const { matte, metal, glass, emissive } = ctx;
  pushCtx(ctx, x, y, z, 0);
  // stone base
  matte.box(0, 0.6, 0, 4.2, 1.2, 4.2, 0xb7a288, { skipBottom: false });
  matte.box(0, 1.2, 0, 3.5, 0.4, 3.5, 0x9e8d7a, { skipBottom: false });
  // tapering striped shaft
  const segs = 6;
  const y0 = 1.4;
  const segH = (h - 1.4) / segs;
  for (let i = 0; i < segs; i++) {
    const k = 1 - i * 0.07;
    const w = 2.7 * k;
    const col = i % 2 === 0 ? 0xf3ead8 : 0xc24e3f;
    matte.box(0, y0 + (i + 0.5) * segH, 0, w, segH, w, col, { skipBottom: false });
    // slim dark windows
    if (i > 0) {
      emissive.facadeZ(1, 0, y0 + (i + 0.5) * segH, w * 0.5 + 0.02, 0.34, 0.62, [2.0, 1.42, 0.64]);
    }
  }
  const topW = 2.7 * (1 - (segs - 1) * 0.07);
  // gallery deck
  matte.box(0, h + 0.14, 0, topW + 1.0, 0.3, topW + 1.0, 0x2b6c70, { skipBottom: false });
  metal.box(0, h + 0.34, 0, topW + 1.12, 0.1, topW + 1.12, PAL.gold, { skipBottom: false });
  // lantern room
  glass.box(0, h + 1.1, 0, 1.55, 1.45, 1.55, 0x356f88, { skipBottom: false });
  emissive.box(0, h + 1.1, 0, 1.1, 1.15, 1.1, [3.6, 2.7, 1.35], { skipBottom: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) metal.box(sx * 0.82, h + 1.1, sz * 0.82, 0.16, 1.6, 0.16, PAL.gold, { skipBottom: false });
  // roof
  matte.box(0, h + 1.92, 0, 1.9, 0.24, 1.9, 0x2b6c70, { skipBottom: false });
  matte.box(0, h + 2.2, 0, 1.4, 0.32, 1.4, 0x357f82, { skipBottom: false });
  matte.box(0, h + 2.5, 0, 0.9, 0.3, 0.9, 0x2b6c70, { skipBottom: false });
  metal.box(0, h + 2.9, 0, 0.14, 0.6, 0.14, PAL.gold, { skipBottom: false });
  // gallery railing
  for (const s of [-1, 1]) {
    metal.box(s * (topW * 0.5 + 0.42), h + 0.65, 0, 0.1, 0.72, topW + 0.8, 0x2b5c66, { skipBottom: false });
    metal.box(0, h + 0.65, s * (topW * 0.5 + 0.42), topW + 0.8, 0.1, 0.72, 0x2b5c66, { skipBottom: false });
  }
  // keeper's cottage beside the tower
  pushCtx(ctx, 2.7, 0, 1.2, 0.4);
  matte.box(0, 0.9, 0, 2.6, 1.8, 2.2, 0xe8d3b0, { skipBottom: false });
  matte.box(0, 1.95, 0, 3.1, 0.22, 2.7, 0xb5503e, { skipBottom: false });
  matte.box(0, 2.2, 0, 2.4, 0.26, 2.1, 0xc25e49, { skipBottom: false });
  matte.box(0, 2.4, 0, 1.5, 0.24, 1.5, 0xb5503e, { skipBottom: false });
  emissive.facadeZ(1, 0.5, 1.0, 1.12, 0.55, 0.65, [2.1, 1.45, 0.65]);
  emissive.facadeZ(1, -0.5, 1.0, 1.12, 0.55, 0.65, [2.0, 1.38, 0.62]);
  matte.box(-0.2, 2.9, -0.3, 0.55, 1.1, 0.55, 0x9c8370, { skipBottom: false });
  popCtx(ctx);
  popCtx(ctx);
}

function buildWindmillTower(ctx, rand, x, y, z, yaw = 0, s = 1) {
  const { matte, metal, glass, emissive } = ctx;
  pushCtx(ctx, x, y, z, yaw);
  // octagonal-ish stone base
  matte.box(0, 0.45 * s, 0, 3.5 * s, 0.9 * s, 3.5 * s, 0xa89683, { skipBottom: false });
  // tapered body
  const H = 6.4 * s;
  matte.box(0, 0.9 * s + H * 0.25, 0, 2.9 * s, H * 0.5, 2.9 * s, 0xead6b2, { skipBottom: false });
  matte.box(0, 0.9 * s + H * 0.72, 0, 2.4 * s, H * 0.44, 2.4 * s, 0xe2c9a1, { skipBottom: false });
  matte.box(0, 2.7 * s, 0, 3.15 * s, 0.24 * s, 3.15 * s, 0x2b6f72, { skipBottom: false });
  metal.box(0, 2.9 * s, 0, 3.22 * s, 0.08 * s, 3.22 * s, PAL.gold, { skipBottom: false });
  // door, windows
  emissive.facadeZ(1, 0, 0.95 * s, 1.46 * s, 0.64 * s, 1.1 * s, [1.9, 1.3, 0.6]);
  emissive.facadeZ(1, 0.42 * s, 4.1 * s, 1.22 * s, 0.42 * s, 0.56 * s, [2.0, 1.42, 0.65]);
  emissive.facadeX(1, 0, 3.1 * s, 1.28 * s, 0.42 * s, 0.56 * s, [2.0, 1.42, 0.65]);
  // cap roof
  addPyramidRoof(ctx, rand, 0, 0.9 * s + H, 0, 3.2 * s, 3.2 * s, 0x2b7b7b, PAL.gold, { steps: 4, stepH: 0.42 * s, shrink: 0.25, finial: 1.0 * s });
  // balcony rail
  metal.box(0, 3.35 * s, 1.75 * s, 3.2 * s, 0.1, 0.1, 0x2b5c66, { skipBottom: false });
  metal.box(0, 3.35 * s, -1.75 * s, 3.2 * s, 0.1, 0.1, 0x2b5c66, { skipBottom: false });
  popCtx(ctx);
  return 0.9 * s + H + 0.2 * s;
}

function buildRotorGeometry(scale = 1) {
  const b = new MeshBuilder();
  // hub + 4 lattice sails around the local Z axis
  b.metal ? null : null;
  const wood = 0x9a7555, cream = 0xf0dfbd, gold = PAL.gold;
  const woodC = lin(wood), creamC = lin(cream), goldC = lin(gold);
  const m = new MeshBuilder();
  m.box(0, 0, 0, 0.78, 0.78, 0.42, goldC, { skipBottom: false });
  m.box(0, 0, 0.25, 0.36, 0.36, 0.24, woodC, { skipBottom: false });
  const r0 = 0.55, r1 = 4.6 * scale;
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2 + Math.PI / 4;
    m.push(0, 0, 0.1, 0, 0, a);
    // main spar
    m.box(0, (r0 + r1) * 0.5, 0, 0.22 * scale, r1 - r0, 0.16, woodC, { skipBottom: false });
    // sail panel (woven cream cloth) on one side of the spar
    m.box(0.52 * scale, (r0 + r1) * 0.55, -0.02, 0.82 * scale, (r1 - r0) * 0.72, 0.07, creamC, { skipBottom: false, faceShade: { py: 1.05, ny: 0.8, px: 0.95, nx: 1.03, pz: 1.0, nz: 0.9 } });
    // cross slats
    const nSlats = 6;
    for (let i = 0; i < nSlats; i++) {
      const yy = r0 + 0.5 + ((r1 - r0 - 0.8) * i) / (nSlats - 1);
      m.box(0.5 * scale, yy, 0.035, 1.0 * scale, 0.11, 0.08, woodC, { skipBottom: false });
    }
    m.box(0.95 * scale, (r0 + r1) * 0.55, 0.02, 0.14 * scale, (r1 - r0) * 0.74, 0.1, woodC, { skipBottom: false });
    m.pop();
  }
  return m.build();
}

function makeLightBeam(scene, length = 30) {
  const geo = new THREE.ConeGeometry(1.05, length, 16, 4, true);
  geo.translate(0, -length / 2, 0);
  geo.rotateZ(Math.PI / 2); // apex at origin, extends along +X
  // Fade the beam with a vertex-colour ramp so the far end dissolves instead of ending in a hard cone rim.
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const t = Math.min(1, Math.max(0, pos.getX(i) / length));
    const k = Math.pow(1 - t, 2.2);
    colors[i * 3] = k; colors[i * 3 + 1] = k; colors[i * 3 + 2] = k;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.MeshBasicMaterial({
    color: 0xffd68a, vertexColors: true, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending,
    depthWrite: false, side: THREE.FrontSide, fog: false,
  });
  const group = new THREE.Group();
  const a = new THREE.Mesh(geo, mat);
  const b = new THREE.Mesh(geo, mat);
  b.rotation.y = Math.PI;
  group.add(a, b);
  group.renderOrder = 6;
  return { group, mat };
}

class FloatingIslet {
  constructor(scene, mats, cloudMat, def) {
    this.scene = scene;
    this.mats = mats;
    this.def = def;
    const rand = mulberry32(def.seed);
    this.group = new THREE.Group();
    const baseY = def.y;
    this.basePos = new THREE.Vector3(def.x, baseY, def.z);
    this.group.position.copy(this.basePos);
    this.group.rotation.y = def.yaw ?? 0;
    scene.add(this.group);

    const { matteGeo, emissiveGeo, cols, radiusFn } = buildIsletGeometry(def.seed, def.radius, { stoneTop: def.stoneTop });
    const im = new THREE.Mesh(matteGeo, mats.matte);
    im.castShadow = def.shadow !== false; im.receiveShadow = def.shadow !== false;
    this.group.add(im);
    if (emissiveGeo) {
      const ie = new THREE.Mesh(emissiveGeo, mats.emissive);
      this.group.add(ie);
    }

    const ctx = miniCtx();
    const topAt = (x, z) => isletTopAt(cols, x, z);
    const R = def.radius;
    const topCenter = topAt(0, 0);

    // helper: scatter trees around the rim
    const addTreeAt = (style, x, z, s) => {
      const y = topAt(x, z);
      addTree(ctx, rand, x, y + 0.02, z, style, s);
    };

    if (def.kind === 'lighthouse') {
      buildLighthouse(ctx, rand, 0.6, topCenter, -0.6, 11.2);
      addTreeAt('pine', -3.8, 1.8, 1.25);
      addTreeAt('pine', -2.6, -3.2, 1.1);
      addTreeAt('pine', 3.6, -3.2, 1.0);
      addTreeAt('blossom', 4.2, 2.2, 1.0);
      addTreeAt('cypress', -4.6, -1.2, 1.1);
      addTreeAt('round', 2.6, 4.4, 0.9);
      // lantern beam (rotates around the lantern room)
      const topY = topCenter + 11.2 + 1.1;
      const beam = makeLightBeam(scene, 16);
      beam.group.position.set(0.6, topY, -0.6);
      this.group.add(beam.group);
      this.beam = beam;
      this.beamSpeed = 0.35;
      this.float = { amp: 0.9, speed: 0.22, phase: def.seed * 0.1 };
    } else if (def.kind === 'windmill') {
      const wx = 0.4, wz = -0.4;
      const wy = topAt(wx, wz);
      buildWindmillTower(ctx, rand, wx, wy, wz, 0.3, 1.0);
      // rotor on the +Z face of the tower
      const rotor = new THREE.Mesh(this.constructor.rotorGeo, mats.matte);
      rotor.castShadow = true;
      const hubY = wy + 6.1;
      // pole out from tower
      ctx.metal.box(wx + Math.sin(0.3) * 1.7, hubY, wz + Math.cos(0.3) * 1.7, 0.24, 0.24, 1.1, PAL.railSteel, { skipBottom: false });
      rotor.position.set(wx + Math.sin(0.3) * 2.15, hubY, wz + Math.cos(0.3) * 2.15);
      rotor.rotation.y = 0.3;
      rotor.rotation.z = rand() * 2;
      this.group.add(rotor);
      this.rotor = rotor;
      this.rotorSpeed = 0.55;
      addTreeAt('cypress', -3.8, 1.0, 1.2);
      addTreeAt('pine', -3.2, -3.0, 1.0);
      addTreeAt('round', 3.6, 2.4, 1.05);
      addTreeAt('blossom', -1.8, 4.0, 0.95);
      addTreeAt('cypress', 4.0, -2.2, 1.1);
      addTreeAt('pine', 1.8, -4.2, 0.9);
      this.float = { amp: 0.8, speed: 0.2, phase: def.seed * 0.13 };
    } else if (def.kind === 'observatory') {
      // a small domed star-gazing tower and glowing crystal array
      pushCtx(ctx, 0, topCenter, 0, 0.2);
      ctx.matte.box(0, 1.5, 0, 4.2, 3.0, 4.2, 0xe2cba6, { skipBottom: false });
      ctx.matte.box(0, 3.12, 0, 4.9, 0.32, 4.9, 0x2b6e75, { skipBottom: false });
      ctx.metal.box(0, 3.34, 0, 5.0, 0.1, 5.0, PAL.gold, { skipBottom: false });
      for (const face of ['pz', 'nz', 'px', 'nx']) {
        const isZ = face === 'pz' || face === 'nz';
        const dir = face === 'pz' || face === 'px' ? 1 : -1;
        if (isZ) ctx.emissive.facadeZ(dir, 0, 1.7, dir * 2.12, 0.75, 1.5, [2.1, 1.5, 0.68]);
        else ctx.emissive.facadeX(dir, 0, 1.7, dir * 2.12, 0.75, 1.5, [2.1, 1.5, 0.68]);
      }
      // dome
      const ds = [4.0, 3.4, 2.7, 1.9, 1.0];
      let yy = 3.45;
      for (let i = 0; i < ds.length; i++) {
        ctx.matte.box(0, yy + 0.36, 0, ds[i], 0.72, ds[i], i % 2 ? 0x2d7f82 : 0x3a9691, { skipBottom: false });
        yy += 0.72;
      }
      ctx.metal.box(0, yy + 0.25, 0, 0.5, 0.5, 0.5, PAL.gold, { skipBottom: false });
      ctx.emissive.box(0, yy + 0.72, 0, 0.28, 0.28, 0.28, [3.3, 2.0, 0.62], { skipBottom: false });
      ctx.metal.box(0, yy + 1.2, 0, 0.12, 0.9, 0.12, PAL.gold, { skipBottom: false });
      popCtx(ctx);
      addTreeAt('cypress', -4.2, 1.4, 1.3);
      addTreeAt('pine', -3.6, -2.8, 1.15);
      addTreeAt('pine', 3.8, 3.4, 1.05);
      addTreeAt('cypress', 4.6, -1.4, 1.1);
      addTreeAt('blossom', -1.4, 4.6, 0.95);
      addTreeAt('round', 2.2, -4.4, 1.0);
      addTreeAt('pine', -4.8, -0.6, 0.9);
      this.float = { amp: 0.9, speed: 0.19, phase: def.seed * 0.17 };
    } else if (def.kind === 'sanctuary') {
      // torii-inspired gate with lanterns + blossom grove
      pushCtx(ctx, 0, topCenter, 0, 0.3);
      for (const sx of [-1, 1]) {
        ctx.matte.box(sx * 1.45, 1.5, 0, 0.5, 3.0, 0.56, 0xb8483f, { skipBottom: false });
        ctx.matte.box(sx * 1.45, 0.3, 0, 0.8, 0.6, 0.86, 0x2b6e75, { skipBottom: false });
        ctx.metal.box(sx * 1.45, 0.64, 0, 0.9, 0.12, 0.96, PAL.gold, { skipBottom: false });
      }
      ctx.matte.box(0, 2.95, 0, 4.5, 0.34, 0.6, 0xb8483f, { skipBottom: false });
      ctx.matte.box(0, 3.3, 0, 5.3, 0.26, 0.86, 0x2f7f83, { skipBottom: false });
      ctx.metal.box(0, 3.48, 0, 5.5, 0.09, 0.92, PAL.gold, { skipBottom: false });
      ctx.matte.box(-2.9, 3.55, 0, 0.6, 0.3, 0.8, 0x2f7f83, { skipBottom: false });
      ctx.matte.box(2.9, 3.55, 0, 0.6, 0.3, 0.8, 0x2f7f83, { skipBottom: false });
      ctx.matte.box(0, 2.45, 0, 3.4, 0.26, 0.4, 0xb8483f, { skipBottom: false });
      for (const s of [-1, 1]) {
        ctx.metal.box(s * 0.85, 2.15, 0.05, 0.08, 0.6, 0.08, PAL.railSteel, { skipBottom: false });
        ctx.emissive.box(s * 0.85, 1.75, 0.05, 0.32, 0.38, 0.32, [2.3, 1.55, 0.7], { skipBottom: false });
      }
      popCtx(ctx);
      addTreeAt('blossom', -3.4, 1.6, 1.25);
      addTreeAt('blossom', 3.2, 2.0, 1.15);
      addTreeAt('blossom', -2.4, -3.0, 1.1);
      addTreeAt('blossom', 2.8, -3.2, 1.05);
      addTreeAt('cypress', 0.2, -4.4, 1.15);
      addTreeAt('gold', -4.4, -1.2, 0.95);
      addTreeAt('round', 4.4, -0.8, 0.9);
      this.float = { amp: 0.8, speed: 0.24, phase: def.seed * 0.11 };
    } else if (def.kind === 'crystal') {
      // high drifting crag with big aether crystals
      const y0 = topCenter;
      ctx.matte.box(0.2, y0 + 0.7, 0.2, 2.4, 1.4, 2.4, 0xb7a48e, { skipBottom: false });
      addTreeAt('gold', -1.8, 1.0, 0.9);
      addTreeAt('cypress', 1.6, -1.4, 1.1);
      addTreeAt('blossom', -0.6, -2.0, 0.85);
      const gems = [
        [0.2, y0 + 2.5, 0.2, 0.65, 3.0, 0.65, 0x8df5ff],
        [-0.8, y0 + 1.8, 0.6, 0.36, 1.7, 0.36, 0xbfa2ff],
        [1.0, y0 + 1.9, -0.3, 0.34, 1.5, 0.34, 0x8df5ff],
        [0.1, y0 + 1.6, 1.0, 0.3, 1.2, 0.3, 0xffd27a],
      ];
      for (const [gx, gy, gz, sw, sh, sd, hx] of gems) {
        const c = hdr(hx, 2.3);
        ctx.emissive.box(gx, gy, gz, sw, sh, sd, c, { skipBottom: false });
      }
      pushCtx(ctx, 0.2, y0 + 0.3, 0.2, 0.6);
      ctx.emissive.box(0, 0, 0, 2.2, 0.3, 2.2, hdr(0x8df5ff, 1.5), { skipBottom: false });
      popCtx(ctx);
      this.float = { amp: 1.3, speed: 0.25, phase: def.seed * 0.19 };
    } else if (def.kind === 'waterfall') {
      // lush foreground rock with a little pool and falling stream
      addTreeAt('blossom', -1.8, 0.8, 1.1);
      addTreeAt('pine', 1.4, 1.4, 1.05);
      addTreeAt('round', -1.0, -1.8, 0.95);
      addTreeAt('cypress', 1.8, -0.8, 1.0);
      addTreeAt('blossom', 1.0, -2.0, 0.85);
      const py = topCenter + 0.2;
      ctx.matte.box(0, py, 0, 2.6, 0.4, 2.2, 0xcdb58f, { skipBottom: false });
      ctx.glass.box(0, py + 0.22, 0, 2.1, 0.12, 1.7, 0x3f9cba, { skipBottom: false });
      this.float = { amp: 0.5, speed: 0.3, phase: def.seed * 0.1 };
    }

    addCtxMeshes(this.group, ctx, mats, { castShadow: def.shadow !== false });
    if (def.shadow === false) {
      this.group.traverse((o) => { if (o.isMesh && o.material !== mats.emissive) { o.castShadow = false; o.receiveShadow = false; } });
    }
    this._topAt = topAt;
    this._cols = cols;
  }

  update(dt, time) {
    const f = this.float;
    this.group.position.y = this.basePos.y + Math.sin(time * f.speed + f.phase) * f.amp;
    this.group.position.x = this.basePos.x + Math.sin(time * f.speed * 0.6 + f.phase * 1.7) * 0.25;
    if (this.rotor) this.rotor.rotation.z -= this.rotorSpeed * dt;
    if (this.beam) this.beam.group.rotation.y += this.beamSpeed * dt;
  }
}
FloatingIslet.rotorGeo = null;

// ===========================================================================
// 5. Airships
// ===========================================================================
function buildAirship(scheme) {
  const ctx = miniCtx();
  const { matte, metal, glass, emissive } = ctx;
  const prof = [0.75, 1.5, 2.2, 2.75, 3.05, 3.05, 2.8, 2.3, 1.6, 0.8];
  const segLen = 1.82;
  const cream = 0xf2e3c6;
  for (let i = 0; i < prof.length; i++) {
    const z = -8.2 + i * segLen + segLen * 0.5;
    const r = prof[i];
    let col = cream;
    if (i === 2 || i === 3 || i === 6 || i === 7) col = scheme.primary;
    if (i === 4 || i === 5) col = scheme.light ?? cream;
    matte.box(0, 0, z, r * 2, r * 1.86, segLen + 0.04, col, {
      skipBottom: false, faceShade: { py: 1.08, ny: 0.8, px: 0.95, nx: 1.03, pz: 0.98, nz: 0.92 },
    });
    // thin painted pin stripes at band edges
    if (i === 1 || i === 4 || i === 8) {
      const rr = r * 2 + 0.08;
      metal.box(0, 0, z - segLen * 0.5, rr, r * 1.86 + 0.06, 0.14, scheme.trim ?? PAL.gold, { skipBottom: false });
    }
  }
  // nose cap and tail cone
  metal.box(0, 0, 9.42, 1.2, 1.1, 0.7, scheme.trim ?? PAL.gold, { skipBottom: false });
  matte.box(0, 0, -9.5, 0.75, 0.7, 0.7, scheme.trim ?? PAL.gold, { skipBottom: false });
  emissive.box(0, 0, 9.8, 0.24, 0.24, 0.2, [3.4, 2.3, 0.8], { skipBottom: false });
  // tail fins: vertical pair + horizontal pair
  for (const s of [-1, 1]) {
    matte.box(0, s * 3.25, -8.15, 0.26, 2.7, 3.0, scheme.primary, { skipBottom: false });
    metal.box(0, s * 4.55, -8.15, 0.3, 0.16, 3.06, scheme.trim ?? PAL.gold, { skipBottom: false });
    matte.box(0, s * 4.85, -8.55, 0.2, 0.62, 1.9, scheme.primary, { skipBottom: false });
    matte.box(s * 3.25, 0, -8.15, 2.7, 0.26, 3.0, scheme.primary, { skipBottom: false });
    metal.box(s * 4.55, 0, -8.15, 0.16, 0.3, 3.06, scheme.trim ?? PAL.gold, { skipBottom: false });
    matte.box(s * 4.85, 0, -8.55, 0.62, 0.2, 1.9, scheme.primary, { skipBottom: false });
  }
  // engine pods
  for (const s of [-1, 1]) {
    metal.box(s * 2.7, -1.55, -2.6, 0.72, 0.72, 1.6, scheme.dark ?? scheme.primary, { skipBottom: false });
    metal.box(s * 2.7, -1.55, -3.55, 0.9, 0.9, 0.16, PAL.brass, { skipBottom: false });
    emissive.box(s * 2.7, -1.55, -3.66, 0.34, 0.34, 0.1, [2.4, 1.6, 0.7], { skipBottom: false });
    matte.box(s * 2.35, -1.1, -2.4, 0.16, 0.7, 0.9, scheme.dark ?? scheme.primary, { skipBottom: false });
    // propeller blades
    metal.box(s * 2.7, -1.55, -3.68, 0.14, 1.3, 0.08, PAL.railSteel, { skipBottom: false });
    metal.box(s * 2.7, -1.55, -3.68, 1.3, 0.14, 0.08, PAL.railSteel, { skipBottom: false });
  }
  // gondola
  const gy = -3.55;
  matte.box(0, gy, 0.4, 1.66, 1.15, 5.0, scheme.primary, { skipBottom: false });
  matte.box(0, gy + 0.64, 0.4, 1.86, 0.17, 5.25, cream, { skipBottom: false });
  metal.box(0, gy + 0.75, 0.4, 1.94, 0.09, 5.35, scheme.trim ?? PAL.gold, { skipBottom: false });
  matte.box(0, gy - 0.64, 0.4, 1.5, 0.2, 4.85, scheme.dark ?? scheme.primary, { skipBottom: false });
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const z = -1.35 + i * 1.15;
      if (s > 0) emissive.facadeX(1, z, gy + 0.05, 0.84, 0.72, 0.56, [2.3, 1.56, 0.7]);
      else emissive.facadeX(-1, z, gy + 0.05, 0.84, 0.72, 0.56, [2.15, 1.46, 0.66]);
    }
  }
  emissive.facadeZ(1, 0, gy + 0.05, 2.92, 0.85, 0.58, [2.4, 1.62, 0.7]);
  // struts
  for (const sx of [-0.6, 0.6]) for (const sz of [-1.6, 2.0]) {
    metal.box(sx, gy + 1.25, sz, 0.12, 1.1, 0.12, PAL.railSteel, { skipBottom: false });
  }
  // rear beacon
  emissive.box(0, 0.9, -8.9, 0.22, 0.22, 0.24, [3.2, 0.5, 0.32], { skipBottom: false });
  return ctx;
}

class Airships {
  constructor(scene, mats) {
    this.ships = [];
    const schemes = [
      { primary: 0xb43b3d, dark: 0x7e2932, light: 0xf4e4c6, trim: PAL.gold },
      { primary: 0x1e6e7c, dark: 0x144957, light: 0x53a8b4, trim: PAL.gold },
      { primary: 0x6b4a86, dark: 0x46305c, light: 0xdcb6c8, trim: PAL.brightGold },
      { primary: 0xd0903f, dark: 0x8f5a2a, light: 0xf2d39c, trim: PAL.gold },
      { primary: 0x355f9a, dark: 0x233f6c, light: 0xe9dfc9, trim: PAL.brass },
    ];
    const defs = [
      { scheme: 0, radius: 66, angle: 2.02, y: 43.0, speed: 0.03, scale: 0.84, dir: 1 },
      { scheme: 1, radius: 70, angle: 2.65, y: 35.0, speed: 0.028, scale: 0.78, dir: -1 },
      { scheme: 2, radius: 76, angle: 4.15, y: 52.0, speed: 0.025, scale: 0.95, dir: 1 },
      { scheme: 3, radius: 150, angle: 2.8, y: 44, speed: 0.011, scale: 0.92, dir: 1, far: true },
      { scheme: 4, radius: 180, angle: 3.3, y: 66, speed: 0.009, scale: 1.06, dir: -1, far: true },
    ];
    for (const d of defs) {
      const ctx = buildAirship(schemes[d.scheme]);
      const g = new THREE.Group();
      addCtxMeshes(g, ctx, mats, { castShadow: !d.far, receiveShadow: !d.far });
      // small glow so the ship reads at night
      g.scale.setScalar(d.scale);
      scene.add(g);
      this.ships.push({ ...d, group: g, phase: d.angle * 3.1 });
    }
  }
  update(dt, time) {
    for (const s of this.ships) {
      s.angle += s.speed * s.dir * dt;
      const r = s.radius + Math.sin(time * 0.07 + s.phase) * 2.2;
      const y = s.y + Math.sin(time * 0.24 + s.phase) * 1.3;
      const g = s.group;
      g.position.set(Math.cos(s.angle) * r, y, Math.sin(s.angle) * r);
      // heading along the tangent
      const yaw = Math.atan2(-Math.sin(s.angle) * s.dir, Math.cos(s.angle) * s.dir);
      g.rotation.set(0, yaw, 0);
      g.rotateZ(Math.sin(time * 0.2 + s.phase) * 0.035);
      g.rotateX(Math.sin(time * 0.17 + s.phase * 1.7) * 0.025 - 0.015);
    }
  }
}

// ===========================================================================
// 6. Hot air balloons
// ===========================================================================
function buildBalloonGeometry(primary, secondary, trim) {
  const b = new MeshBuilder();
  const e = new MeshBuilder();
  const m = new MeshBuilder();
  const prof = [
    [1.0, 0.7, 0.7], [1.7, 0.8, 1.5], [2.25, 0.85, 2.1], [2.6, 0.9, 2.45],
    [2.8, 0.95, 2.6], [2.8, 0.95, 2.6], [2.55, 0.9, 2.4], [2.1, 0.85, 2.0],
    [1.55, 0.8, 1.45], [0.95, 0.7, 0.9],
  ];
  let y = 0.8;
  const cols = [primary, secondary];
  for (let i = 0; i < prof.length; i++) {
    const [w, h, d] = prof[i];
    const col = i === 0 || i === prof.length - 1 ? trim : (i === 4 || i === 5 ? (i % 2 ? secondary : primary) : cols[i % 2]);
    // vertical gore: two overlapping perpendicular boxes give a panelled balloon silhouette
    b.box(0, y + h * 0.5, 0, w, h, w * 0.6, i % 2 ? primary : secondary, {
      skipBottom: false, faceShade: { py: 1.08, ny: 0.82, px: 0.94, nx: 1.04, pz: 1.0, nz: 0.92 },
    });
    b.box(0, y + h * 0.5, 0, w * 0.6, h, w, i % 2 ? secondary : primary, {
      skipBottom: false, faceShade: { py: 1.06, ny: 0.82, px: 1.0, nx: 0.94, pz: 0.94, nz: 1.02 },
    });
    if (i === 4) m.box(0, y + 0.04, 0, w + 0.16, 0.18, w + 0.16, trim, { skipBottom: false });
    y += h;
  }
  const topY = y;
  const bandY = 0.8 + 1.7 + 2.25 + 2.6 * 0.5;
  // basket
  b.box(0, -2.8, 0, 1.15, 0.72, 1.15, 0x8a6248, { skipBottom: false });
  b.box(0, -2.4, 0, 1.25, 0.14, 1.25, 0x6e4b38, { skipBottom: false });
  m.box(0, -2.4, 0, 1.31, 0.07, 1.31, trim, { skipBottom: false });
  // ropes
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    m.box(sx * 0.46, -0.8, sz * 0.46, 0.06, 3.25, 0.06, 0x4c3a30, { skipBottom: false });
  }
  // burner
  e.box(0, -1.25, 0, 0.42, 0.32, 0.42, [3.0, 1.95, 0.8], { skipBottom: false });
  return { matte: b.build(), metal: m.build(), emissive: e.build(), topY };
}

class Balloons {
  constructor(scene, mats) {
    this.balloons = [];
    const palettes = [
      [0xc4473f, 0xf3e2c1, PAL.gold], [0x1f6e7c, 0xf0dfbd, PAL.gold], [0x75508e, 0xe8c9a0, PAL.brightGold],
      [0xd98a45, 0x2a6f78, PAL.gold], [0xd9b14a, 0x2c3559, PAL.gold], [0xcf6d7a, 0xf4e4c6, PAL.brass],
    ];
    const defs = [
      { radius: 62, angle: 2.72, y: 25, speed: 0.032, scale: 0.7, pal: 0 },
      { radius: 64, angle: 1.42, y: 37, speed: 0.027, scale: 0.64, pal: 1 },
      { radius: 70, angle: 3.6, y: 20, speed: 0.03, scale: 0.76, pal: 2 },
      { radius: 60, angle: 4.72, y: 27, speed: 0.036, scale: 0.68, pal: 3 },
      { radius: 76, angle: 5.72, y: 25, speed: 0.028, scale: 0.72, pal: 4 },
      { radius: 86, angle: 1.2, y: 50, speed: 0.021, scale: 0.7, pal: 5 },
    ];
    for (const d of defs) {
      const p = palettes[d.pal];
      const geo = buildBalloonGeometry(p[0], p[1], p[2]);
      const g = new THREE.Group();
      const add = (ge, mat, cast) => { if (!ge) return; const mesh = new THREE.Mesh(ge, mat); mesh.castShadow = cast; mesh.receiveShadow = cast; g.add(mesh); };
      add(geo.matte, mats.matte, true); add(geo.metal, mats.metal, true); add(geo.emissive, mats.emissive, false);
      g.scale.setScalar(d.scale);
      scene.add(g);
      this.balloons.push({ ...d, group: g, phase: d.angle * 2.7, baseY: d.y });
    }
  }
  update(dt, time) {
    for (const b of this.balloons) {
      b.angle += b.speed * dt;
      const r = b.radius + Math.sin(time * 0.05 + b.phase) * 2.0;
      const y = b.baseY + Math.sin(time * 0.3 + b.phase) * 1.6;
      b.group.position.set(Math.cos(b.angle) * r, y, Math.sin(b.angle) * r);
      b.group.rotation.y = time * 0.05 + b.phase;
      b.group.rotation.z = Math.sin(time * 0.5 + b.phase) * 0.04;
    }
  }
}

// ===========================================================================
// 7. Bird flocks
// ===========================================================================
class Birds {
  constructor(scene) {
    const rand = mulberry32(31415);
    this.birds = [];
    const flocks = [
      { n: 13, radius: 25, height: 56, width: 5.5, speed: 0.32, dir: 1 },
      { n: 11, radius: 38, height: 43, width: 7, speed: -0.24, dir: -1 },
      { n: 8, radius: 15, height: 63, width: 3.2, speed: 0.42, dir: 1 },
    ];
    for (const f of flocks) {
      for (let i = 0; i < f.n; i++) {
        const slot = (i / f.n) * TAU;
        this.birds.push({
          flock: f, angle0: rand() * TAU, slot,
          radius: f.radius + randRange(rand, -2.5, 2.5),
          y: f.height + randRange(rand, -3, 3),
          speed: f.speed * randRange(rand, 0.9, 1.1),
          phase: rand() * TAU, flap: randRange(rand, 8.5, 11.5),
          scale: randRange(rand, 0.8, 1.25),
        });
      }
    }
    this.count = this.birds.length;
    const geo = new THREE.BoxGeometry(1, 1, 1);
    this.mat = new THREE.MeshStandardMaterial({ color: 0x262b44, roughness: 0.9, metalness: 0 });
    this.mesh = new THREE.InstancedMesh(geo, this.mat, this.count * 3);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = false;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(this.mesh);
  }
  update(dt, time) {
    let idx = 0;
    const qy = new THREE.Quaternion(), qz = new THREE.Quaternion(), qw = new THREE.Quaternion();
    const zAxis = new THREE.Vector3(0, 0, 1), yAxis = new THREE.Vector3(0, 1, 0);
    for (const b of this.birds) {
      const f = b.flock;
      const a = b.angle0 + time * b.speed;
      const flockOffset = Math.sin(a * 2 + b.phase) * 0.12;
      const rr = b.radius + Math.sin(a + b.slot) * (f.width * 0.35);
      const x = Math.cos(a) * rr + Math.cos(a + 1.57) * Math.sin(b.phase) * f.width * 0.35;
      const z = Math.sin(a) * rr + Math.sin(a + 1.57) * Math.sin(b.phase) * f.width * 0.35;
      const y = b.y + Math.sin(a * 2.2 + b.slot) * 1.4 + flockOffset * 6;
      _v.set(x, y, z);
      // heading along the circle, including a tiny radial drift for naturalness
      const dirX = -Math.sin(a) * Math.sign(b.speed), dirZ = Math.cos(a) * Math.sign(b.speed);
      const yaw = Math.atan2(dirX, dirZ);
      qy.setFromAxisAngle(yAxis, yaw);
      const flap = Math.sin(time * b.flap + b.phase) * 0.62;
      // body
      _s.set(0.17 * b.scale, 0.12 * b.scale, 0.6 * b.scale);
      _m.compose(_v, qy, _s);
      this.mesh.setMatrixAt(idx++, _m);
      // left wing
      qz.setFromAxisAngle(zAxis, flap);
      qw.copy(qy).multiply(qz);
      _v2.set(-0.48 * b.scale, 0.04, 0.02).applyQuaternion(qz).applyQuaternion(qy).add(_v);
      _s.set(1.05 * b.scale, 0.055, 0.34 * b.scale);
      _m.compose(_v2, qw, _s);
      this.mesh.setMatrixAt(idx++, _m);
      // right wing
      qz.setFromAxisAngle(zAxis, -flap);
      qw.copy(qy).multiply(qz);
      _v2.set(0.48 * b.scale, 0.04, 0.02).applyQuaternion(qz).applyQuaternion(qy).add(_v);
      _s.set(1.05 * b.scale, 0.055, 0.34 * b.scale);
      _m.compose(_v2, qw, _s);
      this.mesh.setMatrixAt(idx++, _m);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

// ===========================================================================
// 8. Windmills on the main island rim
// ===========================================================================
class RimWindmills {
  constructor(scene, mats, city, loops, builders) {
    this.rotors = [];
    this.group = new THREE.Group();
    scene.add(this.group);
    const spots = [];
    const tryAngles = [2.35, 3.55, 5.75, 1.15, 4.35, 6.05];
    for (const a of tryAngles) {
      if (spots.length >= 3) break;
      for (let r = 51.0; r <= 57; r += 1.0) {
        const x = Math.cos(a) * r, z = Math.sin(a) * r;
        if (!isInsideIsland(x, z, 3.2)) continue;
        let bad = false;
        for (const l of loops) if (l.distanceXZ(x, z) < 5.8) { bad = true; break; }
        if (bad) continue;
        if (city.rimPlaced.some((p) => Math.hypot(p.x - x, p.z - z) < 4.6)) continue;
        if (city.treeSpots.some((p) => Math.hypot(p.x - x, p.z - z) < 2.4)) continue;
        // require a reasonably flat pad
        const y = surfaceAt(x, z);
        if (y === null) continue;
        const y2 = surfaceAt(x + 2, z), y3 = surfaceAt(x, z + 2), y4 = surfaceAt(x - 2, z), y5 = surfaceAt(x, z - 2);
        if ([y2, y3, y4, y5].some((v) => v === null || Math.abs(v - y) > 1)) continue;
        spots.push({ x, y, z, a, r });
        break;
      }
    }
    const rand = mulberry32(5566);
    const ctx2 = miniCtx();
    if (!RimWindmills.rotorGeo) RimWindmills.rotorGeo = buildRotorGeometry(1.0);
    for (let i = 0; i < spots.length; i++) {
      const sp = spots[i];
      // windmill tower faces outward: local +Z along radial outward => yaw = atan2(x, z)
      const yaw = Math.atan2(sp.x, sp.z);
      buildWindmillTower(ctx2, rand, sp.x, sp.y, sp.z, yaw, 0.95);
      const rotor = new THREE.Mesh(RimWindmills.rotorGeo, mats.matte);
      rotor.castShadow = true;
      const hubH = 0.9 * 0.95 + 6.4 * 0.95 + 0.1;
      rotor.position.set(sp.x + Math.sin(yaw) * 2.08, sp.y + hubH, sp.z + Math.cos(yaw) * 2.08);
      rotor.rotation.y = yaw;
      rotor.rotation.z = i * 1.3;
      this.group.add(rotor);
      this.rotors.push(rotor);
    }
    addCtxMeshes(this.group, ctx2, mats);
  }
  update(dt, time) {
    for (let i = 0; i < this.rotors.length; i++) this.rotors[i].rotation.z -= (0.55 + i * 0.06) * dt;
  }
}

// ===========================================================================
// Facade
// ===========================================================================
export class Dynamics {
  constructor(scene, mats, cloudMat, builders, city, loops) {
    if (!FloatingIslet.rotorGeo) FloatingIslet.rotorGeo = buildRotorGeometry(1.0);
    RimWindmills.rotorGeo = FloatingIslet.rotorGeo;
    this.clock = new SpireClock(scene);
    this.ornaments = new SpireOrnaments(scene, mats);
    this.waterfalls = new Waterfalls(scene, mats, cloudMat, builders, city, loops);
    this.balls = new Balloons(scene, mats);
    this.ships = new Airships(scene, mats);
    this.birds = new Birds(scene);
    this.rimWindmills = new RimWindmills(scene, mats, city, loops, builders);

    const isletDefs = [
      { kind: 'lighthouse', x: -84, y: 2, z: 16, radius: 9.2, seed: 301, yaw: 0.5, shadow: false },
      { kind: 'windmill', x: -76, y: 9, z: -52, radius: 7.8, seed: 302, yaw: 1.1, shadow: false },
      { kind: 'observatory', x: -68, y: 13, z: 76, radius: 8.6, seed: 303, yaw: 0.2, shadow: false },
      { kind: 'sanctuary', x: -16, y: 17, z: -88, radius: 7.6, seed: 304, yaw: 0.6, shadow: false },
      { kind: 'crystal', x: -48, y: 31, z: -56, radius: 4.8, seed: 305, yaw: 0.9, shadow: false },
      { kind: 'waterfall', x: 58, y: -4.5, z: 36, radius: 6.0, seed: 306, yaw: 0.3, shadow: true, stoneTop: false },
    ];
    this.islets = isletDefs.map((d) => new FloatingIslet(scene, mats, cloudMat, d));

    // waterfall sheet for the foreground islet
    const wf = this.islets[5];
    const topC = wf._topAt(0, 0);
    const ang = 1.15; // facing outward toward the default camera side
    this.waterfalls.addSheet(scene, 58 + Math.cos(ang) * 4.4, -4.5 + topC + 0.5, 36 + Math.sin(ang) * 4.4, ang, 1.8, (-4.5 + topC + 0.5) - (TERRAIN.cloudSeaY + 4), null);
    // pool lip blocks
    const lipB = new MeshBuilder();
    lipB.box(58 + Math.cos(ang) * 3.4, -4.5 + topC + 0.35, 36 + Math.sin(ang) * 3.4, 2.0, 0.4, 2.2, 0xcfb792, { skipBottom: false });
    const lip = new THREE.Mesh(lipB.build(), mats.matte);
    scene.add(lip);
  }

  update(dt, time) {
    this.clock.update(time);
    this.ornaments.update(dt, time);
    this.waterfalls.update(dt, time);
    for (const i of this.islets) i.update(dt, time);
    this.balls.update(dt, time);
    this.ships.update(dt, time);
    this.birds.update(dt, time);
    this.rimWindmills.update(dt, time);
  }
}
