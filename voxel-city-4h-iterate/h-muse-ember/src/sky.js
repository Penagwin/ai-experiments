import * as THREE from 'three';
import { makeRng, clamp, lerp, smoothstep, canvasTexture, getGlowTexture } from './util.js';

// Sky dome, stars, sun/moon sprites, cloud sea, drifting voxel clouds and
// distant islets. createSky owns no fog/lighting: applyTime returns the
// suggested values in env for the caller (main) to apply.
export function createSky(scene) {
  const rng = makeRng(7411);
  const group = new THREE.Group();
  group.name = 'sky';

  // Palette (cloned before use so these are never mutated).
  const PAL = {
    topNight: new THREE.Color(0x050912),
    topDay: new THREE.Color(0x2e6bd8),
    topWarm: new THREE.Color(0x3b3a6e),
    horizonNight: new THREE.Color(0x141f38),
    horizonDeepNight: new THREE.Color(0x1b2947),
    horizonDay: new THREE.Color(0xbfe0ff),
    horizonWarm: new THREE.Color(0xff8f3f),
    sunDay: new THREE.Color(0xfff3da),
    sunLow: new THREE.Color(0xff9440),
    sunSpriteDay: new THREE.Color(0xfff6e0),
    sunSpriteLow: new THREE.Color(0xff9a40),
    cloudNight: new THREE.Color(0x54657f),
    cloudDay: new THREE.Color(0xffffff),
    cloudWarm: new THREE.Color(0xffb287),
    white: new THREE.Color(0xffffff),
  };

  const smooth01 = (x) => {
    const t = clamp(x, 0, 1);
    return t * t * (3 - 2 * t);
  };

  // ---- 1. Sky dome ------------------------------------------------------
  const domeUniforms = {
    topColor: { value: new THREE.Color(0x2e6bd8) },
    horizonColor: { value: new THREE.Color(0xbfe0ff) },
    sunDirection: { value: new THREE.Vector3(0, 1, 0) },
    sunColor: { value: new THREE.Color(0xfff3da) },
    fogColor: { value: new THREE.Color(0xbfe0ff) },
  };
  const domeMat = new THREE.ShaderMaterial({
    uniforms: domeUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec3 vWorldPos;
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      uniform vec3 sunDirection;
      uniform vec3 sunColor;
      uniform vec3 fogColor;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = dir.y;
        vec3 col = mix(horizonColor, topColor, pow(clamp(h, 0.0, 1.0), 0.55));
        col = mix(col, fogColor * 0.82, 1.0 - smoothstep(-0.25, 0.0, h));
        float d = max(dot(dir, sunDirection), 0.0);
        float disc = smoothstep(0.9993, 0.9997, d) * 3.0;
        float halo = pow(d, 220.0) * 0.55 + pow(d, 7.0) * 0.22;
        col += sunColor * (disc + halo);
        col += pow(d, 3.0) * pow(1.0 - abs(h), 3.0) * 0.35 * sunColor;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), domeMat);
  dome.frustumCulled = false;
  dome.renderOrder = -10;
  group.add(dome);

  // ---- 2. Stars (two twinkling layers) ----------------------------------
  const starMats = [];
  function makeStarLayer() {
    const count = 700;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const tint = new THREE.Color();
    for (let i = 0; i < count; i++) {
      // y = -0.07..1 with 1-pow(rand,1.5) so ~60% sit in the upper
      // hemisphere and many are near overhead; y > -60 at radius 840.
      const yDir = -0.07 + 1.07 * (1 - Math.pow(rng(), 1.5));
      const az = rng() * Math.PI * 2;
      const horiz = Math.sqrt(Math.max(0, 1 - yDir * yDir));
      positions[i * 3] = Math.cos(az) * horiz * 840;
      positions[i * 3 + 1] = yDir * 840;
      positions[i * 3 + 2] = Math.sin(az) * horiz * 840;
      const warmStar = rng();
      if (warmStar < 0.18) tint.setHex(0xffe3b5);
      else if (warmStar < 0.4) tint.setHex(0xbdd4ff);
      else tint.setHex(0xffffff);
      tint.multiplyScalar(0.55 + rng() * 0.45);
      colors[i * 3] = tint.r;
      colors[i * 3 + 1] = tint.g;
      colors[i * 3 + 2] = tint.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      size: 1.7,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      fog: false,
      vertexColors: true,
    });
    starMats.push(mat);
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    return points;
  }
  group.add(makeStarLayer());
  group.add(makeStarLayer());

  // ---- 3. Sun and moon sprites ------------------------------------------
  const sunMat = new THREE.SpriteMaterial({
    map: getGlowTexture(),
    color: 0xfff6e0,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const sunSprite = new THREE.Sprite(sunMat);
  sunSprite.scale.set(170, 170, 1);
  group.add(sunSprite);

  const moonTex = canvasTexture(128, 128, (ctx) => {
    ctx.clearRect(0, 0, 128, 128);
    ctx.fillStyle = '#eef2ff';
    ctx.beginPath();
    ctx.arc(64, 64, 38, 0, Math.PI * 2);
    ctx.fill();
    // Cut an offset disc out of the lit face to leave a crescent.
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(83, 52, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  });
  const moonMat = new THREE.SpriteMaterial({
    map: moonTex,
    color: 0xe8efff,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false,
  });
  const moonSprite = new THREE.Sprite(moonMat);
  moonSprite.scale.set(55, 55, 1);
  group.add(moonSprite);

  // ---- Shared instanced-box bookkeeping ---------------------------------
  const _m = new THREE.Matrix4();
  const _q = new THREE.Quaternion();
  const _e = new THREE.Euler();
  const _p = new THREE.Vector3();
  const _s = new THREE.Vector3();
  const _c = new THREE.Color();

  function composeItems(mesh, items) {
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      _e.set(0, it.ry, 0);
      _q.setFromEuler(_e);
      _p.set(it.x, it.y, it.z);
      _s.set(it.sx, it.sy, it.sz);
      _m.compose(_p, _q, _s);
      mesh.setMatrixAt(i, _m);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  function makeInstanced(items, material, dynamic) {
    const mesh = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 1, 1),
      material,
      Math.max(1, items.length),
    );
    mesh.count = items.length;
    if (dynamic) mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.frustumCulled = false;
    composeItems(mesh, items);
    return mesh;
  }

  // ---- 4. Cloud sea (below y=-30 everywhere, under the city too) -------
  const SEA_BLUE = new THREE.Color(0xb7c9e6);
  const seaItems = [];
  for (let c = 0; c < 340; c++) {
    const r = 60 + 560 * Math.pow(rng(), 1.35);
    const ang = rng() * Math.PI * 2;
    const cx = Math.cos(ang) * r;
    const cz = Math.sin(ang) * r;
    const cy = lerp(-42, -54, r / 620) + rng() * 4;
    const speed = 0.5 + rng() * 1.0; // shared per cluster so it stays intact
    const n = 6 + Math.floor(rng() * 5); // 6..10
    for (let i = 0; i < n; i++) {
      const layerY = rng() < 0.5 ? -1.5 : 1.5;
      seaItems.push({
        x: cx + (rng() - 0.5) * 22,
        y: cy + layerY + (rng() - 0.5) * 1.6,
        z: cz + (rng() - 0.5) * 16,
        sx: 8 + rng() * 12,
        sy: 3 + rng() * 4,
        sz: 7 + rng() * 9,
        ry: (rng() - 0.5) * 0.6,
        speed,
      });
    }
  }
  const seaMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 1,
    emissive: 0xffffff,
    emissiveIntensity: 0.02,
  });
  const seaMesh = makeInstanced(seaItems, seaMat, true);
  for (let i = 0; i < seaItems.length; i++) {
    _c.copy(PAL.white).lerp(SEA_BLUE, rng() * 0.9).multiplyScalar(0.92 + rng() * 0.08);
    seaMesh.setColorAt(i, _c);
  }
  if (seaMesh.instanceColor) seaMesh.instanceColor.needsUpdate = true;

  const cloudSeaGroup = new THREE.Group();
  cloudSeaGroup.name = 'cloudSea';
  // Large base disc hides sky gaps between sea boxes when viewed from above.
  const seaBaseMat = new THREE.MeshStandardMaterial({
    color: 0xdbe7f4,
    roughness: 1,
    fog: true,
  });
  const seaBase = new THREE.Mesh(new THREE.CircleGeometry(1080, 48), seaBaseMat);
  seaBase.rotation.x = -Math.PI / 2;
  seaBase.position.y = -63;
  seaBase.receiveShadow = false;
  seaBase.castShadow = false;
  cloudSeaGroup.add(seaBase);
  cloudSeaGroup.add(seaMesh);
  group.add(cloudSeaGroup);

  // ---- 5. Drifting voxel clouds -----------------------------------------
  const SATELLITES = [[100, 90], [-96, -76], [100, -88]];
  const BRIDGES = [
    [44, 44, 82, 74],
    [-44, -38, -74, -58],
  ];
  // Mid-cloud cluster centres must stay clear of the city centre and of
  // every camera preset, so no cluster sits over the central tower or
  // right on a preset camera (e.g. the dusk view at (-108, 54, 124)).
  const MID_MIN_RHO = 55;
  const MID_CAMERA_CLEARANCE = 30;
  const CAMERA_PRESETS = [
    [88, 80, 172],
    [142, 88, 168],
    [-96, 24, 68],
    [21, 20, 60],
    [42, -17, 152],
    [-108, 54, 124],
    [30, 26, -78],
    [100, 14, 140],
  ];
  function midCentreAllowed(cx, cy, cz) {
    if (Math.hypot(cx, cz) < MID_MIN_RHO) return false;
    for (const [px, py, pz] of CAMERA_PRESETS) {
      const dx = cx - px;
      const dy = cy - py;
      const dz = cz - pz;
      if (dx * dx + dy * dy + dz * dz < MID_CAMERA_CLEARANCE * MID_CAMERA_CLEARANCE) return false;
    }
    return true;
  }

  function distToSegmentXZ(px, pz, ax, az, bx, bz) {
    const abx = bx - ax;
    const abz = bz - az;
    const t = clamp(((px - ax) * abx + (pz - az) * abz) / (abx * abx + abz * abz), 0, 1);
    const dx = px - (ax + abx * t);
    const dz = pz - (az + abz * t);
    return Math.hypot(dx, dz);
  }

  // Per-box placement rules (checked on every box of a candidate cluster).
  function midBoxAllowed(x, y, z) {
    const rho = Math.hypot(x, z);
    if (rho < 55) return false;
    if (rho < 85) {
      if (y < 50 || y > 64) return false;
    } else if (!((y >= -26 && y <= -14) || (y >= 34 && y <= 55))) {
      return false;
    }
    if (y < 0) {
      for (const [sx, sz] of SATELLITES) {
        if (Math.hypot(x - sx, z - sz) < 32) return false;
      }
    }
    if (y > -14) {
      for (const [ax, az, bx, bz] of BRIDGES) {
        if (distToSegmentXZ(x, z, ax, az, bx, bz) < 6) return false;
      }
    }
    return true;
  }

  function buildMidCluster(cx, cz, cy, speed) {
    const n = 7 + Math.floor(rng() * 5); // 7..11, puffy clusters
    const boxes = [];
    for (let i = 0; i < n; i++) {
      // Rounder plan offsets: uniform disc around the cluster centre.
      const oAng = rng() * Math.PI * 2;
      const oRad = Math.sqrt(rng()) * 9;
      const bx = cx + Math.cos(oAng) * oRad;
      const by = cy + (rng() - 0.5) * 5; // stacked within +/-2.5
      const bz = cz + Math.sin(oAng) * oRad;
      if (!midBoxAllowed(bx, by, bz)) return null;
      boxes.push({
        x: bx,
        y: by,
        z: bz,
        sx: 5 + rng() * 8,
        sy: 2.5 + rng() * 3,
        sz: 4 + rng() * 6,
        ry: (rng() - 0.5) * 0.5,
        speed,
      });
    }
    return boxes;
  }

  const midItems = [];
  for (let c = 0; c < 110; c++) {
    const speed = 1.2 + rng() * 1.8;
    let placed = null;
    for (let attempt = 0; attempt < 200 && !placed; attempt++) {
      const ang = rng() * Math.PI * 2;
      const rad = 540 * Math.sqrt(rng());
      const cx = Math.cos(ang) * rad;
      const cz = Math.sin(ang) * rad;
      const rho = Math.hypot(cx, cz);
      if (rho < MID_MIN_RHO) continue;
      let cy;
      if (rho < 85) cy = 52.5 + rng() * 9; // boxes (+/-2.5) land in [50, 64]
      else if (rng() < 0.5) cy = -23.5 + rng() * 7; // boxes in [-26, -14]
      else cy = 36.5 + rng() * 16; // boxes in [34, 55]
      if (!midCentreAllowed(cx, cy, cz)) continue;
      placed = buildMidCluster(cx, cz, cy, speed);
    }
    if (!placed) placed = []; // no safe placement found; never fall back to the centre
    for (const b of placed) midItems.push(b);
  }
  const midMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 1,
    emissive: 0xffffff,
    emissiveIntensity: 0.02,
  });
  const midMesh = makeInstanced(midItems, midMat, true);
  const MID_BLUE = new THREE.Color(0xcfe0f5);
  for (let i = 0; i < midItems.length; i++) {
    _c.copy(PAL.white).lerp(MID_BLUE, rng() * 0.85).multiplyScalar(0.93 + rng() * 0.07);
    midMesh.setColorAt(i, _c);
  }
  if (midMesh.instanceColor) midMesh.instanceColor.needsUpdate = true;
  group.add(midMesh);

  // ---- 6. Distant islets (static, NOT in cloudSeaGroup) ------------------
  const isletGroup = new THREE.Group();
  isletGroup.name = 'distantIslets';
  const isletItems = [];
  const isletColors = [];
  const ROCK = new THREE.Color(0xa79b8a);
  const ROCK_DARK = new THREE.Color(0x94887a);
  const ROCK_LIGHT = new THREE.Color(0xb3a692);
  const GRASS = new THREE.Color(0x7cb568);
  for (let k = 0; k < 14; k++) {
    const ang = rng() * Math.PI * 2;
    const dist = 230 + rng() * 270; // 230..500 from origin
    const cx = Math.cos(ang) * dist;
    const cz = Math.sin(ang) * dist;
    const cy = -15 + rng() * 60; // -15..45 (top layer)
    const layers = 4 + Math.floor(rng() * 3); // 4..6 tapering down
    const grassy = rng() < 0.45;
    const topW = 12 + rng() * 8;
    for (let i = 0; i < layers; i++) {
      const f = layers > 1 ? i / (layers - 1) : 0;
      const w = lerp(topW, 3.5, f) * (0.85 + rng() * 0.3);
      isletItems.push({
        x: cx + (rng() - 0.5) * 3 * (1 - f),
        y: cy - i * 3.4,
        z: cz + (rng() - 0.5) * 3 * (1 - f),
        sx: w,
        sy: 3 + rng() * 2,
        sz: w * (0.7 + rng() * 0.5),
        ry: rng() * Math.PI,
        speed: 0,
      });
      if (i === 0 && grassy) isletColors.push(GRASS.clone());
      else {
        const c = ROCK.clone();
        if (rng() < 0.5) c.lerp(ROCK_DARK, rng() * 0.6);
        else c.lerp(ROCK_LIGHT, rng() * 0.6);
        isletColors.push(c);
      }
    }
  }
  const isletMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 1,
    emissive: 0xffffff,
    emissiveIntensity: 0.06,
  });
  const isletMesh = makeInstanced(isletItems, isletMat, false);
  for (let i = 0; i < isletItems.length; i++) isletMesh.setColorAt(i, isletColors[i]);
  if (isletMesh.instanceColor) isletMesh.instanceColor.needsUpdate = true;
  isletGroup.add(isletMesh);
  group.add(isletGroup);

  // ---- Time of day --------------------------------------------------------
  let lastSunDir = new THREE.Vector3(0, 1, 0);
  let lastMoonDir = new THREE.Vector3(0, -1, 0);
  let lastDarkness = 0;
  let lastStarBase = 0;
  let elapsed = 0;

  function applyTime(hour) {
    const theta = ((hour - 6) / 12) * Math.PI;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);

    const sunDir = new THREE.Vector3(cosT, sinT, 0.38).normalize();
    const moonDir = new THREE.Vector3(-cosT, -sinT, -0.38).normalize();
    const sunElevation = Math.asin(clamp(sunDir.y, -1, 1));

    const dayness = smoothstep(-0.16, 0.32, sinT);
    const darkness = 1 - dayness;
    const warm = clamp(1 - Math.abs(sinT) * 3, 0, 1) * (sinT > -0.18 ? 1 : 0.25);

    const skyTop = PAL.topNight.clone().lerp(PAL.topDay, dayness).lerp(PAL.topWarm, warm * 0.35);
    const skyHorizon = PAL.horizonNight.clone().lerp(PAL.horizonDay, dayness);
    // Deep night drifts slightly toward #1b2947 before the warm glow applies.
    const deepNight = clamp((-sinT - 0.2) / 0.8, 0, 1);
    skyHorizon.lerp(PAL.horizonDeepNight, deepNight * 0.45);
    skyHorizon.lerp(PAL.horizonWarm, warm * 0.55);
    const fogColor = skyHorizon.clone().lerp(skyTop, 0.25);
    const sunColor = PAL.sunDay.clone().lerp(PAL.sunLow, warm);

    const sunI = 3.4 * dayness + 1.1 * warm * (sinT > -0.05 ? 1 : 0.2) + 0.5 * clamp(1 - Math.abs(sinT + 0.05) * 3, 0, 1);
    const hemiI = 0.30 + 0.65 * dayness + 0.45 * clamp(1 - Math.abs(sinT) * 2.5, 0, 1);

    // Cloud tints (material colours multiply the instance colours).
    const seaTint = PAL.cloudNight.clone().lerp(PAL.cloudDay, dayness).lerp(PAL.cloudWarm, warm * 0.45);
    seaMat.color.copy(seaTint);
    midMat.color.copy(seaTint.clone().lerp(PAL.white, 0.12)); // slightly brighter
    // Emissive lift so clouds never crush to black at dusk/night.
    seaMat.emissiveIntensity = 0.20 * dayness + 0.02;
    midMat.emissiveIntensity = 0.20 * dayness + 0.02;

    // Stars.
    lastDarkness = darkness;
    lastStarBase = Math.pow(darkness, 1.4) * 0.95;
    starMats[0].opacity = lastStarBase;
    starMats[1].opacity = lastStarBase;

    // Sun / moon sprites.
    sunMat.opacity = smooth01((sinT + 0.22) / 0.3);
    sunMat.color.copy(PAL.sunSpriteDay.clone().lerp(PAL.sunSpriteLow, warm));
    sunSprite.position.copy(sunDir).multiplyScalar(800);
    sunSprite.visible = sunMat.opacity > 0.001;

    const moonOpacity = smooth01((-sinT - 0.02) / 0.25) * 0.95;
    moonMat.opacity = moonOpacity;
    moonSprite.position.copy(moonDir).multiplyScalar(800);
    moonSprite.visible = moonOpacity > 0.01;

    lastSunDir.copy(sunDir);
    lastMoonDir.copy(moonDir);

    // Dome uniforms.
    domeUniforms.topColor.value.copy(skyTop);
    domeUniforms.horizonColor.value.copy(skyHorizon);
    domeUniforms.sunDirection.value.copy(sunDir);
    domeUniforms.sunColor.value.copy(sunColor);
    domeUniforms.fogColor.value.copy(fogColor);

    return {
      sunDir: sunDir.clone(),
      sunElevation,
      darkness,
      skyTop: skyTop.clone(),
      skyHorizon: skyHorizon.clone(),
      fogColor: fogColor.clone(),
      sunColor: sunColor.clone(),
      sunI,
      hemiI,
      moonDir: moonDir.clone(),
    };
  }

  function driftItems(items, dt, wrap) {
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      it.x += it.speed * dt;
      if (it.x > wrap) it.x -= wrap * 2;
      else if (it.x < -wrap) it.x += wrap * 2;
    }
  }

  function update(dt, env) {
    const step = dt || 0;
    elapsed += step;

    if (env) {
      if (typeof env.darkness === 'number') {
        lastDarkness = env.darkness;
        lastStarBase = Math.pow(clamp(lastDarkness, 0, 1), 1.4) * 0.95;
      }
      if (env.sunDir && typeof env.sunDir.copy === 'function') lastSunDir.copy(env.sunDir);
      if (env.moonDir && typeof env.moonDir.copy === 'function') lastMoonDir.copy(env.moonDir);
    }

    driftItems(seaItems, step, 980);
    composeItems(seaMesh, seaItems);
    driftItems(midItems, step, 900);
    composeItems(midMesh, midItems);

    // Opposite-phase twinkle on the two star layers.
    starMats[0].opacity = lastStarBase * (0.75 + 0.25 * Math.sin(elapsed * 2 + Math.PI));
    starMats[1].opacity = lastStarBase * (0.75 + 0.25 * Math.sin(elapsed * 2));

    isletGroup.rotation.y += 0.002 * step;

    sunSprite.position.copy(lastSunDir).multiplyScalar(800);
    moonSprite.position.copy(lastMoonDir).multiplyScalar(800);
  }

  if (scene) {
    scene.background = null;
    if (typeof scene.add === 'function') scene.add(group);
  }

  applyTime(9.4);

  return { group, applyTime, update, cloudSeaGroup };
}
