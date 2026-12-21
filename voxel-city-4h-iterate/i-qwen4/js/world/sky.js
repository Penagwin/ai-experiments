// sky.js — sky dome, sun/moon, stars, and the per-frame `env` lighting state.
// Owns: scene.background dome group, star field. Does NOT own lights (main.js does).
import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { clamp, lerp, wrap01, makeRng } from '../util.js';

// smoothstep with explicit edges (util.js smoothstep is single-arg).
const sstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

// --- palette keyframes (authored as sRGB hex; three converts to working space)
const PAL = {
  day: {
    zenith: 0x3d7ad4, horizon: 0xbdd6ee, fog: 0xb4cfe8,
    sun: 0xfff2dc, sunI: 2.2,
    hemiSky: 0xbdd7f5, hemiGround: 0x5c6a55, hemiI: 0.5,
    exposure: 0.98, density: 0.0016,
  },
  dusk: {
    zenith: 0x453a78, horizon: 0xff9e63, fog: 0xe09a72,
    sun: 0xff8a3d, sunI: 1.55,
    hemiSky: 0x8a7aa8, hemiGround: 0x60523f, hemiI: 0.42,
    exposure: 1.0, density: 0.0019,
  },
  night: {
    zenith: 0x070d24, horizon: 0x1a2450, fog: 0x111b3e,
    sun: 0x9fb4ff, sunI: 0.32,
    hemiSky: 0x26355e, hemiGround: 0x18223c, hemiI: 0.2,
    exposure: 0.95, density: 0.0021,
  },
};



export function createSky(ctx) {
  const { scene, camera, config } = ctx;
  const dayLength = config.dayLength;

  // ------------------------------------------------------------------ env
  const env = {
    sunDir: new THREE.Vector3(0, 1, 0),
    dayFactor: 1,
    nightFactor: 0,
    clockHours: 12,
    isNight: false,
    fogColor: new THREE.Color(PAL.day.fog),
    fogDensity: PAL.day.density,
    sunColor: new THREE.Color(PAL.day.sun),
    sunIntensity: PAL.day.sunI,
    hemiSky: new THREE.Color(PAL.day.hemiSky),
    hemiGround: new THREE.Color(PAL.day.hemiGround),
    hemiIntensity: PAL.day.hemiI,
    exposure: PAL.day.exposure,
  };

  // scratch colors for blending (no per-frame allocation)
  const cZenith = new THREE.Color(), cHorizon = new THREE.Color(), cFog = new THREE.Color();
  const cSun = new THREE.Color(), cHemiSky = new THREE.Color(), cHemiGround = new THREE.Color();
  const sZenith = new THREE.Color(), sHorizon = new THREE.Color(), sFog = new THREE.Color();
  const sSun = new THREE.Color(), sHemiSky = new THREE.Color(), sHemiGround = new THREE.Color();

  // ------------------------------------------------------------- sky group
  // Everything sky-ish lives in a group that follows the camera so the dome
  // never gets "outrun" and the horizon stays put.
  const skyGroup = new THREE.Group();
  skyGroup.renderOrder = -10;
  scene.add(skyGroup);

  // --- dome
  const domeUniforms = {
    uZenith: { value: cZenith },
    uHorizon: { value: cHorizon },
    uSunColor: { value: cSun },
    uSunDir: { value: env.sunDir },
    uDusk: { value: 0 },
    uNight: { value: 0 },
  };
  const domeMat = new THREE.ShaderMaterial({
    uniforms: domeUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: /* glsl */`
      varying vec3 vDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vDir = normalize(wp.xyz - cameraPosition);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */`
      uniform vec3 uZenith, uHorizon, uSunColor, uSunDir;
      uniform float uDusk, uNight;
      varying vec3 vDir;
      void main() {
        vec3 dir = normalize(vDir);
        float h = dir.y;
        // vertical gradient
        float t = pow(smoothstep(0.0, 1.0, max(h, 0.0)), 0.58);
        vec3 col = mix(uHorizon, uZenith, t);
        // below-horizon fade toward fog tone
        col = mix(uHorizon * 0.82, col, smoothstep(-0.3, 0.02, h));
        // sun halo + dusk scatter
        float sd = max(dot(dir, uSunDir), 0.0);
        float halo = pow(sd, 90.0) * 1.35 + pow(sd, 9.0) * 0.30;
        halo += pow(sd, 3.0) * uDusk * 0.30;
        col += uSunColor * halo * (1.0 - uNight * 0.75);
        // moon glow (opposite side)
        float md = max(dot(dir, -uSunDir), 0.0);
        col += vec3(0.62, 0.72, 1.0) * (pow(md, 260.0) * 0.9 + pow(md, 24.0) * 0.10) * uNight;
        // dither against banding
        float d = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
        col += (d - 0.5) * (1.6 / 255.0);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 20), domeMat);
  dome.renderOrder = -10;
  skyGroup.add(dome);

  // --- stars
  const starCount = 1400;
  const rng = makeRng(1337);
  const sPos = new Float32Array(starCount * 3);
  const sSize = new Float32Array(starCount);
  const sPhase = new Float32Array(starCount);
  const sTint = new Float32Array(starCount);
  // milky-way band normal (fixed great circle)
  const bandN = new THREE.Vector3(0.42, 0.78, -0.46).normalize();
  const tmpDir = new THREE.Vector3();
  for (let i = 0; i < starCount; i++) {
    // sample direction; 45% biased into the band
    let tries = 0;
    do {
      tmpDir.set(rng.range(-1, 1), rng.range(-1, 1), rng.range(-1, 1));
      if (tmpDir.lengthSq() < 0.01) continue;
      tmpDir.normalize();
      tries++;
    } while (i % 100 < 45 && Math.abs(tmpDir.dot(bandN)) > 0.16 && tries < 24);
    if (tmpDir.y < -0.15) tmpDir.y = -0.15 - (tmpDir.y + 0.15) * 0.2; // keep above lower dome
    const r = 850;
    sPos[i * 3] = tmpDir.x * r;
    sPos[i * 3 + 1] = tmpDir.y * r;
    sPos[i * 3 + 2] = tmpDir.z * r;
    sSize[i] = rng.range(1.2, 4.2) * (i % 100 < 45 ? 0.7 : 1.0);
    sPhase[i] = rng.range(0, Math.PI * 2);
    sTint[i] = rng.range(0, 1);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(sSize, 1));
  starGeo.setAttribute('aPhase', new THREE.BufferAttribute(sPhase, 1));
  starGeo.setAttribute('aTint', new THREE.BufferAttribute(sTint, 1));
  const starUniforms = {
    uTime: { value: 0 },
    uNight: { value: 0 },
  };
  const starMat = new THREE.ShaderMaterial({
    uniforms: starUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
    vertexShader: /* glsl */`
      attribute float aSize, aPhase, aTint;
      uniform float uTime, uNight;
      varying float vAlpha;
      varying float vTint;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float tw = 0.62 + 0.38 * sin(uTime * (1.2 + fract(aPhase) * 1.7) + aPhase * 7.0);
        vAlpha = tw * uNight;
        vTint = aTint;
        gl_PointSize = aSize * (620.0 / -mv.z) * (0.8 + 0.2 * tw);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */`
      varying float vAlpha;
      varying float vTint;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        float a = smoothstep(0.5, 0.08, d) * vAlpha;
        if (a < 0.003) discard;
        vec3 col = mix(vec3(0.75, 0.82, 1.0), vec3(1.0, 0.9, 0.78), vTint);
        gl_FragColor = vec4(col * a, a);
      }
    `,
  });
  const stars = new THREE.Points(starGeo, starMat);
  stars.renderOrder = -9;
  stars.frustumCulled = false;
  skyGroup.add(stars);

  // --- sun & moon sprites (canvas radial gradients)
  function discTexture(draw) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 128;
    const g = cv.getContext('2d');
    draw(g);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
  const sunTex = discTexture((g) => {
    const grad = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, 'rgba(255,252,240,1)');
    grad.addColorStop(0.18, 'rgba(255,240,205,0.95)');
    grad.addColorStop(0.45, 'rgba(255,205,130,0.35)');
    grad.addColorStop(1, 'rgba(255,180,90,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
  });
  const moonTex = discTexture((g) => {
    const grad = g.createRadialGradient(64, 64, 6, 64, 64, 62);
    grad.addColorStop(0, 'rgba(235,240,255,1)');
    grad.addColorStop(0.30, 'rgba(210,222,250,0.9)');
    grad.addColorStop(0.42, 'rgba(160,180,230,0.28)');
    grad.addColorStop(1, 'rgba(120,140,200,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    // crescent bite
    g.globalCompositeOperation = 'destination-out';
    g.beginPath();
    g.arc(84, 52, 34, 0, Math.PI * 2);
    g.fill();
  });
  const sunSprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: sunTex, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, fog: false,
  }));
  sunSprite.scale.setScalar(120);
  const moonSprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: moonTex, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, fog: false,
  }));
  moonSprite.scale.setScalar(70);
  sunSprite.renderOrder = -8;
  moonSprite.renderOrder = -8;
  skyGroup.add(sunSprite, moonSprite);

  // ---------------------------------------------------------------- aurora
  // A curved additive ribbon high in the north, visible at deep night.
  const auroraGeo = new THREE.CylinderGeometry(740, 780, 210, 96, 1, true, Math.PI * 0.7, 2.4);
  const auroraMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 } },
    vertexShader: /* glsl */`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        float wave = sin(vUv.x * 34.0 + uTime * 0.5) * 0.5
                   + sin(vUv.x * 17.0 - uTime * 0.33) * 0.35;
        float band = smoothstep(0.02, 0.3, vUv.y) * (1.0 - smoothstep(0.5, 0.98, vUv.y));
        float curtain = 0.45 + 0.55 * (0.5 + 0.5 * sin(vUv.x * 120.0 + uTime * 1.1 + wave * 4.0));
        float a = band * curtain * uOpacity;
        if (a < 0.004) discard;
        vec3 col = mix(vec3(0.18, 0.95, 0.55), vec3(0.25, 0.45, 0.95),
                       clamp(vUv.y * 0.8 + wave * 0.1, 0.0, 1.0));
        gl_FragColor = vec4(col * a, a);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const aurora = new THREE.Mesh(auroraGeo, auroraMat);
  aurora.position.y = 140;
  aurora.renderOrder = -9;
  aurora.frustumCulled = false;
  skyGroup.add(aurora);

  // -------------------------------------------------------- shooting stars
  // Pooled additive streaks that cross the upper dome at deep night.
  const SHOOT_N = 3;
  const shootGeo = new THREE.PlaneGeometry(1, 1);
  const shootRng = makeRng(config.seed + 99);
  const shoots = [];
  for (let i = 0; i < SHOOT_N; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xd6e6ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(shootGeo, mat);
    mesh.visible = false;
    mesh.frustumCulled = false;
    mesh.renderOrder = -8;
    skyGroup.add(mesh);
    shoots.push({
      mesh, mat, t: 0, life: 0, speed: 0, len: 0,
      start: new THREE.Vector3(), dir: new THREE.Vector3(),
    });
  }
  let shootTimer = 5;
  let shootCursor = 0;
  let shootActive = 0;
  // scratch (no per-frame allocation)
  const ssX = new THREE.Vector3(), ssY = new THREE.Vector3(), ssZ = new THREE.Vector3();
  const ssPos = new THREE.Vector3(), ssToCam = new THREE.Vector3();
  const ssBasis = new THREE.Matrix4();

  // ---------------------------------------------------------------- update
  let simTime = 0;

  function update(dt, elapsed) {
    simTime = elapsed;
    const t01 = wrap01(elapsed / dayLength + config.startTime);
    const hours = t01 * 24;
    env.clockHours = hours;

    // Sun elevation/azimuth: rises +x at 06:00, zenith 12:00, sets -x at 18:00.
    const E = (hours - 6) / 12 * Math.PI; // -PI..PI across the day
    const sinE = Math.sin(E);
    env.sunDir.set(Math.cos(E), sinE, -0.28).normalize();

    const dayMix = sstep(-0.06, 0.28, sinE);
    const duskMix = Math.max(0, 1 - Math.abs(sinE) / 0.32);
    const nightMix = 1 - dayMix;
    env.dayFactor = dayMix;
    env.nightFactor = nightMix;
    env.isNight = nightMix > 0.75;

    // Blend palettes: night -> day, then pull toward dusk near the horizon.
    const D = PAL.day, K = PAL.dusk, N = PAL.night;
    sZenith.setHex(D.zenith); sHorizon.setHex(D.horizon); sFog.setHex(D.fog);
    sSun.setHex(D.sun); sHemiSky.setHex(D.hemiSky); sHemiGround.setHex(D.hemiGround);
    cZenith.setHex(N.zenith).lerp(sZenith, dayMix);
    cHorizon.setHex(N.horizon).lerp(sHorizon, dayMix);
    cFog.setHex(N.fog).lerp(sFog, dayMix);
    cSun.setHex(N.sun).lerp(sSun, dayMix);
    cHemiSky.setHex(N.hemiSky).lerp(sHemiSky, dayMix);
    cHemiGround.setHex(N.hemiGround).lerp(sHemiGround, dayMix);
    if (duskMix > 0) {
      const w = duskMix * 0.85;
      sZenith.setHex(K.zenith); sHorizon.setHex(K.horizon); sFog.setHex(K.fog);
      sSun.setHex(K.sun); sHemiSky.setHex(K.hemiSky); sHemiGround.setHex(K.hemiGround);
      cZenith.lerp(sZenith, w);
      cHorizon.lerp(sHorizon, w);
      cFog.lerp(sFog, w);
      cSun.lerp(sSun, w);
      cHemiSky.lerp(sHemiSky, w);
      cHemiGround.lerp(sHemiGround, w);
    }
    env.fogColor.copy(cFog);
    env.fogDensity = lerp(lerp(N.density, D.density, dayMix), K.density, duskMix * 0.8);
    env.sunColor.copy(cSun);
    env.sunIntensity = lerp(lerp(N.sunI, D.sunI, dayMix), K.sunI, duskMix * 0.8);
    env.hemiSky.copy(cHemiSky);
    env.hemiGround.copy(cHemiGround);
    env.hemiIntensity = lerp(lerp(N.hemiI, D.hemiI, dayMix), K.hemiI, duskMix * 0.8);
    env.exposure = lerp(lerp(N.exposure, D.exposure, dayMix), K.exposure, duskMix * 0.8);

    // Dome uniforms
    domeUniforms.uDusk.value = duskMix;
    domeUniforms.uNight.value = nightMix;
    starUniforms.uTime.value = simTime;
    starUniforms.uNight.value = Math.pow(nightMix, 1.4);
    auroraMat.uniforms.uTime.value = simTime;
    // aurora keyed to sun elevation, not dayMix: sun below ~-0.3 sinE means
    // the sky has actually gone dark (dayMix saturates right at sunset).
    const auroraMix = clamp((-sinE - 0.3) / 0.5, 0, 1);
    auroraMat.uniforms.uOpacity.value = Math.pow(auroraMix, 1.6) * 0.6;
    aurora.visible = auroraMix > 0.02;

    // shooting stars only once the sun is well below the horizon
    const shootGate = clamp((-sinE - 0.45) / 0.35, 0, 1);
    shootTimer -= dt;
    if (shootTimer <= 0) {
      shootTimer = shootRng.range(5, 14);
      if (shootGate > 0.2) {
        let s = null;
        for (let i = 0; i < SHOOT_N; i++) {
          const q = shoots[(shootCursor + i) % SHOOT_N];
          if (q.life <= q.t) { s = q; shootCursor = (shootCursor + i + 1) % SHOOT_N; break; }
        }
        if (s) {
          // spawn in the hemisphere the camera currently faces, so streaks
          // land in view instead of behind it
          const azCam = Math.atan2(camera.position.z, camera.position.x);
          const az = azCam + Math.PI + shootRng.range(-1.0, 1.0);
          const el = shootRng.range(0.1, 0.3); // radians above horizon
          const R = 700;
          s.start.set(
            Math.cos(az) * Math.cos(el) * R,
            Math.sin(el) * R,
            Math.sin(az) * Math.cos(el) * R,
          );
          // travel direction: tangential, slightly downward
          s.dir.set(-Math.sin(az), shootRng.range(-0.25, -0.05), Math.cos(az)).normalize();
          s.t = 0;
          s.life = shootRng.range(0.7, 1.1);
          s.speed = shootRng.range(180, 260);
          s.len = shootRng.range(20, 34);
          s.mesh.visible = true;
        }
      }
    }
    shootActive = 0;
    for (let i = 0; i < SHOOT_N; i++) {
      const s = shoots[i];
      if (s.life <= s.t) { s.mat.opacity = 0; continue; }
      shootActive++;
      s.t += dt;
      const k = clamp(s.t / s.life, 0, 1);
      ssPos.copy(s.start).addScaledVector(s.dir, s.speed * s.t);
      // billboard basis: local X along travel, local Z toward camera
      ssToCam.copy(camera.position).sub(ssPos).normalize();
      ssX.copy(s.dir).addScaledVector(ssToCam, -ssX.copy(s.dir).dot(ssToCam)).normalize();
      ssY.crossVectors(ssToCam, ssX).normalize();
      ssBasis.makeBasis(ssX, ssY, ssToCam);
      s.mesh.quaternion.setFromRotationMatrix(ssBasis);
      s.mesh.position.copy(ssPos);
      const fade = Math.sin(Math.PI * k);
      s.mesh.scale.set(s.len * (0.6 + 0.4 * fade), 3.2, 1);
      s.mat.opacity = fade * shootGate;
      if (k >= 1) { s.mesh.visible = false; s.life = s.t; }
    }

    // Sun/moon placement + fade
    sunSprite.position.copy(env.sunDir).multiplyScalar(820);
    moonSprite.position.copy(env.sunDir).multiplyScalar(-820);
    sunSprite.material.opacity = clamp(sinE * 5, 0, 1) * (1 - nightMix * 0.4);
    moonSprite.material.opacity = Math.pow(nightMix, 1.2) * clamp(-sinE * 4 + 0.4, 0, 1);
    sunSprite.visible = sunSprite.material.opacity > 0.01;
    moonSprite.visible = moonSprite.material.opacity > 0.01;

    // Keep the sky centered on the camera.
    skyGroup.position.copy(camera.position);
  }

  function dispose() {
    scene.remove(skyGroup);
    dome.geometry.dispose();
    domeMat.dispose();
    starGeo.dispose();
    starMat.dispose();
    sunTex.dispose();
    moonTex.dispose();
    sunSprite.material.dispose();
    moonSprite.material.dispose();
    auroraGeo.dispose();
    auroraMat.dispose();
    shootGeo.dispose();
    for (const s of shoots) s.mat.dispose();
  }

  function debugShoots() {
    return shoots.map((s) => ({
      vis: s.mesh.visible,
      op: s.mat.opacity,
      pos: s.mesh.position.toArray().map((v) => Math.round(v)),
      t: +s.t.toFixed(2),
      life: +s.life.toFixed(2),
    }));
  }

  return { update, dispose, getEnv: () => env, activeShoots: () => shootActive, debugShoots };
}