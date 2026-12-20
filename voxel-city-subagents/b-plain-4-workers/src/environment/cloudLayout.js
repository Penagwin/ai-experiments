// Procedural voxel-cloud layout. Pure data (no THREE import) so Node tests can
// validate every cloud cube's height and wrap bounds without a browser.
//
// Cluster mesh origin sits at world y = CLOUD_BASE_Y (-39). Cube `y` is the bottom
// of the cube in cluster-local space; cube top world = CLOUD_BASE_Y + y + h.
// The layout guarantees every main-cluster cube top is <= -32.65 and every bottom
// is >= -43.0. Far cloud banks are kept at |z| >= 270 so their horizontal radius
// from the origin stays >= 240 while they wrap in X, and their tops stay <= 17.

import { RNG, TAU, clamp } from '../core/utils.js';

export const CLOUD_BASE_Y = -39.0;
export const CLOUD_TOP_LIMIT_LOCAL = 6.35; // world top = -32.65
export const CLOUD_BOTTOM_LIMIT_LOCAL = -4.0; // world bottom = -43.0

export const CLOUD_WRAP_MIN_X = -365;
export const CLOUD_WRAP_MAX_X = 365;
export const CLOUD_WRAP_FADE = 30;
export const CLOUD_WRAP_SPAN = CLOUD_WRAP_MAX_X - CLOUD_WRAP_MIN_X;

export const CLOUD_PALETTE = [
  '#fff0df',
  '#ffe5d4',
  '#f5d1de',
  '#ffe7d5',
  '#efd0e2',
  '#d6c1e9',
  '#f8dfca',
  '#bfa8d9',
];

export const CLOUD_BANK_PALETTE = [
  '#ffe6d6',
  '#fff0df',
  '#f2d6df',
  '#ffdbca',
  '#e6d1ea',
  '#f6decb',
];

const smooth01 = (t) => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};

/** Wrapped X position of a drifting cloud cluster at time t (seconds, accumulated dt). */
export function cloudClusterX(startX, speed, t) {
  const rel = (((startX - CLOUD_WRAP_MIN_X + speed * t) % CLOUD_WRAP_SPAN) + CLOUD_WRAP_SPAN) % CLOUD_WRAP_SPAN;
  return CLOUD_WRAP_MIN_X + rel;
}

/**
 * Scale fade (0..1) used at the X wrap boundary so a cluster shrinks smoothly to
 * nothing before wrapping and grows back afterwards. Exact 0 at both boundaries.
 */
export function cloudWrapFade(x) {
  const inFade = smooth01((x - CLOUD_WRAP_MIN_X) / CLOUD_WRAP_FADE);
  const outFade = smooth01((CLOUD_WRAP_MAX_X - x) / CLOUD_WRAP_FADE);
  return inFade * outFade;
}

function createCubeSink(cubes) {
  return function addCube({ x, z, w, d, h, top, color, maxTop = CLOUD_TOP_LIMIT_LOCAL, minBottom = CLOUD_BOTTOM_LIMIT_LOCAL }) {
    const clampedTop = Math.min(top, maxTop);
    const y = Math.max(minBottom, clampedTop - h);
    const height = clampedTop - y;
    if (height < 0.6) return null;
    const cube = {
      x,
      y,
      z,
      w,
      h: height,
      d,
      color,
      top: clampedTop,
    };
    cubes.push(cube);
    return cube;
  };
}

function pickCloudColor(rng, tint, palette) {
  if (rng.chance(0.62)) return palette[tint % palette.length];
  return rng.pick(palette);
}

/**
 * Build one puffy pastel cluster: a wide low pancake of overlapping cubes, a
 * rounded center mound, and 4 stacked billow towers capped <= -32.65 world.
 */
function buildClusterCubes(rng, palette) {
  const cubes = [];
  const addCube = createCubeSink(cubes);
  const s = rng.range(0.88, 1.1);
  const tint = rng.int(0, palette.length - 1);
  const tf = (v) => v * s;
  const color = () => pickCloudColor(rng, tint, palette);

  // Outer skirt: a wide low pancake, some tops just peek above the cloud sea (-36.5).
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + rng.range(-0.3, 0.3);
    const rad = rng.range(5.8, 9.6) * s;
    addCube({
      x: Math.cos(a) * rad,
      z: Math.sin(a) * rad,
      w: tf(rng.range(4.0, 5.7)),
      d: tf(rng.range(4.0, 5.7)),
      h: rng.range(3.9, 5.2),
      top: rng.range(1.7, 3.0),
      color: color(),
    });
  }

  // Mid pancake ring.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8 + 0.5) * TAU + rng.range(-0.32, 0.32);
    const rad = rng.range(2.0, 5.6) * s;
    addCube({
      x: Math.cos(a) * rad,
      z: Math.sin(a) * rad,
      w: tf(rng.range(4.6, 6.2)),
      d: tf(rng.range(4.6, 6.2)),
      h: rng.range(4.3, 5.7),
      top: rng.range(2.9, 4.2),
      color: color(),
    });
  }

  // Center mound cubes.
  for (let i = 0; i < 2; i++) {
    const a = rng.range(0, TAU);
    const rad = rng.range(0, 2.0) * s;
    const c = addCube({
      x: Math.cos(a) * rad,
      z: Math.sin(a) * rad,
      w: tf(rng.range(5.0, 6.4)),
      d: tf(rng.range(5.0, 6.4)),
      h: rng.range(4.5, 5.9),
      top: rng.range(3.2, 4.4),
      color: color(),
    });
  }

  // Billow stacks perched on 4 anchors around the center mound.
  const stackCount = 4;
  for (let i = 0; i < stackCount; i++) {
    const a = (i / stackCount) * TAU + rng.range(-0.42, 0.42);
    const rad = rng.range(1.1, 4.8) * s;
    const ax = Math.cos(a) * rad;
    const az = Math.sin(a) * rad;
    const anchorTop = rng.range(2.8, 3.9);

    const first = addCube({
      x: ax,
      z: az,
      w: tf(rng.range(3.3, 4.6)),
      d: tf(rng.range(3.3, 4.6)),
      h: rng.range(1.9, 2.6),
      top: anchorTop + rng.range(0.6, 1.1),
      color: color(),
    });
    if (!first) continue;

    const firstTop = first.top;
    const second = addCube({
      x: ax + rng.range(-0.85, 0.85) * s,
      z: az + rng.range(-0.85, 0.85) * s,
      w: tf(rng.range(2.4, 3.4)),
      d: tf(rng.range(2.4, 3.4)),
      h: rng.range(1.3, 1.95),
      top: firstTop + rng.range(0.62, 1.08),
      color: color(),
    });

    // Occasional shoulder cube to make each stack read as a rounded puff, not a tower.
    if (rng.chance(0.62)) {
      const side = rng.chance(0.5) ? 1 : -1;
      const off = rng.range(1.6, 2.7) * s;
      addCube({
        x: ax + Math.cos(a + side * 0.9) * off,
        z: az + Math.sin(a + side * 0.9) * off,
        w: tf(rng.range(2.8, 3.8)),
        d: tf(rng.range(2.8, 3.8)),
        h: rng.range(1.3, 1.9),
        top: (second ? second.top : firstTop) - rng.range(0.35, 0.95),
        color: color(),
      });
    }
  }

  return cubes;
}

function buildCluster(seed, x, z, opts = {}) {
  const rng = new RNG(seed);
  const palette = opts.palette ?? CLOUD_PALETTE;
  const cubes = buildClusterCubes(rng, palette);
  return {
    x,
    z,
    baseY: CLOUD_BASE_Y,
    speed: opts.speed ?? rng.range(1.0, 2.2),
    swayAmp: opts.swayAmp ?? rng.range(0.8, 2.0),
    swayFreq: opts.swayFreq ?? rng.range(0.05, 0.1),
    swayPhase: opts.swayPhase ?? rng.range(0, TAU),
    cubes,
  };
}

/** 46 main cloud clusters: 24 dense around the city ring, 22 scattered further out. */
export const CLOUD_CLUSTERS = (() => {
  const layoutRng = new RNG(0x51c0de);
  const clusters = [];

  // Ring clusters alternating near/far sub-bands for depth around the city.
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU + layoutRng.range(-0.07, 0.07);
    const rad = i % 2 === 0 ? layoutRng.range(72, 116) : layoutRng.range(120, 186);
    const x = Math.cos(a) * rad + layoutRng.range(-7, 7);
    const z = Math.sin(a) * rad + layoutRng.range(-7, 7);
    clusters.push(buildCluster(0xc10d + i * 7919, x, z));
  }

  // Broad outer field inside +/-324m.
  for (let i = 0; i < 22; i++) {
    const a = layoutRng.range(0, TAU);
    const rad = layoutRng.range(150, 338);
    let x = clamp(Math.cos(a) * rad, -318, 318);
    let z = clamp(Math.sin(a) * rad, -318, 318);
    if (Math.hypot(x, z) < 138) {
      const k = 138 / Math.max(1, Math.hypot(x, z));
      x *= k;
      z *= k;
    }
    clusters.push(buildCluster(0xf1e1d + i * 7919, x, z));
  }

  return clusters;
})();

/**
 * 4 distant high cloud banks (r >= 240, y <= 20) for horizon depth. They sit at
 * |z| >= 272 and wrap in X, so every cube stays >= 250m from the origin.
 */
export const CLOUD_BANKS = (() => {
  const layoutRng = new RNG(0xba4c5);
  const defs = [
    { x: -92, z: -284 },
    { x: 106, z: -300 },
    { x: 252, z: -272 },
    { x: -148, z: 292 },
  ];
  return defs.map((def, index) => {
    const rng = new RNG(0xba4c5 + (index + 1) * 104729 + layoutRng.int(0, 9999));
    const cubes = [];
    const addCube = createCubeSink(cubes);
    const palette = CLOUD_BANK_PALETTE;
    const tint = rng.int(0, palette.length - 1);
    const color = () => pickCloudColor(rng, tint, palette);

    // Wide base bank.
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + rng.range(-0.3, 0.3);
      const rad = rng.range(2.6, 11.5);
      addCube({
        x: Math.cos(a) * rad,
        z: Math.sin(a) * rad,
        w: rng.range(8.5, 13.5),
        d: rng.range(8.5, 13.5),
        h: rng.range(5.0, 7.2),
        top: rng.range(8.0, 11.6),
        color: color(),
        maxTop: 17.0,
        minBottom: 2.0,
      });
    }
    // Upper billows.
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + rng.range(-0.35, 0.35);
      const rad = rng.range(0, 7.5);
      addCube({
        x: Math.cos(a) * rad,
        z: Math.sin(a) * rad,
        w: rng.range(6.0, 9.6),
        d: rng.range(6.0, 9.6),
        h: rng.range(3.7, 5.6),
        top: rng.range(12.0, 16.2),
        color: color(),
        maxTop: 17.0,
        minBottom: 6.0,
      });
    }
    return {
      x: def.x,
      z: def.z,
      baseY: 0,
      speed: rng.range(0.75, 1.35),
      swayAmp: rng.range(0.5, 1.2),
      swayFreq: rng.range(0.035, 0.075),
      swayPhase: rng.range(0, TAU),
      cubes,
    };
  });
})();

export const CLOUD_LAYOUT = {
  clusters: CLOUD_CLUSTERS,
  banks: CLOUD_BANKS,
};
