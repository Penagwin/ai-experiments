// Voxel cumulus clouds + soft painterly sprite puffs and distant cloud banks.
import * as THREE from 'three';
import { MeshBuilder, lin } from './builder.js';
import { mulberry32, randRange, clamp, TAU, lerp } from './noise.js';

const _c = new THREE.Color();
const _white = new THREE.Color(1, 1, 1);

function makePuffTexture(seed = 5) {
  const size = 256;
  const cv = document.createElement('canvas');
  cv.width = size; cv.height = size;
  const g = cv.getContext('2d');
  const rand = mulberry32(seed);
  g.clearRect(0, 0, size, size);
  // A cluster of overlapping soft lobes kept well inside the canvas so edges always stay at zero alpha.
  for (let i = 0; i < 24; i++) {
    const cx = size * (0.5 + (rand() - 0.5) * 0.42);
    const cy = size * (0.52 + (rand() - 0.5) * 0.3);
    const r = size * randRange(rand, 0.1, 0.2);
    const grd = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    const a = randRange(rand, 0.16, 0.3);
    grd.addColorStop(0, `rgba(255,255,255,${a})`);
    grd.addColorStop(0.5, `rgba(255,255,255,${a * 0.55})`);
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, size, size);
  }
  // Guarantee a smooth, fully transparent border with an elliptical mask.
  g.globalCompositeOperation = 'destination-in';
  const mask = g.createRadialGradient(size * 0.5, size * 0.52, 0, size * 0.5, size * 0.52, size * 0.5);
  mask.addColorStop(0.0, 'rgba(0,0,0,1)');
  mask.addColorStop(0.62, 'rgba(0,0,0,0.92)');
  mask.addColorStop(0.86, 'rgba(0,0,0,0.35)');
  mask.addColorStop(1.0, 'rgba(0,0,0,0)');
  g.fillStyle = mask;
  g.fillRect(0, 0, size, size);
  g.globalCompositeOperation = 'source-over';
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}

function buildCloudGeometry(seed) {
  const rand = mulberry32(seed);
  const b = new MeshBuilder();
  const whites = [0xfffbf5, 0xfff6ee, 0xfff2ec, 0xffffff, 0xfbf2f4, 0xfff4e6];
  const put = (x, y, z, sx, sy, sz, k) => {
    const c = lin(whites[Math.floor(rand() * whites.length)]);
    b.box(x, y, z, sx, sy, sz, [c[0] * k, c[1] * k, c[2] * k], {
      skipBottom: false, faceShade: { py: 1.1, ny: 0.82, px: 0.95, nx: 1.05, pz: 0.99, nz: 0.92 },
    });
  };
  const s = randRange(rand, 0.88, 1.12);
  const jx = () => randRange(rand, -0.07, 0.07);
  // terraced cumulus dome: wide base, softly stepping inward and upward
  const layers = [
    [-0.26, 1.54, 0.3, 0.94, 0.93],
    [-0.07, 1.42, 0.28, 0.88, 0.98],
    [0.1, 1.26, 0.26, 0.82, 1.02],
    [0.27, 1.06, 0.26, 0.73, 1.04],
    [0.43, 0.84, 0.24, 0.62, 1.05],
    [0.58, 0.62, 0.23, 0.5, 1.06],
    [0.71, 0.4, 0.2, 0.38, 1.06],
  ];
  for (const [y, w, h, d, k] of layers) put(jx(), y, jx() * 0.55, w * s, h, d * s, k);
  // shoulder puffs break up the symmetry
  const side = rand() < 0.5 ? -1 : 1;
  put(side * randRange(rand, 0.56, 0.72), -0.04, randRange(rand, -0.14, 0.14), randRange(rand, 0.42, 0.56), 0.32, randRange(rand, 0.5, 0.64), 0.98);
  put(side * randRange(rand, 0.42, 0.56), 0.22, randRange(rand, -0.14, 0.14), randRange(rand, 0.34, 0.46), 0.28, randRange(rand, 0.4, 0.5), 1.02);
  put(-side * randRange(rand, 0.52, 0.68), -0.1, randRange(rand, -0.16, 0.16), randRange(rand, 0.36, 0.5), 0.28, randRange(rand, 0.44, 0.58), 0.96);
  put(-side * randRange(rand, 0.18, 0.3), 0.58, randRange(rand, -0.1, 0.1), randRange(rand, 0.28, 0.4), 0.24, randRange(rand, 0.32, 0.42), 1.05);
  // little underbelly
  put(-side * 0.25, -0.44, 0.02, 0.78 * s, 0.2, 0.56 * s, 0.92);
  return b.build();
}

export class CloudField {
  constructor(scene, material) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);
    this.templates = [];
    for (let i = 0; i < 8; i++) this.templates.push(buildCloudGeometry(1000 + i * 37));
    this.clouds = [];

    // --- soft sprite layer (horizon banks + mist around voxel clouds) ---
    const puffTex = makePuffTexture(9);
    this.spriteMatWarm = new THREE.SpriteMaterial({ map: puffTex, color: 0xffe3c8, transparent: true, opacity: 0.62, depthWrite: false, fog: false });
    this.spriteMatCool = new THREE.SpriteMaterial({ map: puffTex, color: 0xd6b8da, transparent: true, opacity: 0.5, depthWrite: false, fog: false });
    this.spriteMatBright = new THREE.SpriteMaterial({ map: puffTex, color: 0xfff6ea, transparent: true, opacity: 0.55, depthWrite: false, fog: false });
    this.sprites = [];
    this.banks = [];
    const rand = mulberry32(88123);
    const addSprite = (mat, x, y, z, w, h, order = 0, drift = 0) => {
      const sp = new THREE.Sprite(mat);
      sp.position.set(x, y, z);
      sp.scale.set(w, h, 1);
      sp.renderOrder = order;
      this.group.add(sp);
      const rec = { sp, x, y, z, angle: Math.atan2(z, x), radius: Math.hypot(x, z), y0: y, drift, phase: rand() * TAU, w, h };
      this.sprites.push(rec);
      return rec;
    };

    const add = (template, angle, radius, y, scale, angularSpeed, opts = {}) => {
      const mesh = new THREE.Mesh(this.templates[template % this.templates.length], material);
      mesh.castShadow = false; mesh.receiveShadow = false;
      mesh.scale.setScalar(scale);
      mesh.rotation.y = rand() * TAU;
      this.group.add(mesh);
      const c = { mesh, angle, radius, baseY: y, scale, angularSpeed, bobAmp: opts.bobAmp ?? 0.8, bobSpeed: opts.bobSpeed ?? 0.07, phase: rand() * TAU, baseRot: mesh.rotation.y, rotAmp: opts.rotAmp ?? 0.045, radiusAmp: opts.radiusAmp ?? 1.4, radiusSpeed: 0.04 + rand() * 0.03 };
      this.clouds.push(c);
      // soft halo puffs attached to the larger clouds
      if (opts.halo) {
        const n = opts.halo;
        for (let i = 0; i < n; i++) {
          const ox = randRange(rand, -0.7, 0.7) * scale, oy = randRange(rand, -0.15, 0.25) * scale, oz = randRange(rand, -0.4, 0.4) * scale;
          const mat = i % 2 === 0 ? this.spriteMatBright : this.spriteMatCool;
          const rec = addSprite(mat, Math.cos(angle) * radius + ox, y + oy, Math.sin(angle) * radius + oz, scale * randRange(rand, 1.9, 2.8), scale * randRange(rand, 0.9, 1.4), 1);
          rec.follow = c;
          rec.off = new THREE.Vector3(ox, oy, oz);
        }
      }
    };

    // --- low cloud ring hugging the island's base (below all camera flight paths) ---
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + randRange(rand, -0.15, 0.15);
      const r = randRange(rand, 63, 98);
      const y = randRange(rand, -27, -14);
      const s = randRange(rand, 6.2, 10.8);
      add(i, a, r, y, s, randRange(rand, 0.004, 0.0075), { bobAmp: 0.7, halo: 1 });
    }
    // --- mid clouds beyond the camera's orbit (background cumulus) ---
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU + randRange(rand, -0.18, 0.18);
      const r = randRange(rand, 136, 186);
      const y = randRange(rand, 5, 44);
      const s = randRange(rand, 6.0, 12.0);
      add(i + 1, a, r, y, s, randRange(rand, 0.003, 0.006), { bobAmp: 1.2, halo: 1 });
    }
    // --- tall distant cumulus towers on the horizon ---
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * TAU + randRange(rand, -0.12, 0.12) + 0.18;
      const r = randRange(rand, 205, 320);
      const y = randRange(rand, 8, 56);
      const s = randRange(rand, 13, 25);
      add(i + 3, a, r, y, s, randRange(rand, 0.0012, 0.0026), { bobAmp: 1.8, bobSpeed: 0.035, rotAmp: 0.02, radiusAmp: 2.5 });
    }
    // --- small wisps just outside the rim ---
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + randRange(rand, -0.3, 0.3);
      const r = randRange(rand, 66, 86);
      const y = randRange(rand, -3, 12);
      const s = randRange(rand, 1.8, 3.2);
      add(i + 5, a, r, y, s, randRange(rand, 0.006, 0.01), { bobAmp: 0.5, bobSpeed: 0.11, radiusAmp: 0.8 });
    }

    // --- soft horizon cloud banks: layered warm tops and cool bases make a continuous cloud wall ---
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * TAU + randRange(rand, -0.11, 0.11);
      const r = randRange(rand, 340, 460);
      const w = randRange(rand, 210, 340), h = w * randRange(rand, 0.34, 0.5);
      const y = randRange(rand, 10, 46);
      const mat = i % 3 === 0 ? this.spriteMatBright : (i % 3 === 1 ? this.spriteMatWarm : this.spriteMatCool);
      const rec = addSprite(mat, Math.cos(a) * r, y, Math.sin(a) * r, w, h, -2, randRange(rand, 0.0004, 0.001));
      rec.horizon = true;
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + randRange(rand, -0.18, 0.18) + 0.1;
      const r = randRange(rand, 250, 350);
      const w = randRange(rand, 110, 210), h = w * randRange(rand, 0.3, 0.42);
      const y = randRange(rand, -6, 18);
      const mat = i % 2 === 0 ? this.spriteMatWarm : this.spriteMatCool;
      const rec = addSprite(mat, Math.cos(a) * r, y, Math.sin(a) * r, w, h, -1, randRange(rand, 0.0006, 0.0016));
      rec.horizon = true;
    }
    // low soft banks that feather the sea plane around the island
    for (let i = 0; i < 10; i++) {
      const a = rand() * TAU;
      const r = randRange(rand, 100, 190);
      const w = randRange(rand, 70, 140), h = w * randRange(rand, 0.26, 0.36);
      const mat = rand() < 0.5 ? this.spriteMatWarm : this.spriteMatCool;
      const rec = addSprite(mat, Math.cos(a) * r, randRange(rand, -28, -20), Math.sin(a) * r, w, h, -1, randRange(rand, 0.0008, 0.002));
      rec.horizon = true;
    }
  }

  /** Re-tint the soft sprites to match the active lighting preset. */
  setPalette(state) {
    // Blend sprite tint and opacity continuously with the sky's star value so time-of-day
    // transitions never pop, regardless of which preset pair is cross-fading.
    const t = clamp((state.starOpacity - 0.55) / 0.4, 0, 1);
    const w = t * t * (3 - 2 * t);
    const duskK = clamp(state.starOpacity / 0.45, 0, 1);
    const warm = this.spriteMatWarm.color;
    warm.copy(state.skyCloudLit).lerp(state.sunColor, 0.18);
    _c.copy(state.skyCloudShadow).lerp(state.sunColor, 0.38);
    warm.lerp(_c, w);
    const cool = this.spriteMatCool.color;
    cool.copy(state.skyCloudShadow).lerp(state.skyMid, 0.25).multiplyScalar(1.15);
    _c.copy(state.seaDeep).lerp(state.skyMid, 0.55);
    cool.lerp(_c, w);
    const bright = this.spriteMatBright.color;
    bright.copy(state.skyCloudLit).lerp(_white, 0.45);
    _c.copy(state.skyCloudLit).multiplyScalar(0.82);
    bright.lerp(_c, w);
    this.spriteMatWarm.opacity = lerp(lerp(0.7, 0.66, duskK), 0.3, w);
    this.spriteMatCool.opacity = lerp(lerp(0.56, 0.52, duskK), 0.34, w);
    this.spriteMatBright.opacity = lerp(lerp(0.64, 0.52, duskK), 0.24, w);
    this.spriteMatWarm.needsUpdate = true;
    this.spriteMatCool.needsUpdate = true;
    this.spriteMatBright.needsUpdate = true;
  }

  update(dt, time) {
    for (const c of this.clouds) {
      c.angle += c.angularSpeed * dt;
      const r = c.radius + Math.sin(time * c.radiusSpeed + c.phase) * c.radiusAmp;
      const p = c.mesh.position;
      p.set(Math.cos(c.angle) * r, c.baseY + Math.sin(time * c.bobSpeed + c.phase) * c.bobAmp, Math.sin(c.angle) * r);
      c.mesh.rotation.y = c.baseRot + Math.sin(time * 0.045 + c.phase) * c.rotAmp;
      c.curX = p.x; c.curY = p.y; c.curZ = p.z;
    }
    for (const s of this.sprites) {
      if (s.follow) {
        const c = s.follow;
        s.sp.position.set(c.mesh.position.x + s.off.x, c.mesh.position.y + s.off.y, c.mesh.position.z + s.off.z);
      } else if (s.horizon) {
        s.angle += s.drift * dt;
        s.sp.position.set(Math.cos(s.angle) * s.radius, s.y0 + Math.sin(time * 0.02 + s.phase) * 1.5, Math.sin(s.angle) * s.radius);
      }
    }
  }
}
