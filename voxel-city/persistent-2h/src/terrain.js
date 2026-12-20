import * as THREE from 'three';
import { ISLANDS, islandEdge } from './layout.js';
import {
  clamp,
  fbm,
  hdrColor,
  makeCloudTexture,
  makeNoiseTexture,
  mulberry32,
  smoothstep,
  valueNoise,
} from './utils.js';

const ROCK = {
  deep: new THREE.Color(0x2c2350),
  mid: new THREE.Color(0x4b3569),
  upper: new THREE.Color(0x764b65),
  soil: new THREE.Color(0x8c5b56),
};

const CAP_PALETTES = {
  city: [0x6f9a5f, 0x7ba662, 0x648f5c, 0x84aa66, 0x5d8858],
  depot: [0xb59462, 0xa89a64, 0xc4a06a, 0x9d8f62],
  observatory: [0xcfc8e8, 0xbdbbe3, 0xe0d7ee, 0xa8c0df],
  temple: [0x4f8c72, 0x5f9b7c, 0x437b69, 0x6ba183, 0x9a6f5e],
  garden: [0x5f9a5a, 0x73aa62, 0x4f8c60, 0x80b368, 0x58a06b],
};

function capColorFor(island, x, z, rng) {
  const pal = CAP_PALETTES[island.biome];
  const f = fbm(x * 0.075 + 3.1, z * 0.075 - 1.7, island.seed + 5, 3);
  const idx = clamp(Math.floor(f * 1.4 * pal.length), 0, pal.length - 1);
  const c = new THREE.Color(pal[idx]);
  if (island.biome === 'garden') {
    // flower dots on the hanging gardens
    const flower = valueNoise(x * 0.55, z * 0.55, 97);
    if (flower > 0.86) c.set(rng.pick([0xf08aa4, 0xffd26b, 0xd68cdd, 0xffffff]));
  } else if (island.biome === 'temple') {
    const patch = valueNoise(x * 0.3, z * 0.3, 31);
    if (patch > 0.78) c.set(rng.pick([0xb9624f, 0xc7725a, 0x9c5553]));
  } else if (island.biome === 'observatory') {
    const icy = fbm(x * 0.2, z * 0.2, 55, 2);
    if (icy > 0.62) c.set(rng.pick([0x99b8db, 0x8eaed6, 0xb0c6e4]));
  } else if (island.biome === 'main' || island.biome === 'city') {
    const dry = fbm(x * 0.09, z * 0.09, 17, 2);
    if (dry > 0.61) c.set(rng.pick([0xcab08c, 0xc2a57f, 0xd4bb96]));
  }
  c.offsetHSL(rng.range(-0.008, 0.008), rng.range(-0.04, 0.04), rng.range(-0.025, 0.025));
  return c;
}

/** Builds all floating island terrain into the shared voxel batches. */
export function createTerrain(solidBatch, glowBatch) {
  const crystalGlow = [
    hdrColor(0x58e8ff, 1.9),
    hdrColor(0xff6cc4, 1.8),
    hdrColor(0xa88bff, 1.9),
    hdrColor(0xffc35c, 1.8),
  ];
  const temp = new THREE.Color();

  for (const island of ISLANDS) {
    const rng = mulberry32(island.seed * 7919 + 13);
    const x0 = Math.floor(island.x - island.rx - 3);
    const x1 = Math.ceil(island.x + island.rx + 3);
    const z0 = Math.floor(island.z - island.rz - 3);
    const z1 = Math.ceil(island.z + island.rz + 3);

    for (let gx = x0; gx <= x1; gx++) {
      for (let gz = z0; gz <= z1; gz++) {
        const { r } = islandEdge(gx, gz, island);
        if (r >= 0.985) continue;
        const topY = island.top - (r > 0.945 ? 0.55 : 0);
        const falloff = 1 - Math.pow(r / 0.985, 1.85);
        const depthNoise = 0.84 + 0.32 * fbm(gx * 0.13 + 1.7, gz * 0.13 - 4.2, island.seed + 9, 3);
        // sharpen a few rock "keels" below the centre
        const ridge = Math.max(0, fbm(gx * 0.09 - 2.1, gz * 0.09 + 5.3, island.seed + 21, 2) - 0.46) * 2.2;
        const depth = Math.max(0.7, island.depth * Math.pow(Math.max(falloff, 0), 0.62) * depthNoise * (1 + ridge * (1 - r)));
        const bottom = topY - depth;

        const colShade = 0.88 + 0.24 * valueNoise(gx * 0.9 + 11.3, gz * 0.9 - 7.1, island.seed);
        const bands = [
          { lo: -1000, hi: island.top - 18, color: ROCK.deep, vary: 0.1 },
          { lo: island.top - 18, hi: island.top - 9, color: ROCK.mid, vary: 0.11 },
          { lo: island.top - 9, hi: island.top - 3.2, color: ROCK.upper, vary: 0.1 },
          { lo: island.top - 3.2, hi: island.top - 1.1, color: ROCK.soil, vary: 0.09 },
        ];
        for (const band of bands) {
          const lo = Math.max(bottom, band.lo);
          const hi = Math.min(topY - 1.1, band.hi);
          if (hi - lo < 0.08) continue;
          temp.copy(band.color);
          const n = valueNoise(gx * 0.33 + band.lo * 0.1, gz * 0.33 - band.lo * 0.07, island.seed + 3);
          temp.multiplyScalar(colShade * (1 - band.vary * 0.5 + band.vary * n));
          // warm the sun-facing strata slightly
          temp.r *= 1.02;
          solidBatch.add(gx, (lo + hi) / 2, gz, 1.0, hi - lo, 1.0, temp.clone());
        }

        // lush cap
        const capBottom = Math.max(bottom, topY - 1.1);
        temp.copy(capColorFor(island, gx, gz, rng));
        const capH = topY - capBottom;
        solidBatch.add(gx, (topY + capBottom) / 2, gz, 1.0, capH, 1.0, temp.clone());

        // hanging stalactite blocks
        if (r < 0.82 && rng.chance(0.18)) {
          const drop = rng.range(0.7, 2.2) * (1 - r * 0.5);
          const w = rng.range(0.55, 0.95);
          temp.copy(ROCK.deep).lerp(ROCK.mid, rng.range(0.1, 0.7));
          temp.multiplyScalar(rng.range(0.8, 1.05));
          solidBatch.add(gx + rng.range(-0.22, 0.22), bottom - drop / 2 + 0.18, gz + rng.range(-0.22, 0.22), w, drop, w, temp.clone());
          if (rng.chance(0.35)) {
            temp.multiplyScalar(0.8);
            solidBatch.add(gx + rng.range(-0.3, 0.3), bottom - drop - 0.35, gz + rng.range(-0.3, 0.3), w * 0.55, 0.9, w * 0.55, temp.clone());
          }
        }

        // embedded luminous crystals in the underside
        if (r < 0.86 && rng.chance(island.biome === 'observatory' || island.biome === 'temple' ? 0.024 : 0.013)) {
          const cc = rng.pick(crystalGlow);
          const cx = gx + rng.range(-0.25, 0.25);
          const cz = gz + rng.range(-0.25, 0.25);
          const h = rng.range(0.9, 1.9);
          glowBatch.add(cx, bottom - h * 0.25, cz, 0.5, h, 0.5, cc, rng.range(-0.3, 0.3));
          if (rng.chance(0.6)) {
            glowBatch.add(cx + rng.range(-0.6, 0.6), bottom - 0.1, cz + rng.range(-0.6, 0.6), 0.36, h * 0.65, 0.36, cc, rng.range(-0.5, 0.5));
          }
        }
      }
    }
  }
}

/** Stone rim around a circular pond. */
function addPondRim(solidBatch, cx, cz, topY, radius, rng) {
  const stones = new THREE.Color();
  const count = Math.ceil((Math.PI * 2 * (radius + 0.5)) / 0.95);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const rr = radius + 0.55 + rng.range(-0.12, 0.22);
    const x = cx + Math.cos(a) * rr;
    const z = cz + Math.sin(a) * rr;
    stones.set(rng.pick([0xcdb392, 0xb99b80, 0xdfc7a4, 0xa88f7e]));
    stones.multiplyScalar(rng.range(0.92, 1.08));
    const h = rng.range(0.35, 0.62);
    solidBatch.add(x, topY + h / 2 - 0.2, z, rng.range(0.85, 1.15), h + 0.2, rng.range(0.85, 1.2), stones.clone(), rng.range(-0.4, 0.4));
  }
}

const waterVert = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorld;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorld = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const pondFrag = /* glsl */ `
  precision highp float;
  uniform sampler2D uNoise;
  uniform float uTime;
  uniform vec3 uDeep;
  uniform vec3 uShallow;
  uniform vec3 uSpark;
  varying vec2 vUv;

  void main() {
    vec2 uv = vUv * 2.0 - 1.0;
    float r = length(uv);
    float edge = smoothstep(1.0, 0.82, r);
    vec2 p = vUv * 2.6;
    float n1 = texture2D(uNoise, p + vec2(uTime * 0.016, uTime * 0.011)).r;
    float n2 = texture2D(uNoise, p * 2.1 - vec2(uTime * 0.02, uTime * 0.008) + 0.37).g;
    float wave = n1 * 0.62 + n2 * 0.38;
    vec3 col = mix(uDeep, uShallow, smoothstep(0.28, 0.72, wave));
    col = mix(col, uShallow * 1.15, smoothstep(0.5, 0.25, r) * 0.25);
    float glint = smoothstep(0.72, 0.86, wave) * smoothstep(0.85, 0.25, r);
    col += uSpark * glint * 0.9;
    // soft warm reflection toward the rim
    col += vec3(0.95, 0.55, 0.45) * smoothstep(0.45, 0.95, r) * 0.16;
    gl_FragColor = vec4(col, edge);
  }
`;

const fallFrag = /* glsl */ `
  precision highp float;
  uniform sampler2D uNoise;
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uFoam;
  varying vec2 vUv;

  void main() {
    // uv.y: 0 at the bottom, 1 at the lip
    float fall = 1.0 - vUv.y;
    float n1 = texture2D(uNoise, vec2(vUv.x * 0.42 + 0.11, fall * 1.15 - uTime * 0.42)).r;
    float n2 = texture2D(uNoise, vec2(vUv.x * 1.35 + 0.53, fall * 2.8 - uTime * 0.88)).g;
    float n3 = texture2D(uNoise, vec2(vUv.x * 2.6 + 0.23, fall * 5.0 - uTime * 1.35)).b;
    float streak = n1 * 0.55 + n2 * 0.30 + n3 * 0.15;
    float edgeX = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
    float lip = smoothstep(0.975, 0.93, vUv.y);
    float foam = smoothstep(0.58, 0.84, streak + lip * 0.28 + (1.0 - vUv.y) * 0.08);
    vec3 col = mix(uColorA, uColorB, smoothstep(0.25, 0.72, streak));
    col = mix(col, uFoam, foam * 0.8);
    float alpha = edgeX * (0.62 + 0.34 * streak);
    alpha *= smoothstep(0.0, 0.18, vUv.y);
    alpha = max(alpha, lip * edgeX * 0.95);
    // ragged spray at the edges
    alpha *= 0.82 + 0.18 * smoothstep(0.2, 0.7, n2);
    gl_FragColor = vec4(col * 1.25, alpha);
  }
`;

/** Ponds, animated waterfalls and mist around the two main falls. */
export function createWater(scene, solidBatch, noiseTex, cloudTextures) {
  const group = new THREE.Group();
  group.name = 'water';
  const rng = mulberry32(424242);
  const pondMat = new THREE.ShaderMaterial({
    vertexShader: waterVert,
    fragmentShader: pondFrag,
    uniforms: {
      uNoise: { value: noiseTex },
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(0x24629a) },
      uShallow: { value: new THREE.Color(0x63c9dc) },
      uSpark: { value: new THREE.Color(0xffe3b0) },
    },
    transparent: true,
    depthWrite: false,
  });
  const fallMat = new THREE.ShaderMaterial({
    vertexShader: waterVert,
    fragmentShader: fallFrag,
    uniforms: {
      uNoise: { value: noiseTex },
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color(0x3c9fd2) },
      uColorB: { value: new THREE.Color(0xaef2f4) },
      uFoam: { value: new THREE.Color(0xfff6e6) },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const mists = [];
  const buildPondAndFall = ({ px, pz, radius, topY, fallPos, facing, fallWidth, fallHeight, mistTexShift = 0 }) => {
    const pond = new THREE.Mesh(new THREE.CircleGeometry(radius, 36), pondMat);
    pond.rotation.x = -Math.PI / 2;
    pond.position.set(px, topY + 0.08, pz);
    pond.renderOrder = 1;
    group.add(pond);
    addPondRim(solidBatch, px, pz, topY, radius, rng);

    // Two slightly crossed sheets give the fall volume from every camera angle.
    const totalH = fallHeight;
    const geo = new THREE.PlaneGeometry(fallWidth, totalH, 1, 8);
    for (let k = 0; k < 2; k++) {
      const sheet = new THREE.Mesh(geo, fallMat);
      sheet.position.set(fallPos.x, topY - totalH / 2 + 0.15, fallPos.z);
      sheet.rotation.y = facing + (k === 0 ? 0 : 0.55);
      sheet.renderOrder = 3;
      group.add(sheet);
    }
    // Foam at the lip: a row of glowing, pale cubes.
    const foam = new THREE.Color(0xcaf7ff);
    const dirX = Math.sin(facing);
    const dirZ = Math.cos(facing);
    const sideX = dirZ;
    const sideZ = -dirX;
    for (let i = 0; i < Math.round(fallWidth); i++) {
      const off = (i - (fallWidth - 1) / 2) * 1.0;
      solidBatch.add(
        fallPos.x + sideX * off,
        topY + 0.16 + rng.range(-0.08, 0.08),
        fallPos.z + sideZ * off,
        0.9, 0.4, 0.9,
        foam.clone().multiplyScalar(rng.range(0.85, 1.05))
      );
    }

    // Mist column at the base, sitting just above the cloud sea.
    const mistY = topY - fallHeight + 4.5;
    for (let i = 0; i < 11; i++) {
      const tex = cloudTextures[(i + mistTexShift) % cloudTextures.length];
      const mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: rng.range(0.34, 0.55),
        depthWrite: false,
        color: new THREE.Color(i % 3 === 0 ? 0xe8fbff : 0xf6ecff),
        rotation: rng.range(-0.3, 0.3),
      });
      const sp = new THREE.Sprite(mat);
      const s = rng.range(16, 28);
      sp.scale.set(s, s * 0.55, 1);
      const base = new THREE.Vector3(
        fallPos.x + dirX * rng.range(1.5, 6.0) + rng.range(-5, 5),
        mistY + rng.range(-2.5, 5.0),
        fallPos.z + dirZ * rng.range(1.5, 6.0) + rng.range(-5, 5)
      );
      sp.position.copy(base);
      sp.renderOrder = 4;
      group.add(sp);
      mists.push({ sp, base, phase: rng() * Math.PI * 2, bob: rng.range(0.8, 2.0), drift: rng.range(0.4, 1.1), baseOpacity: mat.opacity });
    }
  };

  // Main island "Silverstream" fall on the east side (faces the opening camera).
  buildPondAndFall({
    px: 22.0, pz: 8.0, radius: 4.1, topY: 0,
    fallPos: new THREE.Vector3(31.4, 0, 8.0),
    facing: 1.15, fallWidth: 4.4, fallHeight: 30.6, mistTexShift: 0,
  });
  // Water channel from the pond to the lip.
  for (let x = 24; x <= 30; x++) {
    solidBatch.add(x, 0.02, 8.0, 1.0, 0.32, 3.1, new THREE.Color(0x7fcfdf));
    solidBatch.add(x, 0.12, 6.35, 1.0, 0.5, 0.55, new THREE.Color(0xc9b08f));
    solidBatch.add(x, 0.12, 9.65, 1.0, 0.5, 0.55, new THREE.Color(0xb89c82));
  }

  // Hanging Gardens fall off the south rim.
  buildPondAndFall({
    px: -37.0, pz: 39.8, radius: 4.2, topY: -2,
    fallPos: new THREE.Vector3(-37.0, 0, 46.3),
    facing: 0.06, fallWidth: 4.6, fallHeight: 28.8, mistTexShift: 2,
  });
  for (let z = 43; z <= 45; z++) {
    solidBatch.add(-37.0, -1.98, z, 3.0, 0.32, 1.0, new THREE.Color(0x7fcfdf));
    solidBatch.add(-38.75, -1.88, z, 0.55, 0.5, 1.0, new THREE.Color(0xc9b08f));
    solidBatch.add(-35.25, -1.88, z, 0.55, 0.5, 1.0, new THREE.Color(0xb89c82));
  }

  scene.add(group);

  function update(time) {
    pondMat.uniforms.uTime.value = time;
    fallMat.uniforms.uTime.value = time;
    for (const m of mists) {
      m.sp.position.y = m.base.y + Math.sin(time * 0.55 + m.phase) * m.bob;
      m.sp.position.x = m.base.x + Math.sin(time * 0.21 + m.phase * 1.7) * m.drift;
      m.sp.material.opacity = m.baseOpacity * (0.86 + 0.14 * Math.sin(time * 0.8 + m.phase));
    }
  }

  return { group, update, pondMat, fallMat };
}
