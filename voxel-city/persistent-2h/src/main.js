import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import { createSky, SUN_LIGHT_DIR } from './sky.js';
import { createTerrain, createWater } from './terrain.js';
import { createCity } from './city.js';
import { createRail } from './rail.js';
import { createTrains } from './trains.js';
import { createLife } from './life.js';
import { createDirector } from './director.js';
import { VoxelBatch } from './utils.js';

const params = new URLSearchParams(location.search);
const canvas = document.getElementById('scene');
const loading = document.getElementById('loading');
const loadingFill = document.getElementById('loading-fill');

function setProgress(p, label) {
  if (loadingFill) loadingFill.style.width = `${Math.round(p * 100)}%`;
  if (label) {
    const sub = loading.querySelector('.loading-sub');
    if (sub) sub.textContent = label;
  }
  return new Promise((r) => requestAnimationFrame(() => r()));
}

async function boot() {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    powerPreference: 'high-performance',
    stencil: false,
    alpha: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const gl = renderer.getContext();
  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  const gpuName = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  const isSoftware = /swiftshader|llvmpipe|software/i.test(gpuName);

  const maxDpr = isSoftware ? 1 : 1.6;
  // Cap the internal pixel count at roughly 4.2 MP so 4K displays stay smooth;
  // high-DPI laptops still get supersampling up to 1.6x.
  const pixelBudget = isSoftware ? 0 : Math.sqrt(4.2e6 / Math.max(1, window.innerWidth * window.innerHeight));
  const pixelRatio = Math.max(0.7, Math.min(window.devicePixelRatio || 1, maxDpr, pixelBudget || maxDpr));
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xdb8b95, 0.00145);

  const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.5, 2600);
  camera.position.set(115, 65, 141);
  camera.lookAt(0, 35.5, -1);

  // --- Lighting -----------------------------------------------------------
  const hemi = new THREE.HemisphereLight(0x8f8ef2, 0xcf728f, 0.86);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffd0a2, 3.25);
  sun.position.copy(SUN_LIGHT_DIR).multiplyScalar(190);
  sun.position.y += 12;
  sun.target.position.set(0, 14, 0);
  sun.castShadow = true;
  const shadowRes = isSoftware ? 1536 : 2048;
  sun.shadow.mapSize.set(shadowRes, shadowRes);
  sun.shadow.camera.left = -108;
  sun.shadow.camera.right = 108;
  sun.shadow.camera.top = 108;
  sun.shadow.camera.bottom = -108;
  sun.shadow.camera.near = 20;
  sun.shadow.camera.far = 380;
  sun.shadow.bias = -0.00035;
  sun.shadow.normalBias = 0.06;
  sun.shadow.radius = 2.5;
  scene.add(sun, sun.target);

  const fill = new THREE.DirectionalLight(0x7d95ff, 0.36);
  fill.position.set(95, 46, 70);
  scene.add(fill);

  const warmBounce = new THREE.DirectionalLight(0xff9d7e, 0.18);
  warmBounce.position.set(20, -40, 20);
  scene.add(warmBounce);

  // --- Shared materials ---------------------------------------------------
  const solidMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.84,
    metalness: 0.03,
    envMapIntensity: 0.6,
  });
  const glowMat = new THREE.MeshBasicMaterial({ toneMapped: true });
  scene.userData.solidMat = solidMat;
  scene.userData.glowMat = glowMat;

  await setProgress(0.12, 'Raising the islands…');
  const sky = createSky(scene);
  const noiseTex = sky.noise;

  const solidBatch = new VoxelBatch();
  const glowBatch = new VoxelBatch();
  createTerrain(solidBatch, glowBatch);

  await setProgress(0.28, 'Weaving the cloud sea…');
  const water = createWater(scene, solidBatch, noiseTex, sky.cloudTextures);

  await setProgress(0.4, 'Laying the Cloudline rails…');
  const rail = createRail({ solidBatch, glowBatch, staticMat: solidMat, glowMat });

  await setProgress(0.48, 'Building Aurelia…');
  const city = createCity(scene, { solidBatch, glowBatch, staticMat: solidMat, glowMat });

  await setProgress(0.56, 'Filling the sky with airships and lanterns…');
  const life = createLife({
    scene, solidBatch, glowBatch, staticMat: solidMat, glowMat,
    cloudTextures: sky.cloudTextures, spireTip: city.spire.tipY,
  });

  await setProgress(0.64, 'Polishing brass and lighting windows…');
  const solidMesh = solidBatch.build(solidMat, { ao: true, name: 'voxel-city' });
  const glowMesh = glowBatch.build(glowMat, { ao: false, castShadow: false, receiveShadow: false, name: 'voxel-city-glow' });
  scene.add(solidMesh, glowMesh);

  const trains = createTrains(scene, { glowMat, solidMat, cloudTextures: sky.cloudTextures, count: 3 });

  // --- Post-processing ----------------------------------------------------
  await setProgress(0.72, 'Lighting the evening sky…');
  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(pixelRatio);
  composer.setSize(window.innerWidth, window.innerHeight);
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.42, 0.56, 0.88);
  composer.addPass(bloom);

  const FinishShader = {
    uniforms: {
      tDiffuse: { value: null },
      uTime: { value: 0 },
      uVignette: { value: 0.3 },
      uGrain: { value: 0.024 },
      uSaturation: { value: 1.08 },
      uContrast: { value: 1.045 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform sampler2D tDiffuse;
      uniform float uTime;
      uniform float uVignette;
      uniform float uGrain;
      uniform float uSaturation;
      uniform float uContrast;
      varying vec2 vUv;
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      void main() {
        vec4 src = texture2D(tDiffuse, vUv);
        vec2 q = vUv - 0.5;
        float r = length(q * vec2(1.0, 0.9));
        float vig = smoothstep(0.88, 0.22, r);
        vec3 col = max(src.rgb, 0.0) * mix(1.0, vig, uVignette);
        // gentle colour grade: a touch more saturation, contrast and warm highlights
        float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
        col = mix(vec3(luma), col, uSaturation);
        col = pow(max(col, 0.0), vec3(uContrast));
        col += vec3(0.016, 0.006, -0.01) * smoothstep(0.25, 0.95, luma);
        col += vec3(-0.004, 0.002, 0.012) * (1.0 - smoothstep(0.02, 0.3, luma));
        float n = hash(gl_FragCoord.xy + fract(uTime) * 91.7) - 0.5;
        col += n * uGrain * (0.35 + 0.65 * smoothstep(0.0, 0.5, 1.0 - length(q)));
        gl_FragColor = vec4(col, src.a);
      }
    `,
  };
  const finishPass = new ShaderPass(FinishShader);
  composer.addPass(finishPass);
  composer.addPass(new OutputPass());

  // --- UI wiring ----------------------------------------------------------
  const dom = {
    fade: document.getElementById('fade'),
    ui: document.getElementById('ui'),
    buttons: [...document.querySelectorAll('.shot')],
    caption: document.getElementById('shot-caption'),
    captionIndex: document.querySelector('.caption-index'),
    captionTitle: document.querySelector('.caption-title'),
    captionSub: document.querySelector('.caption-sub'),
    clock: document.getElementById('clock'),
    pausedBadge: document.getElementById('paused'),
  };
  let activeShot = 0;
  function refreshCaption() {
    const d = director ? director.shotData() : null;
    if (!d) return;
    if (director.state.mode === 'free') {
      dom.captionIndex.textContent = '✦';
      dom.captionTitle.textContent = 'Free camera';
      dom.captionSub.textContent = 'Drag to orbit · scroll to zoom · double-click to resume';
    } else {
      dom.captionIndex.textContent = String(d.index + 1).padStart(2, '0');
      dom.captionTitle.textContent = d.shot.title;
      dom.captionSub.textContent = d.shot.sub;
    }
  }
  let director = null;
  director = createDirector({
    camera,
    canvas,
    dom,
    onShotChange(index) {
      activeShot = index;
      dom.buttons.forEach((b, i) => {
        b.classList.toggle('active', i === index);
        b.setAttribute('aria-pressed', i === index ? 'true' : 'false');
      });
      refreshCaption();
    },
    onModeChange(mode) {
      dom.ui.classList.toggle('free-mode', mode === 'free');
      if (mode === 'free') dom.buttons.forEach((b) => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
      else dom.buttons.forEach((b, i) => { b.classList.toggle('active', i === activeShot); b.setAttribute('aria-pressed', i === activeShot ? 'true' : 'false'); });
      refreshCaption();
    },
  });
  // convenience accessor used by the caption logic
  director.shotData = () => ({ index: director.state.shot, shot: director.shots[director.state.shot] });

  dom.buttons.forEach((b, i) => {
    b.addEventListener('click', () => director.goToShot(i));
  });

  let paused = params.get('freeze') === '1';
  function setPaused(v) {
    paused = !!v;
    director.state.paused = paused;
    if (dom.pausedBadge) dom.pausedBadge.hidden = !paused;
    document.body.classList.toggle('is-paused', paused);
  }

  window.addEventListener('keydown', (e) => {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.code === 'Space') {
      e.preventDefault();
      setPaused(!paused);
    } else if (e.key === 'h' || e.key === 'H') {
      dom.ui.classList.toggle('hidden');
    } else if (e.key >= '1' && e.key <= '5') {
      director.goToShot(Number(e.key) - 1);
    } else if (e.key === 'r' || e.key === 'R' || e.key === 'Escape') {
      director.goToShot(director.state.shot);
    }
  });

  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(pixelRatio);
    composer.setSize(w, h);
    bloom.setSize(w, h);
  });

  // --- Initial state from URL params (handy for stills / testing) ---------
  const initialShot = Math.max(0, Math.min(director.shots.length - 1, Number(params.get('shot') || 0)));
  const initialShotTime = Number(params.get('t') || 0);
  let time = Number(params.has('gt') ? params.get('gt') : initialShotTime);
  director.goToShot(initialShot, { instant: true, time: initialShotTime });
  const camParam = params.get('cam');
  if (camParam) {
    const nums = camParam.split(',').map(Number);
    if (nums.length >= 6 && nums.every((n) => Number.isFinite(n))) {
      director.setOverride(new THREE.Vector3(nums[0], nums[1], nums[2]), new THREE.Vector3(nums[3], nums[4], nums[5]), nums[6] || 46);
    }
  }
  if (params.get('ui') === '0') dom.ui.classList.add('hidden');
  setPaused(paused);
  dom.pausedBadge && (dom.pausedBadge.hidden = !paused);

  function refreshClock() {
    if (!dom.clock) return;
    const totalMinutes = 19 * 60 + 42 + Math.floor(time);
    const hh = Math.floor(totalMinutes / 60) % 24;
    const mm = totalMinutes % 60;
    dom.clock.textContent = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  }

  function updateWorld(dt) {
    sky.update(time, dt);
    water.update(time);
    city.update(time);
    life.update(time);
    trains.update(time, dt);
    finishPass.uniforms.uTime.value = time;
    refreshClock();
  }

  /** Re-poses everything (including smoke) at the current simulation time. */
  function settleAll() {
    sky.update(time, 0);
    water.update(time);
    city.update(time);
    life.update(time);
    trains.settle(time);
    finishPass.uniforms.uTime.value = time;
    refreshClock();
    director.applyCamera();
  }

  // --- Loop ---------------------------------------------------------------
  let last = performance.now();
  let frames = 0;
  let fpsAccum = 0;
  let fps = 0;
  let firstFrame = true;
  let frameCounter = 0;

  if (paused) settleAll();
  else director.applyCamera();

  function frame(now) {
    const realDt = Math.max(0, (now - last) / 1000);
    last = now;
    const rawDt = Math.min(realDt, 0.22);
    const dt = paused ? 0 : rawDt;
    time += dt;
    frames++;
    fpsAccum += realDt;
    if (fpsAccum > 0.5) {
      fps = frames / fpsAccum;
      frames = 0;
      fpsAccum = 0;
    }

    if (dt > 0) {
      updateWorld(dt);
      director.update(dt);
    } else {
      // keep camera pose current for free-orbit drags even while paused
      if (director.state.mode === 'free' || director.state.override) director.applyCamera();
    }
    composer.render();

    if (firstFrame) {
      firstFrame = false;
      loading.classList.add('done');
    }
    frameCounter++;
    window.__aurelia.frames = frameCounter;
    window.__aurelia.time = time;
    window.__aurelia.fps = fps;
  }

  window.__aurelia = {
    ready: true,
    frames: 0,
    time,
    fps: 0,
    gpuName,
    isSoftware,
    renderer,
    scene,
    camera,
    composer,
    bloom,
    sky,
    water,
    solidMesh,
    glowMesh,
    city,
    rail,
    trains,
    life,
    director,
    counts: { solid: solidBatch.count, glow: glowBatch.count },
    info: () => ({
      solidBoxes: solidBatch.count, glowBoxes: glowBatch.count,
      buildings: city.placedBuildings,
      trackLength: Math.round(rail.length * 10) / 10,
      trains: trains.trains.length,
      shot: director.state.shot,
      mode: director.state.mode,
    }),
    pause(v) {
      setPaused(v !== undefined ? v : !paused);
      return paused;
    },
    setTime(t, gt) {
      director.state.shotTime = t;
      time = gt !== undefined ? gt : t;
      settleAll();
      window.__aurelia.time = time;
    },
    setShot(index, localTime = 0, globalTime) {
      director.goToShot(index, { instant: true, time: localTime });
      time = globalTime !== undefined ? globalTime : localTime;
      settleAll();
      window.__aurelia.time = time;
    },
    setFree(pos, target, fov = 46) {
      director.setOverride(new THREE.Vector3(...pos), new THREE.Vector3(...target), fov);
      return true;
    },
    renderNow() {
      composer.render();
    },
  };

  renderer.setAnimationLoop(frame);
}

boot().catch((err) => {
  console.error(err);
  const box = document.getElementById('error');
  box.hidden = false;
  box.textContent = `Could not start the 3D scene: ${err.message}`;
  loading.classList.add('done');
});
