import * as THREE from 'three';

/**
 * Weather system: day/night sun orbit, weather scheduler (clear -> cloudy ->
 * rain -> storm) with smooth fog/sky/light/wind transitions, sea-of-clouds
 * far below the city, mid-level puffy cloud clusters, Points-based rain,
 * storm lightning (engine.flash), moon, and time-of-day advancement.
 *
 * Owns 4 draw calls: cloud sea (InstancedMesh), mid clouds (InstancedMesh),
 * rain (Points), moon (Mesh).
 */

const CYCLE = ['clear', 'cloudy', 'rain', 'storm'];

// Per-weather target parameters (interpolated by `cur` each frame).
// fog: extra fog density, gray: gray tint amount, dim: sky/sun dimming,
// wind: target wind speed, rain: rain visibility 0..1, starBlock: star/moon fade.
const PARAMS = {
  clear:  { fog: 0.0000, gray: 0.00, dim: 0.00, wind: 2.4, rain: 0.00, starBlock: 0.00 },
  cloudy: { fog: 0.0009, gray: 0.35, dim: 0.18, wind: 4.2, rain: 0.00, starBlock: 0.45 },
  rain:   { fog: 0.0024, gray: 0.75, dim: 0.35, wind: 6.0, rain: 0.85, starBlock: 0.80 },
  storm:  { fog: 0.0034, gray: 0.95, dim: 0.55, wind: 9.5, rain: 1.00, starBlock: 0.90 },
};

const CLUSTER_COUNT = 28;     // mid-level puffy cloud clusters
const RAIN_MAX = 1500;
const SPAN = 520;             // cloud drift wrap half-extent
const RAIN_HALF = 60;         // rain box half-size around camera target
const RAIN_TOP = 75;          // rain box top above camera target
const RAIN_SPAN = 140;        // rain box vertical span

function wrapCoord(v) {
  return ((v + SPAN) % (SPAN * 2) + SPAN * 2) % (SPAN * 2) - SPAN;
}

// Merge several translated spheres into one non-indexed geometry (cluster blob).
function makeBlobGeometry(rng) {
  const parts = [];
  const n = 5 + ((rng() * 4) | 0);
  let total = 0;
  for (let i = 0; i < n; i++) {
    const r = 3.5 + rng() * 4;
    const g = new THREE.SphereGeometry(r, 9, 7).toNonIndexed();
    g.translate((rng() - 0.5) * 16, (rng() - 0.5) * 5, (rng() - 0.5) * 16);
    parts.push(g);
    total += g.attributes.position.count;
  }
  const pos = new Float32Array(total * 3);
  const norm = new Float32Array(total * 3);
  let o = 0;
  for (const g of parts) {
    pos.set(g.attributes.position.array, o * 3);
    norm.set(g.attributes.normal.array, o * 3);
    o += g.attributes.position.count;
    g.dispose();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
  return geo;
}

export function createWeather(sim) {
  const { engine } = sim;
  const rng = sim.rng;

  // ---- palettes ----
  const dayTop = new THREE.Color(0x2f6dd4), dayHor = new THREE.Color(0xb8d4e8);
  const duskTop = new THREE.Color(0x3a3a6e), duskHor = new THREE.Color(0xe8935a);
  const nightTop = new THREE.Color(0x0a0e1e), nightHor = new THREE.Color(0x1a2233);
  const stormTop = new THREE.Color(0x2b323e), stormHor = new THREE.Color(0x4a525e);
  const cloudDay = new THREE.Color(0xf2f5f8), cloudNight = new THREE.Color(0x27304a);
  const cloudDusk = new THREE.Color(0xf0a878), cloudGray = new THREE.Color(0x5c646e);
  const flashColor = new THREE.Color(0xbcd2ff);
  const sunWarm = new THREE.Color(0xffe8c0), sunDusk = new THREE.Color(0xff9a4a);
  const sunRain = new THREE.Color(0x9aa4b0);
  const fogWhite = new THREE.Color(0xffffff), fogGray = new THREE.Color(0x646c76);
  const tc = new THREE.Color(), hc = new THREE.Color();

  // ---- interpolated weather state ----
  const start = PARAMS[sim.state.weather] ? sim.state.weather : 'clear';
  const cur = { ...PARAMS[start] };

  // ---- scheduler ----
  let cycIdx = Math.max(0, CYCLE.indexOf(start));
  const duration = (w) => ({
    clear: 30 + rng() * 30, cloudy: 20 + rng() * 20,
    rain: 15 + rng() * 15, storm: 10 + rng() * 12,
  }[w]);
  let phaseTimer = duration(CYCLE[cycIdx]);

  // ---- wind ----
  let windAng = Math.atan2(sim.state.wind.z, sim.state.wind.x) || 0.4;

  // ---- lightning ----
  let strikeTimer = 3 + rng() * 5;
  let flashEnv = 0;          // 1 -> 0 envelope
  let flashSeed = 0;
  let doubleDelay = -1;      // >0: seconds until a queued second flicker

  // ---- sea of clouds: two parallax shader planes with fbm alpha ----
  const cloudMat = new THREE.MeshLambertMaterial({
    color: 0xf2f5f8, transparent: true, opacity: 0.95,
  });
  // Tileable fbm baked once into a texture: the sea shader then costs two
  // texture fetches per pixel instead of five octaves of value noise.
  function makeSeaTexture() {
    const S = 256, P = 32;
    const cv = document.createElement('canvas');
    cv.width = cv.height = S;
    const ctx = cv.getContext('2d');
    const img = ctx.createImageData(S, S);
    const hash = (x, y) => {
      let h = (x * 374761393 + y * 668265263) | 0;
      h = (h ^ (h >>> 13)) | 0;
      h = Math.imul(h, 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    };
    const tnoise = (x, y, per) => {
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
      const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
      const m = (a) => ((a % per) + per) % per;
      const a = hash(m(xi), m(yi)), b = hash(m(xi + 1), m(yi));
      const c = hash(m(xi), m(yi + 1)), d = hash(m(xi + 1), m(yi + 1));
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };
    for (let j = 0; j < S; j++) {
      for (let i = 0; i < S; i++) {
        let s = 0, amp = 0.5;
        for (let o = 0; o < 5; o++) {
          const per = P << o;
          s += amp * tnoise((i / S) * per, (j / S) * per, per);
          amp *= 0.5;
        }
        const val = Math.min(255, Math.max(0, (s / 0.97) * 255));
        const k = (j * S + i) * 4;
        img.data[k] = val; img.data[k + 1] = val; img.data[k + 2] = val; img.data[k + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    return tex;
  }
  const seaTex = makeSeaTexture();

  const SEA_FRAG = `
    uniform vec3 uTint;
    uniform vec2 uWind;
    uniform float uCover, uScale, uOpacity;
    uniform sampler2D uMap;
    varying vec3 vWorld;
    #include <fog_pars_fragment>
    void main() {
      vec2 p = vWorld.xz * uScale + uWind;
      float n = texture2D(uMap, p).r;
      float n2 = texture2D(uMap, p * 2.7 + 13.7).r;
      float a = smoothstep(uCover, uCover + 0.22, n * 0.75 + n2 * 0.35);
      float edge = 1.0 - smoothstep(820.0, 1150.0, length(vWorld.xz));
      a *= edge * uOpacity;
      if (a < 0.01) discard;
      vec3 col = uTint * (0.82 + 0.35 * n2);
      gl_FragColor = vec4(col, a);
      #include <fog_fragment>
    }`;
  const SEA_VERT = `
    varying vec3 vWorld;
    #include <fog_pars_vertex>
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorld = wp.xyz;
      vec4 mvPosition = viewMatrix * wp;
      gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
    }`;
  function makeSeaPlane(y, scale, opacity, cover) {
    const mat = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
        uTint: { value: new THREE.Color(0.95, 0.96, 0.98) },
        uWind: { value: new THREE.Vector2(0, 0) },
        uCover: { value: cover },
        uScale: { value: scale },
        uOpacity: { value: opacity },
        uMap: { value: seaTex },
      }]),
      vertexShader: SEA_VERT,
      fragmentShader: SEA_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: true,
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400, 1, 1), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.y = y;
    m.frustumCulled = false;
    m.renderOrder = -5;
    engine.scene.add(m);
    return m;
  }
  const seaA = makeSeaPlane(-54, 0.010, 1.0, 0.40);
  const seaB = makeSeaPlane(-66, 0.017, 0.85, 0.46);

  // ---- mid-level puffy clusters (InstancedMesh of merged blobs) ----
  const islands = sim.city.islands;
  const clusters = [];
  let guard = 0;
  while (clusters.length < CLUSTER_COUNT && guard++ < 600) {
    const x = (rng() * 2 - 1) * 340;
    const z = (rng() * 2 - 1) * 340;
    // keep clearly outside every island footprint (radius + 10 + blob spread)
    let ok = true;
    for (const isl of islands) {
      const dx = x - isl.cx, dz = z - isl.cz;
      if (Math.sqrt(dx * dx + dz * dz) < isl.r + 26) { ok = false; break; }
    }
    if (ok) clusters.push({ x, z, y: 25 + rng() * 65, rotY: rng() * Math.PI * 2 });
  }
  const blobGeo = makeBlobGeometry(rng);
  const mid = new THREE.InstancedMesh(blobGeo, cloudMat, clusters.length);
  mid.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mid.frustumCulled = false;
  for (let i = 0; i < clusters.length; i++) {
    const c = clusters[i];
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(c.x, c.y, c.z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, c.rotY, 0)),
      new THREE.Vector3(1, 0.75, 1),
    );
    mid.setMatrixAt(i, m);
  }
  engine.scene.add(mid);

  // ---- rain (LineSegments streaks) ----
  const rainPos = new Float32Array(RAIN_MAX * 3);   // drop bottoms
  const rainSpeed = new Float32Array(RAIN_MAX);
  for (let i = 0; i < RAIN_MAX; i++) {
    rainPos[i * 3] = (rng() * 2 - 1) * RAIN_HALF;
    rainPos[i * 3 + 1] = RAIN_TOP - rng() * RAIN_SPAN;
    rainPos[i * 3 + 2] = (rng() * 2 - 1) * RAIN_HALF;
    rainSpeed[i] = rng() * 14;
  }
  const rainLinePos = new Float32Array(RAIN_MAX * 6);
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainLinePos, 3).setUsage(THREE.DynamicDrawUsage));
  const rainMat = new THREE.LineBasicMaterial({
    color: 0xb9c8da, transparent: true, opacity: 0, depthWrite: false,
  });
  const rain = new THREE.LineSegments(rainGeo, rainMat);
  rain.frustumCulled = false;
  rain.visible = false;
  engine.scene.add(rain);

  // ---- moon ----
  const moonMat = new THREE.MeshBasicMaterial({
    color: 0xe8ecf2, transparent: true, opacity: 0, fog: false, depthWrite: false,
  });
  const moon = new THREE.Mesh(new THREE.SphereGeometry(16, 16, 12), moonMat);
  moon.renderOrder = -8;
  moon.frustumCulled = false;
  moon.visible = false;
  engine.scene.add(moon);

  // ---- scratch ----
  const sunDir = new THREE.Vector3();
  const hemiNightSky = new THREE.Color(0x6a7ba6);
  const hemiNightGnd = new THREE.Color(0x2a2a34);
  const hemiDaySky = new THREE.Color(0xb9d5f2);
  const hemiDayGnd = new THREE.Color(0x77604a);
  const windOff = new THREE.Vector2();
  const tmpM = new THREE.Matrix4();
  const tmpQ = new THREE.Quaternion();
  const tmpE = new THREE.Euler();
  const tmpP = new THREE.Vector3();
  const tmpS = new THREE.Vector3();
  const cloudTint = new THREE.Color();

  return {
    name: 'weather',

    update(dt, t) {
      const state = sim.state;

      // ---- advance time of day (full day = 240 s at 1x) ----
      state.timeOfDay = (state.timeOfDay + state.timeScale * dt / 240) % 1;

      // ---- weather scheduler (also adopts external setWeather overrides) ----
      if (state.weather !== CYCLE[cycIdx]) {
        const idx = CYCLE.indexOf(state.weather);
        cycIdx = idx >= 0 ? idx : 0;
        phaseTimer = duration(CYCLE[cycIdx]);
      } else {
        phaseTimer -= dt;
        if (phaseTimer <= 0) {
          cycIdx = (cycIdx + 1) % CYCLE.length;
          state.weather = CYCLE[cycIdx];
          phaseTimer = duration(state.weather);
          sim.emit('Weather shifting: ' + state.weather);
        }
      }

      // ---- interpolate weather parameters toward the current weather ----
      const P = PARAMS[state.weather] || PARAMS.clear;
      cur.fog = THREE.MathUtils.damp(cur.fog, P.fog, 0.5, dt);
      cur.gray = THREE.MathUtils.damp(cur.gray, P.gray, 0.5, dt);
      cur.dim = THREE.MathUtils.damp(cur.dim, P.dim, 0.5, dt);
      cur.wind = THREE.MathUtils.damp(cur.wind, P.wind, 0.4, dt);
      cur.rain = THREE.MathUtils.damp(cur.rain, P.rain, 0.7, dt);
      cur.starBlock = THREE.MathUtils.damp(cur.starBlock, P.starBlock, 0.5, dt);

      // ---- wind: slow direction wander + gusts ----
      windAng += dt * (0.04 * Math.sin(t * 0.07 + 2.1) + 0.02 * Math.sin(t * 0.23));
      const gust = 0.55 + 0.3 * Math.sin(t * 0.5) + 0.15 * Math.sin(t * 1.31 + 1.0);
      const targetSpeed = cur.wind * (0.7 + 0.5 * gust);
      state.windSpeed = THREE.MathUtils.damp(state.windSpeed, targetSpeed, 0.7, dt);
      state.wind.set(Math.cos(windAng) * state.windSpeed, 0, Math.sin(windAng) * state.windSpeed);
      windOff.x += state.wind.x * 0.35 * dt;
      windOff.y += state.wind.z * 0.35 * dt;

      // ---- sun orbit (day/night base, kept from the original behavior) ----
      const tod = state.timeOfDay;
      const sunAng = (tod - 0.25) * Math.PI * 2; // 0.25 => sunrise east
      const elev = Math.sin(sunAng);
      sunDir.set(Math.cos(sunAng) * 0.8, elev, 0.35).normalize();
      engine.sun.position.copy(sunDir).multiplyScalar(300);
      engine.sun.target.position.set(0, 0, 0);

      const dayF = THREE.MathUtils.smoothstep(elev, -0.12, 0.25);
      const nightF = 1 - THREE.MathUtils.smoothstep(elev, -0.25, 0.05);
      state.nightFactor = nightF;
      state.dayFactor = dayF;
      const duskF = THREE.MathUtils.smoothstep(Math.abs(elev), 0.0, 0.35) * (1 - nightF);
      // warm horizon glow: peaks when the sun sits at the horizon, gone by midday/night
      const warmF = (1 - nightF) * (1 - THREE.MathUtils.smoothstep(Math.abs(elev), 0.06, 0.42));

      // ---- lightning (storm only) ----
      let flashI = 0;
      if (state.weather === 'storm') {
        if (flashEnv > 0) {
          flashEnv = Math.max(0, flashEnv - dt * 5.5);
          flashI = Math.pow(flashEnv, 1.4) * (0.55 + 0.45 * Math.sin(t * 95 + flashSeed));
          if (rng() < 0.22) flashI *= 0.25; // hard flicker dropout
        } else if (doubleDelay > 0) {
          doubleDelay -= dt;
          if (doubleDelay <= 0) { flashEnv = 0.8; flashSeed = rng() * 10; }
        } else {
          strikeTimer -= dt;
          if (strikeTimer <= 0) {
            flashEnv = 1;
            flashSeed = rng() * 10;
            state.strikeCount = (state.strikeCount || 0) + 1;
            strikeTimer = 3 + rng() * 6;
            doubleDelay = rng() < 0.45 ? 0.1 + rng() * 0.18 : -1;
          }
        }
      } else {
        flashEnv = 0; doubleDelay = -1; strikeTimer = 2 + rng() * 4;
      }
      engine.flash.intensity = flashI * 3.4;
      engine.flash.color.copy(flashColor);

      // ---- sky palette: day -> dusk -> night, weather gray/dim, flash lift ----
      tc.copy(nightTop).lerp(duskTop, 1 - nightF).lerp(dayTop, dayF);
      hc.copy(nightHor).lerp(duskHor, Math.min(1, duskF + (1 - nightF) * 0.3)).lerp(dayHor, dayF);
      hc.lerp(duskHor, warmF * 0.35);
      tc.lerp(stormTop, cur.gray * 0.55);
      hc.lerp(stormHor, cur.gray * 0.6);
      tc.multiplyScalar(1 - cur.dim * 0.5);
      hc.multiplyScalar(1 - cur.dim * 0.45);
      if (flashI > 0) {
        tc.lerp(flashColor, flashI * 0.06);
        hc.lerp(flashColor, flashI * 0.1);
      }
      engine.skyUniforms.topColor.value.copy(tc);
      engine.skyUniforms.horizonColor.value.copy(hc);
      engine.skyUniforms.bottomColor.value.copy(hc).multiplyScalar(0.7);
      engine.skyUniforms.sunDir.value.copy(sunDir);
      engine.skyUniforms.sunColor.value.setHex(0xfff2cc).multiplyScalar((0.3 + dayF) * (1 - cur.dim * 0.8));
      engine.skyUniforms.nightMix.value = nightF;
      engine.starMat.opacity = nightF * 0.9 * (1 - cur.starBlock);

      // ---- lights ----
      engine.sun.intensity = (0.15 + dayF * 2.5) * (1 - cur.dim * 0.8);
      engine.sun.color.copy(sunWarm).lerp(sunDusk, duskF * 0.7).lerp(sunRain, cur.gray * 0.5);
      engine.hemi.intensity = (1.05 - 0.1 * dayF) * (1 - cur.dim * 0.45) + cur.dim * 0.06;
      engine.hemi.color.copy(hemiDaySky).lerp(hemiNightSky, nightF);
      engine.hemi.groundColor.copy(hemiDayGnd).lerp(hemiNightGnd, nightF);

      // ---- fog: denser + grayer in rain, clearer at night for stars ----
      engine.fog.color.copy(hc).lerp(fogWhite, 0.15).lerp(fogGray, cur.gray * 0.6);
      engine.fog.color.multiplyScalar(1 - cur.dim * 0.25);
      const nightClarity = 1 - nightF * 0.35 * (1 - Math.min(1, cur.gray));
      engine.fog.density = (0.0026 - dayF * 0.0006 + cur.fog) * nightClarity;

      // ---- cloud tint by time of day + weather ----
      cloudTint.copy(cloudDay)
        .lerp(cloudNight, nightF)
        .lerp(cloudDusk, warmF * 0.85)
        .lerp(cloudGray, cur.gray)
        .multiplyScalar(1 - cur.dim * 0.35);
      cloudMat.color.copy(cloudTint);

      // ---- sea of clouds: drift with wind, tint, coverage ----
      const seaCover = 0.40 - cur.gray * 0.10 + cur.rain * 0.02;
      for (const [plane, sf] of [[seaA, 1.0], [seaB, 0.62]]) {
        const u = plane.material.uniforms;
        const k = u.uScale.value * sf;
        u.uWind.value.set((windOff.x * 0.5 + t * 0.5) * k, (windOff.y * 0.5 + t * 0.22) * k);
        u.uTint.value.copy(cloudTint);
        u.uCover.value = seaCover;
      }

      // ---- mid-level clusters: drift with wind, wrap around ----
      for (let i = 0; i < clusters.length; i++) {
        const c = clusters[i];
        tmpP.set(wrapCoord(c.x + windOff.x), c.y, wrapCoord(c.z + windOff.y));
        tmpE.set(0, c.rotY, 0);
        tmpQ.setFromEuler(tmpE);
        tmpS.set(1, 0.75, 1);
        tmpM.compose(tmpP, tmpQ, tmpS);
        mid.setMatrixAt(i, tmpM);
      }
      mid.instanceMatrix.needsUpdate = true;

      // ---- rain ----
      const rainAmt = cur.rain;
      rain.visible = rainAmt > 0.02;
      if (rain.visible) {
        rainMat.opacity = 0.42 * rainAmt;
        const cx = engine.orbit.target.x, cz = engine.orbit.target.z;
        const yTop = engine.orbit.target.y + RAIN_TOP;
        const wx = state.wind.x * 0.9 * dt, wz = state.wind.z * 0.9 * dt;
        const slantX = state.wind.x * 0.045, slantZ = state.wind.z * 0.045;
        for (let i = 0; i < RAIN_MAX; i++) {
          const o = i * 3, l = i * 6;
          let y = rainPos[o + 1] - (40 + rainSpeed[i]) * dt;
          let x = rainPos[o] + wx;
          let z = rainPos[o + 2] + wz;
          if (y < yTop - RAIN_SPAN) y += RAIN_SPAN;
          if (x - cx > RAIN_HALF) x -= RAIN_HALF * 2; else if (x - cx < -RAIN_HALF) x += RAIN_HALF * 2;
          if (z - cz > RAIN_HALF) z -= RAIN_HALF * 2; else if (z - cz < -RAIN_HALF) z += RAIN_HALF * 2;
          rainPos[o] = x; rainPos[o + 1] = y; rainPos[o + 2] = z;
          rainLinePos[l] = x; rainLinePos[l + 1] = y; rainLinePos[l + 2] = z;
          rainLinePos[l + 3] = x - slantX; rainLinePos[l + 4] = y + 2.6; rainLinePos[l + 5] = z - slantZ;
        }
        rainGeo.attributes.position.needsUpdate = true;
      }

      // ---- moon: opposite the sun, visible at night ----
      moon.position.copy(sunDir).multiplyScalar(-1350);
      moonMat.opacity = nightF * (1 - cur.starBlock * 0.85);
      moon.visible = moonMat.opacity > 0.02;
    },
  };
}