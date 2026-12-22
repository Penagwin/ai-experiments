import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { state } from './state.js';

export function createScene() {
  const container = document.getElementById('app');
  if (!container) throw new Error('#app container missing');
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xd8c9a8, 0.0038);

  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 1200);
  camera.position.set(95, 62, 115);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 14, 0);
  controls.enableDamping = true; controls.dampingFactor = 0.06;
  controls.maxPolarAngle = 1.52; controls.minPolarAngle = 0.12;
  controls.minDistance = 10; controls.maxDistance = 340;
  controls.update();

  const hemi = new THREE.HemisphereLight(0xbfd4e6, 0x8a6a4a, 0.85);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe6b0, 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -170; sun.shadow.camera.right = 170;
  sun.shadow.camera.top = 170; sun.shadow.camera.bottom = -170;
  sun.shadow.camera.near = 10; sun.shadow.camera.far = 520;
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.6;
  sun.position.set(120, 160, 80);
  scene.add(sun); scene.add(sun.target);
  const fill = new THREE.DirectionalLight(0x9fc0e0, 0.35);
  fill.position.set(-90, 60, -110); scene.add(fill);

  // Gradient sky dome (BackSide shader). Weather updates the uniforms.
  const skyUniforms = {
    topColor: { value: new THREE.Color(0x4a7fb5) },
    horizonColor: { value: new THREE.Color(0xe8d9b0) },
    bottomColor: { value: new THREE.Color(0x9a8f7d) },
    sunDirection: { value: new THREE.Vector3(0.5, 0.7, 0.3).normalize() },
    sunColor: { value: new THREE.Color(0xffe6b0) },
  };
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: skyUniforms,
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      uniform vec3 topColor, horizonColor, bottomColor, sunColor; uniform vec3 sunDirection; varying vec3 vDir;
      void main(){
        float h = clamp(vDir.y, -1.0, 1.0);
        vec3 col = h > 0.0 ? mix(horizonColor, topColor, pow(h, 0.38)) : mix(horizonColor, bottomColor, pow(-h, 0.6));
        float d = max(dot(normalize(vDir), normalize(sunDirection)), 0.0);
        col += sunColor * (pow(d, 350.0) * 1.6 + pow(d, 12.0) * 0.18);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), skyMat);
  sky.renderOrder = -10; sky.frustumCulled = false;
  scene.add(sky);

  const clock = new THREE.Clock();
  const raycaster = new THREE.Raycaster();

  function setQuality(q) {
    state.quality = q;
    const low = q === 'low';
    renderer.setPixelRatio(low ? Math.min(window.devicePixelRatio, 1.25) : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !low;
    sun.castShadow = !low;
    if (low && sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    scene.traverse(o => { if (o.material) o.material.needsUpdate = true; });
  }
  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
  window.addEventListener('resize', onResize);

  return { scene, camera, renderer, controls, lights: { hemi, sun, fill }, sky, skyUniforms, clock, raycaster, setQuality, onResize };
}
export default createScene;
