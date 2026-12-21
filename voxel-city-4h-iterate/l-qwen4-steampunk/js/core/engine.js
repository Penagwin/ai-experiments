import * as THREE from 'three';
import { clamp, damp } from './math.js';

/**
 * Engine: renderer, scene, sky, lights, orbit controls, system registry and main loop.
 * Other modules register update callbacks via engine.addSystem({update(dt, t)}).
 */
export class Engine {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    this.scene = new THREE.Scene();
    this.fog = new THREE.FogExp2(0xb8cfe0, 0.0026);
    this.scene.fog = this.fog;

    this.camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.5, 3000);
    this.camera.position.set(120, 70, 150);

    // ---- lights ----
    this.sun = new THREE.DirectionalLight(0xffe8c0, 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera;
    sc.left = -160; sc.right = 160; sc.top = 160; sc.bottom = -160;
    sc.near = 20; sc.far = 700;
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.6;
    this.scene.add(this.sun);
    this.scene.add(this.sun.target);

    this.hemi = new THREE.HemisphereLight(0xb9d5f2, 0x77604a, 0.85);
    this.scene.add(this.hemi);

    this.flash = new THREE.AmbientLight(0xcfe0ff, 0.0); // lightning flash
    this.scene.add(this.flash);

    // ---- sky dome ----
    this.skyUniforms = {
      topColor: { value: new THREE.Color(0x2f6dd4) },
      horizonColor: { value: new THREE.Color(0xb8d4e8) },
      bottomColor: { value: new THREE.Color(0x8fa8bc) },
      sunDir: { value: new THREE.Vector3(0.5, 0.6, 0.3).normalize() },
      sunColor: { value: new THREE.Color(0xfff2cc) },
      nightMix: { value: 0.0 },
    };
    const skyMat = new THREE.ShaderMaterial({
      uniforms: this.skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_Position.z = gl_Position.w; // push to far plane
        }`,
      fragmentShader: `
        uniform vec3 topColor, horizonColor, bottomColor, sunDir, sunColor;
        uniform float nightMix;
        varying vec3 vDir;
        void main() {
          vec3 d = normalize(vDir);
          float h = d.y;
          vec3 col;
          if (h >= 0.0) {
            col = mix(horizonColor, topColor, pow(clamp(h, 0.0, 1.0), 0.55));
          } else {
            col = mix(horizonColor, bottomColor, clamp(-h * 3.0, 0.0, 1.0));
          }
          float sd = clamp(dot(d, sunDir), 0.0, 1.0);
          col += sunColor * (pow(sd, 900.0) * 1.2 + pow(sd, 24.0) * 0.35 + pow(sd, 4.0) * 0.12);
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1600, 32, 15), skyMat);
    this.sky.frustumCulled = false;
    this.sky.renderOrder = -10;
    this.scene.add(this.sky);

    // ---- stars ----
    const starCount = 1400;
    const sp = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const u = Math.random() * 2 - 1;
      const ph = Math.random() * Math.PI * 2;
      const r = Math.sqrt(1 - u * u);
      sp[i * 3] = r * Math.cos(ph) * 1500;
      sp[i * 3 + 1] = Math.abs(u) * 1500;
      sp[i * 3 + 2] = r * Math.sin(ph) * 1500;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    this.starMat = new THREE.PointsMaterial({
      color: 0xdfe8ff, size: 2.4, sizeAttenuation: false,
      transparent: true, opacity: 0, depthWrite: false, fog: false
    });
    this.stars = new THREE.Points(starGeo, this.starMat);
    this.stars.frustumCulled = false;
    this.stars.renderOrder = -9;
    this.scene.add(this.stars);

    // ---- orbit controls state ----
    this.orbit = {
      target: new THREE.Vector3(0, 10, 0),
      theta: 0.9, phi: 1.05, dist: 190,
      tTheta: 0.9, tPhi: 1.05, tDist: 190,
      tTarget: new THREE.Vector3(0, 10, 0),
      enabled: true,
    };
    this._bindControls();

    // ---- systems & loop ----
    this.systems = [];
    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.running = false;
    this.fps = 0;
    this._fpsN = 0; this._fpsT = (typeof performance !== 'undefined' ? performance.now() : 0);
    // adaptive quality: step the render resolution down on slow GPUs.
    // skipped when the page is loaded with ?noautoq (used by the test harness)
    this._qLevel = 0;
    this._lowStreak = 0;
    this._lastInput = (typeof performance !== 'undefined' ? performance.now() : 0);
    this._noAutoQ = typeof location !== 'undefined' && /[?&]noautoq/.test(location.search);
    this.cameraController = null; // optional {update(dt)} overriding camera
    this.cameraCollider = null;   // optional (pos) => true when pos is inside solid
    this._colDir = new THREE.Vector3();
    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);

    this._frame = this._frame.bind(this);
  }

  _bindControls() {
    const el = this.canvas;
    let dragging = 0, px = 0, py = 0;
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('pointerdown', e => {
      this._lastInput = (typeof performance !== 'undefined' ? performance.now() : 0);
      dragging = (e.button === 2 || e.button === 1) ? 2 : 1;
      px = e.clientX; py = e.clientY;
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointerup', e => { dragging = 0; });
    el.addEventListener('pointermove', e => {
      if (!dragging || !this.orbit.enabled) return;
      const dx = e.clientX - px, dy = e.clientY - py;
      px = e.clientX; py = e.clientY;
      if (dragging === 1) {
        this.orbit.tTheta -= dx * 0.0052;
        this.orbit.tPhi = clamp(this.orbit.tPhi - dy * 0.0052, 0.12, 1.52);
      } else {
        // pan in view plane
        const o = this.orbit;
        const right = new THREE.Vector3().setFromMatrixColumn(this.camera.matrix, 0);
        const up = new THREE.Vector3().setFromMatrixColumn(this.camera.matrix, 1);
        const k = o.dist * 0.0011;
        o.tTarget.addScaledVector(right, -dx * k).addScaledVector(up, dy * k);
        o.tTarget.y = clamp(o.tTarget.y, -30, 120);
      }
    });
    el.addEventListener('wheel', e => {
      e.preventDefault();
      this._lastInput = (typeof performance !== 'undefined' ? performance.now() : 0);
      const o = this.orbit;
      o.tDist = clamp(o.tDist * Math.exp(e.deltaY * 0.0011), 10, 620);
    }, { passive: false });
  }

  resize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  addSystem(sys) { this.systems.push(sys); return sys; }

  start() {
    if (this.running) return;
    this.running = true;
    this.clock.getDelta();
    this.renderer.setAnimationLoop(this._frame);
  }

  stop() { this.running = false; this.renderer.setAnimationLoop(null); }

  _frame() {
    let dt = this.clock.getDelta();
    if (dt > 0.06) dt = 0.06;
    this.elapsed += dt;

    for (const s of this.systems) {
      try { s.update(dt, this.elapsed); }
      catch (err) { console.error('system error:', s.name || '?', err); }
    }

    // camera
    if (this.cameraController) {
      this.cameraController.update(dt, this.elapsed);
    } else if (this.orbit.enabled) {
      const o = this.orbit;
      // idle drift: slow orbit when the viewer has not touched anything
      const nowMs = (typeof performance !== 'undefined' ? performance.now() : 0);
      if (nowMs - this._lastInput > 20000) o.tTheta += dt * 0.035;
      o.theta = damp(o.theta, o.tTheta, 12, dt);
      o.phi = damp(o.phi, o.tPhi, 12, dt);
      o.dist = damp(o.dist, o.tDist, 10, dt);
      o.target.x = damp(o.target.x, o.tTarget.x, 10, dt);
      o.target.y = damp(o.target.y, o.tTarget.y, 10, dt);
      o.target.z = damp(o.target.z, o.tTarget.z, 10, dt);
      const sp = Math.sin(o.phi), cp = Math.cos(o.phi);
      this.camera.position.set(
        o.target.x + o.dist * sp * Math.sin(o.theta),
        o.target.y + o.dist * cp,
        o.target.z + o.dist * sp * Math.cos(o.theta)
      );
      this.camera.lookAt(o.target);
      // voxel-aware collider: nudge the camera out of solid geometry so no
      // user pose can end up staring from inside a facade
      if (this.cameraCollider) {
        const p = this.camera.position;
        let guard = 0;
        while (guard++ < 48 && this.cameraCollider(p)) {
          p.addScaledVector(this._colDir.copy(p).sub(o.target).normalize(), 0.5);
        }
      }
    }

    this.renderer.render(this.scene, this.camera);

    // fps (real time, not the clamped simulation dt)
    const nowMs = (typeof performance !== 'undefined' ? performance.now() : dt * 1000);
    this._fpsN++;
    if (nowMs - this._fpsT >= 500) {
      this.fps = Math.round(this._fpsN * 1000 / (nowMs - this._fpsT));
      this._fpsN = 0; this._fpsT = nowMs;
      if (!this._noAutoQ && this.fps > 0 && this.fps < 20 && this._qLevel < 2) {
        if (++this._lowStreak >= 6) { // ~3 s of sustained low fps
          this._lowStreak = 0;
          this._qLevel++;
          this.renderer.setPixelRatio(this._qLevel === 1 ? 0.75 : 0.5);
          this.resize();
        }
      } else {
        this._lowStreak = 0;
      }
    }
  }
}