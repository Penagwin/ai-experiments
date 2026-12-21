// effects.js — atmosphere: drifting night dust motes, rising sky lanterns
// and occasional shooting stars. All point motion runs in vertex shaders so
// update() only advances a time uniform (plus two meteor state machines).
import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { makeRng, clamp, lerp } from '../util.js';

function discTexture(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const g = cv.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, inner);
  grad.addColorStop(1, outer);
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function streakTexture() {
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 16;
  const g = cv.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 128, 0);
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(0.75, 'rgba(210,225,255,0.85)');
  grad.addColorStop(1, 'rgba(255,255,255,1)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 16);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const POINT_VS = `
uniform float uTime;
uniform float uMode; // 0 = dust, 1 = lantern
attribute float aSeed;
attribute float aSize;
varying float vAlpha;
void main() {
  vec3 p = position;
  if (uMode < 0.5) {
    p.x += sin(uTime * 0.22 + aSeed * 31.0) * 2.2;
    p.y += sin(uTime * 0.17 + aSeed * 53.0) * 1.6;
    p.z += cos(uTime * 0.19 + aSeed * 71.0) * 2.2;
    vAlpha = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * 1.7 + aSeed * 40.0));
  } else {
    float span = 130.0;
    p.y = 2.0 + mod(aSeed * span + uTime * (1.1 + aSeed * 0.9), span);
    p.x += sin(uTime * 0.5 + aSeed * 90.0) * 1.8;
    p.z += cos(uTime * 0.4 + aSeed * 60.0) * 1.8;
    float hFade = 1.0 - smoothstep(span * 0.55, span, p.y - 2.0);
    vAlpha = hFade * (0.7 + 0.3 * sin(uTime * 6.0 + aSeed * 80.0));
  }
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = aSize * (140.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
}`;

const POINT_FS = `
uniform vec3 uColor;
uniform float uOpacity;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.08, d) * vAlpha * uOpacity;
  if (a < 0.01) discard;
  gl_FragColor = vec4(uColor, a);
}`;

export function createEffects(ctx) {
  const { scene, config } = ctx;
  const rng = makeRng(config.seed + 99);
  const group = new THREE.Group();
  group.name = 'effects';
  scene.add(group);

  function makePoints(count, mode, color, place) {
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    const size = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      place(i, pos, seed, size);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMode: { value: mode },
        uColor: { value: new THREE.Color(color) },
        uOpacity: { value: 0 },
      },
      vertexShader: POINT_VS,
      fragmentShader: POINT_FS,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    group.add(pts);
    return pts;
  }

  // night dust motes drifting over the city
  const dust = makePoints(260, 0, 0xbfd4ff, (i, pos, seed, size) => {
    const a = rng.range(0, Math.PI * 2);
    const r = 10 + Math.sqrt(rng()) * 68;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = rng.range(1.5, 34);
    pos[i * 3 + 2] = Math.sin(a) * r;
    seed[i] = rng();
    size[i] = rng.range(0.5, 1.4);
  });

  // warm sky lanterns rising from the city at night
  const lanterns = makePoints(44, 1, 0xffb45e, (i, pos, seed, size) => {
    const a = rng.range(0, Math.PI * 2);
    const r = 4 + Math.sqrt(rng()) * 52;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = 2;
    pos[i * 3 + 2] = Math.sin(a) * r;
    seed[i] = rng();
    size[i] = rng.range(1.6, 3.2);
  });

  // --------------------------------------------------------- shooting stars
  const meteorTex = streakTexture();
  const meteors = [];
  for (let i = 0; i < 2; i++) {
    const mat = new THREE.MeshBasicMaterial({
      map: meteorTex, transparent: true, opacity: 0, toneMapped: false,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(30, 1.7), mat);
    mesh.visible = false;
    mesh.frustumCulled = false;
    group.add(mesh);
    meteors.push({
      mesh, mat, active: false, t: 0, life: 1.3,
      next: rng.range(3, 10) + i * 5,
      from: new THREE.Vector3(), dir: new THREE.Vector3(),
    });
  }

  const _dir = new THREE.Vector3();
  function launchMeteor(m) {
    const a = rng.range(0, Math.PI * 2);
    const r = rng.range(260, 420);
    m.from.set(Math.cos(a) * r, rng.range(180, 330), Math.sin(a) * r);
    // mostly tangential, slightly downward
    _dir.set(-Math.sin(a), rng.range(-0.35, -0.12), Math.cos(a)).normalize();
    m.dir.copy(_dir);
    m.mesh.position.copy(m.from);
    m.mesh.lookAt(_dir.add(m.from));
    m.mesh.rotateY(Math.PI / 2); // plane faces travel direction
    m.t = 0;
    m.life = rng.range(0.9, 1.6);
    m.active = true;
    m.mesh.visible = true;
  }

  // ---------------------------------------------------------------- update
  function update(dt, elapsed, env) {
    const night = env ? (env.nightFactor ?? 0) : 0;
    dust.material.uniforms.uTime.value = elapsed;
    dust.material.uniforms.uOpacity.value = night * 0.8;
    dust.visible = night > 0.04;
    lanterns.material.uniforms.uTime.value = elapsed;
    lanterns.material.uniforms.uOpacity.value = lerp(0.10, 0.95, night);
    lanterns.visible = true; // they glow faintly by day too

    for (const m of meteors) {
      if (!m.active) {
        if (night > 0.5) {
          m.next -= dt;
          if (m.next <= 0) launchMeteor(m);
        }
        continue;
      }
      m.t += dt;
      const k = m.t / m.life;
      if (k >= 1) {
        m.active = false;
        m.mesh.visible = false;
        m.next = rng.range(5, 14);
        continue;
      }
      m.mesh.position.addScaledVector(m.dir, dt * 240);
      const fade = Math.sin(Math.min(1, k) * Math.PI);
      m.mat.opacity = fade * 0.9 * night;
    }
  }

  function dispose() {
    scene.remove(group);
    group.traverse((o) => {
      if (o.isMesh || o.isPoints) {
        o.geometry.dispose();
        if (o.material.map) o.material.map.dispose();
        o.material.dispose();
      }
    });
  }

  return { update, dispose };
}
