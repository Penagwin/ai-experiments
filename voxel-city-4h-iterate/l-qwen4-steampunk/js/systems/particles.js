import * as THREE from 'three';

/**
 * Generic pooled particle system rendered as soft points with per-particle
 * color/size/alpha. CPU-updated, swap-remove pooling.
 */
export class ParticleSystem {
  constructor(scene, opts = {}) {
    this.max = opts.max ?? 2500;
    this.blending = opts.blending ?? THREE.NormalBlending;
    this.wind = new THREE.Vector3();
    this.windFactor = opts.windFactor ?? 0.5;

    this.pos = new Float32Array(this.max * 3);
    this.vel = new Float32Array(this.max * 3);
    this.col = new Float32Array(this.max * 3);
    this.size = new Float32Array(this.max);
    this.sizeEnd = new Float32Array(this.max);
    this.alpha = new Float32Array(this.max);
    this.life = new Float32Array(this.max);
    this.maxLife = new Float32Array(this.max);
    this.grav = new Float32Array(this.max);
    this.drag = new Float32Array(this.max);
    this.baseAlpha = new Float32Array(this.max);
    this.count = 0;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('aColor', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('aSize', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage));
    geo.setDrawRange(0, 0);
    this.geo = geo;

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: this.blending,
      vertexShader: `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aAlpha;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vColor = aColor;
          vAlpha = aAlpha;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * (420.0 / max(1.0, -mv.z));
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          float a = vAlpha * smoothstep(0.5, 0.12, d);
          if (a < 0.004) discard;
          gl_FragColor = vec4(vColor, a);
        }`,
    });
    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 5;
    scene.add(this.points);
    this.scene = scene;
    this._c = new THREE.Color();
  }

  emit(o) {
    if (this.count >= this.max) return;
    const i = this.count++;
    this.pos[i * 3] = o.pos.x; this.pos[i * 3 + 1] = o.pos.y; this.pos[i * 3 + 2] = o.pos.z;
    this.vel[i * 3] = o.vel.x; this.vel[i * 3 + 1] = o.vel.y; this.vel[i * 3 + 2] = o.vel.z;
    const c = o.color;
    this.col[i * 3] = c.r; this.col[i * 3 + 1] = c.g; this.col[i * 3 + 2] = c.b;
    this.size[i] = o.size ?? 1;
    this.sizeEnd[i] = o.sizeEnd ?? this.size[i];
    this.baseAlpha[i] = o.alpha ?? 0.5;
    this.alpha[i] = this.baseAlpha[i];
    this.maxLife[i] = o.life ?? 1.5;
    this.life[i] = this.maxLife[i];
    this.grav[i] = o.gravity ?? 0;
    this.drag[i] = o.drag ?? 0;
  }

  update(dt) {
    const n = this.count;
    let i = 0;
    const wx = this.wind.x * this.windFactor, wy = this.wind.y * this.windFactor, wz = this.wind.z * this.windFactor;
    while (i < this.count) {
      this.life[i] -= dt;
      if (this.life[i] <= 0) {
        // swap with last
        const j = --this.count;
        if (j !== i) {
          for (const arr of [this.pos, this.vel, this.col]) {
            arr[i * 3] = arr[j * 3]; arr[i * 3 + 1] = arr[j * 3 + 1]; arr[i * 3 + 2] = arr[j * 3 + 2];
          }
          this.size[i] = this.size[j]; this.sizeEnd[i] = this.sizeEnd[j];
          this.alpha[i] = this.alpha[j]; this.baseAlpha[i] = this.baseAlpha[j];
          this.life[i] = this.life[j]; this.maxLife[i] = this.maxLife[j];
          this.grav[i] = this.grav[j]; this.drag[i] = this.drag[j];
        }
        continue;
      }
      const dragK = Math.max(0, 1 - this.drag[i] * dt);
      this.vel[i * 3] = this.vel[i * 3] * dragK + wx * dt;
      this.vel[i * 3 + 1] = this.vel[i * 3 + 1] * dragK + (this.grav[i] + wy) * dt;
      this.vel[i * 3 + 2] = this.vel[i * 3 + 2] * dragK + wz * dt;
      this.pos[i * 3] += this.vel[i * 3] * dt;
      this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt;
      this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      const t = 1 - this.life[i] / this.maxLife[i];
      this.size[i] = this.size[i] + (this.sizeEnd[i] - this.size[i]) * Math.min(1, dt * 3);
      this.alpha[i] = this.baseAlpha[i] * (t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85);
      i++;
    }
    this.geo.setDrawRange(0, this.count);
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.aColor.needsUpdate = true;
    this.geo.attributes.aSize.needsUpdate = true;
    this.geo.attributes.aAlpha.needsUpdate = true;
    void n;
  }
}