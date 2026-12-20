// Aurelia — a voxel city above the clouds. Entry point: scene assembly, render loop, UI wiring.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
import { MeshBuilder } from './builder.js';
import { createMaterials } from './palette.js';
import { Atmosphere, PRESETS, MODE_ORDER } from './sky.js';
import { buildMainIsland } from './terrain.js';
import { createRailLoops, buildTrack } from './rail.js';
import { buildCity } from './city.js';
import { TrainSystem } from './trains.js';
import { CloudField } from './clouds.js';
import { Dynamics } from './dynamics.js';
import { CameraDirector } from './camera.js';

const params = new URLSearchParams(location.search);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function showFatal(msg) {
  const f = document.getElementById('fatal');
  const t = document.getElementById('fatal-text');
  const l = document.getElementById('loading');
  if (l) l.classList.add('done');
  if (t && msg) t.textContent = msg;
  if (f) f.hidden = false;
}

function boot() {
  const canvas = document.getElementById('scene');
  if (!canvas) return;

  // ---------- renderer ----------
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, alpha: false });
  } catch (err) {
    showFatal('This experience needs WebGL 2. Please open it in a recent browser with hardware acceleration enabled.');
    return;
  }
  const gl = renderer.getContext();
  const dbgInfo = gl.getExtension('WEBGL_debug_renderer_info');
  const gpuName = dbgInfo ? String(gl.getParameter(dbgInfo.UNMASKED_RENDERER_WEBGL)) : '';
  const isSoftware = /swiftshader|llvmpipe|software/i.test(gpuName);
  if (isSoftware) document.body.classList.add('is-software');
  const SOFTWARE_DPR = 0.82;
  const targetPixelRatio = () => (isSoftware ? SOFTWARE_DPR : Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.setPixelRatio(targetPixelRatio());
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(43, window.innerWidth / window.innerHeight, 0.4, 2400);
  camera.position.set(78, 37, 100);

  // ---------- post-processing ----------
  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);
  const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.3, 0.5, 0.98);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  const GradeShader = {
    uniforms: {
      tDiffuse: { value: null }, uSat: { value: 1.18 }, uContrast: { value: 1.055 }, uVignette: { value: 0.34 },
      uGrain: { value: 0.02 }, uTime: { value: 0 }, uWarmth: { value: 0.55 },
    },
    vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`
      uniform sampler2D tDiffuse; uniform float uSat, uContrast, uVignette, uGrain, uTime, uWarmth; varying vec2 vUv;
      float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main(){
        vec3 c = texture2D(tDiffuse, vUv).rgb;
        float l = dot(c, vec3(0.299, 0.587, 0.114));
        c = mix(vec3(l), c, uSat);
        c = (c - 0.5) * uContrast + 0.5;
        // gentle split toning: cooler shadows, warmer highlights
        c += vec3(-0.016, -0.004, 0.03) * (1.0 - smoothstep(0.0, 0.5, l)) * uWarmth;
        c *= mix(vec3(1.0), vec3(1.035, 1.0, 0.95), smoothstep(0.45, 0.95, l) * uWarmth);
        vec2 d = (vUv - 0.5) * vec2(1.0, 0.94);
        float vig = smoothstep(0.88, 0.28, length(d));
        c *= mix(1.0, vig, uVignette);
        float n = hash(gl_FragCoord.xy + fract(uTime) * 91.7);
        c += (n - 0.5) * uGrain;
        gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
      }`,
  };
  const gradePass = new ShaderPass(GradeShader);
  composer.addPass(gradePass);
  const fxaaPass = new ShaderPass(FXAAShader);
  composer.addPass(fxaaPass);
  const setFXAARes = () => fxaaPass.material.uniforms.resolution.value.set(1 / (window.innerWidth * renderer.getPixelRatio()), 1 / (window.innerHeight * renderer.getPixelRatio()));
  setFXAARes();

  // ---------- materials & atmosphere ----------
  const mats = createMaterials();
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 1, metalness: 0, vertexColors: true, envMapIntensity: 0.35, dithering: true,
  });
  const atmosphere = new Atmosphere(renderer, scene, { mats, cloudMat, bloom });
  if (isSoftware) {
    // Software rasterisers benefit from a smaller shadow map; the softer shadows still read well.
    const sh = atmosphere.sun.shadow;
    sh.mapSize.set(1024, 1024);
    if (sh.map) { sh.map.dispose(); sh.map = null; }
  }
  // The shadow map is refreshed once per frame on hardware and every other frame on software.
  renderer.shadowMap.autoUpdate = false;

  // ---------- world assembly ----------
  const builders = {
    matte: new MeshBuilder(), stone: new MeshBuilder(), metal: new MeshBuilder(),
    glass: new MeshBuilder(), emissive: new MeshBuilder(),
  };
  builders.all = [builders.matte, builders.stone, builders.metal, builders.glass, builders.emissive];

  const loops = createRailLoops();
  buildMainIsland(builders);
  const city = buildCity(builders, loops);
  buildTrack(loops, builders);

  const clouds = new CloudField(scene, cloudMat);
  clouds.setPalette(atmosphere.state);
  const prevOnApply = atmosphere.onApply;
  atmosphere.onApply = (st) => { if (prevOnApply) prevOnApply(st); clouds.setPalette(st); };
  const dynamics = new Dynamics(scene, mats, cloudMat, builders, city, loops);

  // Static geometry is split into angular sectors + height bands. All chunks share the same
  // vertex buffers, but each chunk has its own index range so off-screen parts are frustum culled
  // and opaque chunks can be depth-sorted front-to-back.
  const staticGroups = {};
  const STATIC_SECTORS = 10;
  const STATIC_BAND_Y = 8;
  function addStaticMesh(name, builder, material, cast, receive) {
    const geo = builder.build();
    if (!geo) return null;
    const pos = geo.attributes.position, nor = geo.attributes.normal, col = geo.attributes.color;
    const idx = geo.index.array;
    const buckets = new Map();
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i], b = idx[i + 1], c = idx[i + 2];
      const cx = (pos.getX(a) + pos.getX(b) + pos.getX(c)) / 3;
      const cy = (pos.getY(a) + pos.getY(b) + pos.getY(c)) / 3;
      const cz = (pos.getZ(a) + pos.getZ(b) + pos.getZ(c)) / 3;
      let ang = Math.atan2(cz, cx);
      if (ang < 0) ang += Math.PI * 2;
      const sec = Math.min(STATIC_SECTORS - 1, Math.floor((ang / (Math.PI * 2)) * STATIC_SECTORS));
      const key = (cy < STATIC_BAND_Y ? 0 : STATIC_SECTORS) + sec;
      let arr = buckets.get(key);
      if (!arr) { arr = []; buckets.set(key, arr); }
      arr.push(a, b, c);
    }
    const chunks = [];
    for (const arr of buckets.values()) {
      const cg = new THREE.BufferGeometry();
      cg.setAttribute('position', pos);
      cg.setAttribute('normal', nor);
      cg.setAttribute('color', col);
      cg.setIndex(new THREE.BufferAttribute(new Uint32Array(arr), 1));
      cg.computeBoundingSphere();
      cg.computeBoundingBox();
      const mesh = new THREE.Mesh(cg, material);
      mesh.castShadow = cast; mesh.receiveShadow = receive;
      mesh.matrixAutoUpdate = false;
      mesh.updateMatrix();
      mesh.frustumCulled = true;
      scene.add(mesh);
      chunks.push(mesh);
    }
    staticGroups[name] = chunks;
    return chunks;
  }
  addStaticMesh('matte', builders.matte, mats.matte, true, true);
  addStaticMesh('stone', builders.stone, mats.stone, true, true);
  addStaticMesh('metal', builders.metal, mats.metal, true, true);
  addStaticMesh('glass', builders.glass, mats.glass, true, true);
  addStaticMesh('emissive', builders.emissive, mats.emissive, false, false);

  const trains = new TrainSystem(scene, loops, mats);

  // ---------- camera director ----------
  const director = new CameraDirector(camera, canvas, loops, trains, { onModeChange: onModeChanged });

  // ---------- UI state & wiring ----------
  const ui = {
    loading: document.getElementById('loading'),
    timeBtns: [...document.querySelectorAll('[data-time]')],
    modeBtns: [...document.querySelectorAll('[data-mode]')],
    clockTime: document.getElementById('clock-time'),
    clockLabel: document.getElementById('clock-label'),
    statusLine: document.getElementById('status-line'),
    hudHint: document.getElementById('hud-hint'),
    btnPause: document.getElementById('btn-pause'),
    btnFullscreen: document.getElementById('btn-fullscreen'),
    btnHide: document.getElementById('btn-hide'),
    showHint: document.getElementById('show-ui-hint'),
  };
  let paused = false;
  let uiHidden = false;
  let simTime = 0;
  let timeMode = 'golden';
  let currentMode = 'cinematic';

  function setActiveTime(name) {
    timeMode = name;
    for (const b of ui.timeBtns) {
      const on = b.dataset.time === name;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    }
    if (ui.clockLabel) ui.clockLabel.textContent = PRESETS[name].label;
    document.documentElement.style.setProperty('--time-accent', name === 'night' ? '#a9c6ff' : name === 'dusk' ? '#ffb0a8' : '#ffd085');
  }

  function statusForMode(mode) {
    if (paused) return 'Paused · press Space to resume';
    switch (mode) {
      case 'orbit': return 'Free orbit · drag to look around';
      case 'ride-red': return 'Aurelia Express · 4 cars · inner loop';
      case 'ride-teal': return 'Cloudline · 5 cars · rim loop';
      default: return 'Auto tour · drag to take the controls';
    }
  }

  function refreshStatus() {
    if (ui.statusLine) ui.statusLine.textContent = statusForMode(currentMode);
  }

  function onModeChanged(mode) {
    currentMode = mode;
    for (const b of ui.modeBtns) {
      const on = b.dataset.mode === mode;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    }
    document.body.classList.toggle('mode-orbit', mode === 'orbit');
    document.body.classList.toggle('mode-cinematic', mode === 'cinematic');
    document.body.classList.toggle('mode-ride', mode.startsWith('ride'));
    refreshStatus();
  }

  function chooseTime(name) {
    atmosphere.setMode(name);
    setActiveTime(name);
  }

  function chooseMode(mode) {
    director.setMode(mode);
  }

  function setPaused(v) {
    paused = v;
    document.body.classList.toggle('is-paused', paused);
    if (ui.btnPause) {
      ui.btnPause.classList.toggle('paused', paused);
      ui.btnPause.setAttribute('aria-label', paused ? 'Resume simulation' : 'Pause simulation');
    }
    refreshStatus();
  }

  function setUIHidden(v) {
    uiHidden = v;
    document.body.classList.toggle('ui-hidden', v);
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      const el = document.documentElement;
      (el.requestFullscreen ? el.requestFullscreen() : Promise.reject()).catch(() => {});
    } else {
      (document.exitFullscreen ? document.exitFullscreen() : Promise.resolve()).catch(() => {});
    }
  }

  for (const b of ui.timeBtns) {
    b.addEventListener('click', () => { chooseTime(b.dataset.time); b.blur(); });
  }
  for (const b of ui.modeBtns) {
    b.addEventListener('click', () => { chooseMode(b.dataset.mode); b.blur(); });
  }
  ui.btnPause?.addEventListener('click', () => { setPaused(!paused); ui.btnPause.blur(); });
  ui.btnFullscreen?.addEventListener('click', () => { toggleFullscreen(); ui.btnFullscreen.blur(); });
  ui.btnHide?.addEventListener('click', () => { setUIHidden(true); ui.btnHide.blur(); });
  ui.showHint?.addEventListener('click', () => { if (uiHidden) setUIHidden(false); });

  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const k = e.key.toLowerCase();
    if (k === '1') chooseMode('cinematic');
    else if (k === '2') chooseMode('orbit');
    else if (k === '3') chooseMode('ride-red');
    else if (k === '4') chooseMode('ride-teal');
    else if (k === 't') {
      const i = MODE_ORDER.indexOf(timeMode);
      chooseTime(MODE_ORDER[(i + 1) % MODE_ORDER.length]);
    } else if (k === ' ') { e.preventDefault(); setPaused(!paused); }
    else if (k === 'h') setUIHidden(!uiHidden);
    else if (k === 'f') toggleFullscreen();
    else if (k === 'escape' && uiHidden) setUIHidden(false);
  });

  // URL parameters (handy for deep links and testing): ?time=dusk&mode=ride-teal&ui=0
  const qTime = params.get('time');
  if (qTime && PRESETS[qTime]) { atmosphere.setMode(qTime, true); setActiveTime(qTime); }
  else setActiveTime('golden');
  if (params.get('ui') === '0') setUIHidden(true);
  const qMode = params.get('mode');
  if (qMode && ['cinematic', 'orbit', 'ride-red', 'ride-teal'].includes(qMode) && qMode !== 'cinematic') {
    director.setMode(qMode);
  } else {
    onModeChanged('cinematic');
  }

  // Expose a small debugging / automation API.
  window.__aurelia = {
    scene, camera, renderer, atmosphere, loops, trains, city, clouds, dynamics, bloom, gradePass, director, staticGroups, isSoftware,
    setMode: chooseMode, setTime: chooseTime, setPaused, setUIHidden,
    get mode() { return currentMode; },
    get simTime() { return simTime; },
    setFreeCamera(px, py, pz, tx, ty, tz) {
      director.controls.enabled = true;
      director.mode = 'orbit';
      camera.position.set(px, py, pz);
      director.controls.target.set(tx, ty, tz);
      director.curTarget.set(tx, ty, tz);
      director.controls.update();
    },
  };
  window.__dbg = window.__aurelia;

  // Compile every material program up front so the opening seconds do not stutter on shader JIT.
  try { renderer.compile(scene, camera); } catch (err) { console.warn('[boot] precompile skipped', err); }

  // ---------- resize ----------
  function onResize() {
    const w = window.innerWidth, h = window.innerHeight;
    const aspect = w / h;
    camera.aspect = aspect;
    // Wider vertical FOV on portrait / narrow viewports keeps the skyline in frame.
    camera.fov = aspect < 0.72 ? 56 : (aspect < 1.05 ? 49 : 43);
    camera.updateProjectionMatrix();
    const pr = targetPixelRatio();
    renderer.setPixelRatio(pr);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(pr);
    composer.setSize(w, h);
    setFXAARes();
  }
  onResize();
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', () => setTimeout(onResize, 60));
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    showFatal('The graphics context was lost. Please reload the page to return to Aurelia.');
  });

  // ---------- main loop ----------
  const clock = new THREE.Clock();
  let firstFrame = true;
  let hudAcc = 0;
  let perfFrames = 0, perfTime = 0, perfChecked = false;
  const _smokeWarm = [0.97, 0.94, 0.92];
  let frameNo = 0;

  function frame() {
    try {
      tick();
    } catch (err) {
      console.error(err);
      showFatal('Something went wrong while rendering Aurelia: ' + (err && err.message ? err.message : err));
    }
  }

  function tick() {
    frameNo++;
    renderer.shadowMap.needsUpdate = !isSoftware || (frameNo % 2 === 1);
    const rawDt = Math.min(clock.getDelta(), 0.1);
    const dt = paused ? 0 : rawDt;
    simTime += dt;

    atmosphere.update(dt, rawDt);
    clouds.update(dt, simTime);
    dynamics.update(dt, simTime);
    trains.update(dt, simTime, _smokeWarm);
    director.update(dt, simTime);
    if (atmosphere.skyMesh) atmosphere.skyMesh.position.copy(camera.position);

    gradePass.uniforms.uTime.value = simTime;
    // adapt grade split-toning slightly for the night palette
    const targetWarmth = atmosphere.current === 'night' ? 0.2 : atmosphere.current === 'dusk' ? 0.42 : 0.55;
    gradePass.uniforms.uWarmth.value += (targetWarmth - gradePass.uniforms.uWarmth.value) * Math.min(1, rawDt * 2);

    composer.render();

    // HUD clock: in-world time starts at 18:42 and runs at 30x
    hudAcc += rawDt;
    if (hudAcc > 0.12) {
      hudAcc = 0;
      const total = 18 * 3600 + 42 * 60 + simTime * 30;
      const mins = Math.floor(total / 60) % 1440;
      if (ui.clockTime) ui.clockTime.textContent = `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
    }

    if (firstFrame) {
      firstFrame = false;
      window.__aurelia.firstFrameAt = performance.now();
      // let the loading veil show for a beat, then reveal the city
      const reveal = () => {
        ui.loading?.classList.add('done');
        document.body.classList.remove('is-loading');
        window.__aurelia.ready = true;
      };
      if (isSoftware) reveal(); else setTimeout(reveal, 380);
    }

    perfFrames++; perfTime += rawDt;
    if (!perfChecked && simTime > 3.5) {
      perfChecked = true;
      window.__aurelia.avgFps = perfFrames / Math.max(perfTime, 0.001);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

try {
  boot();
} catch (err) {
  console.error(err);
  showFatal('Something went wrong while raising Aurelia: ' + (err && err.message ? err.message : err));
}
