// Post-processing pipeline: HDR render -> bloom -> tone-mapped sRGB output -> film grade.
// The final grade adds split-toning, a light vignette, subtle grain, and dithering.

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

export const GradeShader = {
  name: 'AureliaGradeShader',
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(1280, 720) },
    uVignette: { value: 0.25 },
    uGrain: { value: 0.016 },
    uSaturation: { value: 1.1 },
    uContrast: { value: 0.16 },
    uWarmth: { value: 1.25 },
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
    uniform vec2 uResolution;
    uniform float uVignette;
    uniform float uGrain;
    uniform float uSaturation;
    uniform float uContrast;
    uniform float uWarmth;

    varying vec2 vUv;

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    void main() {
      vec2 uv = vUv;
      vec3 color = texture2D(tDiffuse, uv).rgb;
      color = max(color, vec3(0.0));

      float lum = dot(color, vec3(0.2126, 0.7152, 0.0722));

      // Split-tone: cool violet shadows, warm peach highlights.
      vec3 shadowTint = color * vec3(0.955, 0.985, 1.055) + vec3(0.0, 0.002, 0.011);
      vec3 lightTint = color * vec3(1.0 + 0.035 * uWarmth, 1.0 + 0.004 * uWarmth, 1.0 - 0.045 * uWarmth) + vec3(0.010, 0.003, 0.0) * uWarmth;
      color = mix(shadowTint, lightTint, smoothstep(0.06, 0.72, lum));

      // Soft S-curve and saturation lift.
      vec3 curved = mix(color, color * color * (3.0 - 2.0 * color), uContrast);
      float lum2 = dot(curved, vec3(0.2126, 0.7152, 0.0722));
      color = mix(vec3(lum2), curved, uSaturation);

      // Lens vignette, elliptical and gentle.
      vec2 q = (uv - 0.5) * vec2(1.03, 0.97);
      float d = length(q);
      float vig = smoothstep(0.74, 0.28, d);
      color *= mix(1.0 - uVignette, 1.0, vig);

      // Fine animated grain, weighted toward the midtones/shadows.
      vec2 pixel = floor(uv * uResolution);
      float frame = floor(uTime * 24.0);
      float n = hash12(pixel + vec2(frame * 17.13, frame * 9.71));
      float grainWeight = 1.0 - 0.55 * smoothstep(0.25, 0.95, lum2);
      color += (n - 0.5) * uGrain * grainWeight;

      // Dither to keep sky gradients free of banding after tone mapping.
      float dither = hash12(pixel * 0.731 + vec2(13.1, 7.7));
      color += (dither - 0.5) / 255.0;

      gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
    }
  `,
};

export function createPostPipeline(renderer, scene, camera, options = {}) {
  const composer = new EffectComposer(renderer);

  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(1280, 720),
    options.bloomStrength ?? 0.52,
    options.bloomRadius ?? 0.58,
    options.bloomThreshold ?? 0.82,
  );
  composer.addPass(bloomPass);

  const outputPass = new OutputPass();
  composer.addPass(outputPass);

  const gradePass = new ShaderPass(GradeShader);
  composer.addPass(gradePass);

  let width = 1280;
  let height = 720;
  let pixelRatio = renderer.getPixelRatio();

  function applySizes() {
    gradePass.uniforms.uResolution.value.set(
      Math.max(1, Math.floor(width * pixelRatio)),
      Math.max(1, Math.floor(height * pixelRatio)),
    );
  }

  return {
    composer,
    renderPass,
    bloomPass,
    outputPass,
    gradePass,

    render(elapsed = 0) {
      gradePass.uniforms.uTime.value = elapsed;
      composer.render();
    },

    setSize(nextWidth, nextHeight) {
      width = Math.max(2, nextWidth);
      height = Math.max(2, nextHeight);
      composer.setSize(width, height);
      applySizes();
    },

    setPixelRatio(nextRatio) {
      pixelRatio = Math.max(0.5, nextRatio);
      composer.setPixelRatio(pixelRatio);
      applySizes();
    },

    setBloom({ strength, radius, threshold } = {}) {
      if (typeof strength === 'number') bloomPass.strength = strength;
      if (typeof radius === 'number') bloomPass.radius = radius;
      if (typeof threshold === 'number') bloomPass.threshold = threshold;
    },

    setGrade({ vignette, grain, saturation, contrast, warmth } = {}) {
      const u = gradePass.uniforms;
      if (typeof vignette === 'number') u.uVignette.value = vignette;
      if (typeof grain === 'number') u.uGrain.value = grain;
      if (typeof saturation === 'number') u.uSaturation.value = saturation;
      if (typeof contrast === 'number') u.uContrast.value = contrast;
      if (typeof warmth === 'number') u.uWarmth.value = warmth;
    },

    dispose() {
      bloomPass.dispose?.();
      outputPass.dispose?.();
      gradePass.dispose?.();
      composer.dispose?.();
    },
  };
}
