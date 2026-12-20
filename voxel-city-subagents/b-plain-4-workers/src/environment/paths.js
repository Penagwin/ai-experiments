// Deterministic motion paths and particle descriptors for the atmosphere.
// Pure math (no THREE import) so Node simulations can validate every safety bound
// over long runs. All samplers write into a caller-provided object: zero allocation.

import { TAU, RNG, clamp, mod } from '../core/utils.js';
import { WATERFALLS, CLOUD_SEA_Y, CAMERA } from '../core/layout.js';

const smooth01 = (t) => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};

// ---------------------------------------------------------------------------
// Airships — three large closed loops around the city, outside r >= 210.
// Centers stay within ~[222, 292] and y in [59, 84] including hull extents.
// ---------------------------------------------------------------------------

export const HULL_HALF_EXTENTS = {
  halfLength: 12.45,
  halfWidth: 6.0,
  top: 3.95,
  bottom: -5.1,
};

export const AIRSHIP_PATHS = [
  {
    id: 'aurelia',
    name: 'AURELIA',
    radius: 233,
    radiusWobble: 1.6,
    radiusWave: 2,
    radiusPhase: 1.3,
    period: 92,
    direction: 1,
    phase: 4.22,
    baseY: 65.4,
    yWobble: 1.0,
    yWave: 2,
    yPhase: 0.4,
    bank: 0.05,
    bankWobble: 0.012,
    propSpeed: 10.5,
    propPhase: 0.2,
    scale: 1.0,
    phaseOffset: 0.0,
  },
  {
    id: 'cloudline',
    name: 'CLOUDLINE',
    radius: 257,
    radiusWobble: 1.6,
    radiusWave: 2,
    radiusPhase: 4.0,
    period: 106,
    direction: -1,
    phase: 3.4,
    baseY: 77.8,
    yWobble: 1.0,
    yWave: 2,
    yPhase: 1.5,
    bank: 0.048,
    bankWobble: 0.01,
    propSpeed: 11.4,
    propPhase: 1.1,
    scale: 1.04,
    phaseOffset: 1.3,
  },
  {
    id: 'solstice',
    name: 'SOLSTICE',
    radius: 278.4,
    radiusWobble: 1.6,
    radiusWave: 2,
    radiusPhase: 2.2,
    period: 120,
    direction: 1,
    phase: 5.0,
    baseY: 72.0,
    yWobble: 1.2,
    yWave: 2,
    yPhase: 3.1,
    bank: 0.046,
    bankWobble: 0.011,
    propSpeed: 9.8,
    propPhase: 2.4,
    scale: 0.96,
    phaseOffset: 2.1,
  },
];

/** Fill `out` with an airship's centre, heading and curvature info at time t. */
export function sampleAirship(path, t, out) {
  const omega = TAU / path.period;
  const theta = path.phase + path.direction * omega * t;
  const thetaDot = path.direction * omega;

  const rArg = path.radiusWave * theta + path.radiusPhase;
  const radius = path.radius + path.radiusWobble * Math.sin(rArg);
  const drdTheta = path.radiusWobble * path.radiusWave * Math.cos(rArg);

  const yArg = path.yWave * theta + path.yPhase;
  const y = path.baseY + path.yWobble * Math.sin(yArg);
  const dydTheta = path.yWobble * path.yWave * Math.cos(yArg);

  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);
  const vx = (drdTheta * cosT - radius * sinT) * thetaDot;
  const vz = (drdTheta * sinT + radius * cosT) * thetaDot;
  const vy = dydTheta * thetaDot;
  const hSpeed = Math.sqrt(vx * vx + vz * vz);

  out.x = radius * cosT;
  out.y = y;
  out.z = radius * sinT;
  out.radius = radius;
  out.theta = theta;
  out.yaw = Math.atan2(vx, vz);
  out.pitch = -Math.atan2(vy, hSpeed);
  out.roll =
    path.direction * path.bank + path.bankWobble * Math.sin(theta * 2 + path.radiusPhase + 0.7);
  out.vx = vx;
  out.vy = vy;
  out.vz = vz;
  return out;
}

// ---------------------------------------------------------------------------
// Hot-air balloons — six slow harmonic drifters in the r 130..150 band, y <= 52,
// all placed away from the sky-turbine azimuth at [138, 56].
// ---------------------------------------------------------------------------

export const BALLOON_PATHS = [
  {
    id: 'balloon-coral',
    radius: 139.0, radiusAmp: 2.2, radiusPeriod: 44, radiusPhase: 0.2,
    azimuth: 0.98, azAmp: 0.045, azPeriod: 52, azPhase: 1.1,
    baseY: 45.8, yAmp: 0.45, yPeriod: 27, yPhase: 0.4, yawBase: 0.3,
  },
  {
    id: 'balloon-cyan',
    radius: 141.8, radiusAmp: 2.4, radiusPeriod: 51, radiusPhase: 2.0,
    azimuth: 1.80, azAmp: 0.042, azPeriod: 47, azPhase: 2.7,
    baseY: 46.4, yAmp: 0.42, yPeriod: 31, yPhase: 1.7, yawBase: 1.1,
  },
  {
    id: 'balloon-violet',
    radius: 137.8, radiusAmp: 2.0, radiusPeriod: 39, radiusPhase: 4.1,
    azimuth: 2.62, azAmp: 0.043, azPeriod: 56, azPhase: 0.3,
    baseY: 45.9, yAmp: 0.48, yPeriod: 25, yPhase: 3.0, yawBase: 2.0,
  },
  {
    id: 'balloon-mint',
    radius: 142.6, radiusAmp: 2.1, radiusPeriod: 47, radiusPhase: 1.3,
    azimuth: 3.45, azAmp: 0.04, azPeriod: 41, azPhase: 4.4,
    baseY: 46.6, yAmp: 0.4, yPeriod: 29, yPhase: 0.9, yawBase: 2.7,
  },
  {
    id: 'balloon-saffron',
    radius: 138.4, radiusAmp: 2.3, radiusPeriod: 58, radiusPhase: 3.3,
    azimuth: 4.28, azAmp: 0.044, azPeriod: 59, azPhase: 5.2,
    baseY: 45.7, yAmp: 0.47, yPeriod: 33, yPhase: 2.2, yawBase: 3.5,
  },
  {
    id: 'balloon-rose',
    radius: 141.2, radiusAmp: 2.2, radiusPeriod: 43, radiusPhase: 5.0,
    azimuth: 5.12, azAmp: 0.041, azPeriod: 49, azPhase: 1.9,
    baseY: 46.2, yAmp: 0.44, yPeriod: 28, yPhase: 4.1, yawBase: 4.2,
  },
];

export const BALLOON_HALF_EXTENT = 3.55;
export const BALLOON_TOP_LOCAL = 3.64;
export const BALLOON_BOTTOM_LOCAL = -5.96;

export function sampleBalloon(path, t, out) {
  const theta =
    path.azimuth + path.azAmp * Math.sin((TAU * t) / path.azPeriod + path.azPhase);
  const radius =
    path.radius + path.radiusAmp * Math.sin((TAU * t) / path.radiusPeriod + path.radiusPhase);
  const y = path.baseY + path.yAmp * Math.sin((TAU * t) / path.yPeriod + path.yPhase);
  out.x = Math.cos(theta) * radius;
  out.y = y;
  out.z = Math.sin(theta) * radius;
  out.radius = radius;
  out.theta = theta;
  out.yaw =
    path.yawBase + 0.3 * Math.sin((TAU * t) / path.azPeriod + path.azPhase * 0.5);
  return out;
}

// ---------------------------------------------------------------------------
// Bird flocks — two rings in r 38..49 / y 25..29.4. Geometry + wing spans stay
// inside those bounds (validated over time in the test harness).
// ---------------------------------------------------------------------------

function buildFlock({ id, count, seed, direction, omega, baseRadius, radiusWobble, baseY, yWobble, bank, bankWobble, phase }) {
  const rng = new RNG(seed);
  const birds = [];
  for (let i = 0; i < count; i++) {
    birds.push({
      index: i,
      angleOffset: (i / count) * TAU + rng.range(-0.05, 0.05),
      radialOffset: rng.range(-0.62, 0.62),
      yOffset: rng.range(-0.2, 0.2),
      angleWobble: rng.range(0.018, 0.03),
      angleWobbleFreq: rng.range(0.22, 0.34),
      angleWobblePhase: rng.range(0, TAU),
      radiusWobbleFreq: rng.range(0.25, 0.4),
      radiusWobblePhase: rng.range(0, TAU),
      yWobbleFreq: rng.range(0.3, 0.5),
      yWobblePhase: rng.range(0, TAU),
      flapSpeed: rng.range(7.2, 8.8),
      flapPhase: rng.range(0, TAU),
      rollPhase: rng.range(0, TAU),
      size: rng.range(0.95, 1.05),
    });
  }
  return {
    id,
    count,
    direction,
    omega,
    baseRadius,
    radiusWobble,
    baseY,
    yWobble,
    bank,
    bankWobble,
    phase,
    birds,
  };
}

export const BIRD_FLOCKS = [
  buildFlock({
    id: 'herons',
    count: 8,
    seed: 0xb12d01,
    direction: 1,
    omega: 0.135,
    baseRadius: 40.8,
    radiusWobble: 0.28,
    baseY: 26.75,
    yWobble: 0.2,
    bank: 0.15,
    bankWobble: 0.035,
    phase: 0.6,
  }),
  buildFlock({
    id: 'swifts',
    count: 8,
    seed: 0xb12d02,
    direction: -1,
    omega: 0.112,
    baseRadius: 45.9,
    radiusWobble: 0.26,
    baseY: 27.72,
    yWobble: 0.16,
    bank: 0.16,
    bankWobble: 0.03,
    phase: 3.4,
  }),
];

export const BIRD_COUNT = BIRD_FLOCKS.reduce((sum, flock) => sum + flock.count, 0);

/** Fill `out` with a bird's body transform and wing flap angle at time t. */
export function sampleBird(flock, bird, t, out) {
  const wobArg = bird.angleWobbleFreq * t + bird.angleWobblePhase;
  const theta =
    flock.phase +
    flock.direction * flock.omega * t +
    bird.angleOffset +
    bird.angleWobble * Math.sin(wobArg);
  const dTheta =
    flock.direction * flock.omega +
    bird.angleWobble * bird.angleWobbleFreq * Math.cos(wobArg);

  const rArg = bird.radiusWobbleFreq * t + bird.radiusWobblePhase;
  const radius = flock.baseRadius + bird.radialOffset + flock.radiusWobble * Math.sin(rArg);
  const dRadius = flock.radiusWobble * bird.radiusWobbleFreq * Math.cos(rArg);

  const yArg = bird.yWobbleFreq * t + bird.yWobblePhase;
  const y = flock.baseY + bird.yOffset + flock.yWobble * Math.sin(yArg);
  const dY = flock.yWobble * bird.yWobbleFreq * Math.cos(yArg);

  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);
  const vx = (dRadius * cosT - radius * sinT) * dTheta;
  const vz = (dRadius * sinT + radius * cosT) * dTheta;
  const hSpeed = Math.sqrt(vx * vx + vz * vz);

  out.x = radius * cosT;
  out.y = y;
  out.z = radius * sinT;
  out.radius = radius;
  out.theta = theta;
  out.yaw = Math.atan2(vx, vz) + 0.1 * Math.sin(0.55 * t + bird.flapPhase);
  out.pitch = -Math.atan2(dY, hSpeed) + 0.04 * Math.sin(0.7 * t + bird.rollPhase);
  out.roll =
    flock.direction * flock.bank + flock.bankWobble * Math.sin(0.45 * t + bird.rollPhase);
  out.flap = 0.1 + 0.58 * Math.sin(bird.flapSpeed * t + bird.flapPhase);
  out.size = bird.size;
  return out;
}

// ---------------------------------------------------------------------------
// Waterfall particles — drops, mist puffs and cloud-sea foam per rim fall.
// ---------------------------------------------------------------------------

const EDGE_VECTORS = {
  west: [-1, 0],
  east: [1, 0],
  south: [0, 1],
  north: [0, -1],
};

export const DROPS_PER_FALL = 84;
export const MIST_PER_FALL = 16;
export const FOAM_PER_FALL = 10;

export const WATERFALL_DATA = WATERFALLS.map((fall, fallIndex) => {
  const rng = new RNG(0xfa11 + fallIndex * 7919);
  const outDir = EDGE_VECTORS[fall.edge] ?? [0, 1];
  const latDir = [-outDir[1], outDir[0]];
  const topStartY = fall.topY - 0.1;
  const endY = fall.splashY + 0.15;

  const drops = [];
  for (let i = 0; i < DROPS_PER_FALL; i++) {
    const o0 = rng.range(0.44, 1.25);
    const o1 = Math.max(o0 + 0.45, rng.range(1.35, 3.3));
    const lat0 = (rng.next() * 2 - 1) * (fall.width * 0.5 + 0.12);
    const lat1 = lat0 + (rng.next() * 2 - 1) * 0.5;
    const sizeY0 = rng.range(0.55, 0.85);
    drops.push({
      phase: (i + rng.range(0, 0.85)) / DROPS_PER_FALL,
      cycle: rng.range(2.05, 2.75),
      o0,
      o1: Math.min(o1, 3.3),
      lat0,
      lat1,
      sizeX: rng.range(0.36, 0.7),
      sizeY0,
      sizeY1: sizeY0 + rng.range(0.75, 1.25),
      sizeZ: rng.range(0.36, 0.7),
      colorIndex: rng.int(0, 3),
    });
  }

  const mists = [];
  for (let i = 0; i < MIST_PER_FALL; i++) {
    const o0 = rng.range(0.7, 1.75);
    const o1 = Math.min(2.75, o0 + rng.range(0.55, 1.0));
    mists.push({
      phase: (i + rng.range(0, 0.85)) / MIST_PER_FALL,
      cycle: rng.range(2.8, 4.2),
      o0,
      o1,
      lat0: (rng.next() * 2 - 1) * (fall.width * 0.5 + 0.35),
      latSpread: (rng.next() * 2 - 1) * 0.75,
      baseY: fall.splashY + rng.range(-0.25, 0.3),
      rise: rng.range(0.6, 1.5),
      size0: rng.range(0.5, 0.72),
      size1Add: rng.range(0.85, 1.35),
      colorIndex: rng.int(0, 2),
    });
  }

  const foams = [];
  for (let i = 0; i < FOAM_PER_FALL; i++) {
    foams.push({
      out: rng.range(0.95, 3.0),
      lat: (rng.next() * 2 - 1) * (fall.width * 0.5 + 0.85),
      y: CLOUD_SEA_Y + rng.range(0.32, 0.82),
      size: rng.range(0.5, 1.0),
      bobAmp: rng.range(0.07, 0.16),
      bobFreq: rng.range(0.7, 1.5),
      bobPhase: rng.range(0, TAU),
      colorIndex: rng.int(0, 2),
    });
  }

  return {
    id: fall.id,
    fall,
    outDir,
    latDir,
    topStartY,
    endY,
    drops,
    mists,
    foams,
  };
});

export function sampleWaterfallDrop(data, drop, t, out) {
  const u = mod(t / drop.cycle + drop.phase, 1);
  const fallU = Math.pow(u, 1.55);
  const outU = Math.pow(u, 0.55);
  const fade = smooth01(u / 0.09) * (1 - smooth01((u - 0.9) / 0.1));
  const outward = drop.o0 + (drop.o1 - drop.o0) * outU;
  const lateral = drop.lat0 + (drop.lat1 - drop.lat0) * u;
  out.x = data.fall.x + data.outDir[0] * outward + data.latDir[0] * lateral;
  out.y = data.topStartY - (data.topStartY - data.endY) * fallU;
  out.z = data.fall.z + data.outDir[1] * outward + data.latDir[1] * lateral;
  out.sx = drop.sizeX * fade;
  out.sy = (drop.sizeY0 + (drop.sizeY1 - drop.sizeY0) * u) * fade;
  out.sz = drop.sizeZ * fade;
  out.u = u;
  return out;
}

export function sampleWaterfallMist(data, mist, t, out) {
  const u = mod(t / mist.cycle + mist.phase, 1);
  const grow = Math.pow(u, 0.8);
  const outward = mist.o0 + (mist.o1 - mist.o0) * grow;
  const lateral = mist.lat0 + mist.latSpread * grow;
  const size = mist.size0 + mist.size1Add * grow;
  const alpha = Math.sin(Math.PI * clamp(u, 0, 1));
  out.x = data.fall.x + data.outDir[0] * outward + data.latDir[0] * lateral;
  out.y = mist.baseY + mist.rise * grow;
  out.z = data.fall.z + data.outDir[1] * outward + data.latDir[1] * lateral;
  out.scale = size;
  out.alpha = alpha * alpha;
  out.u = u;
  return out;
}

export function sampleWaterfallFoam(data, foam, t, out) {
  out.x = data.fall.x + data.outDir[0] * foam.out + data.latDir[0] * foam.lat;
  out.y = foam.y + foam.bobAmp * Math.sin(foam.bobFreq * t + foam.bobPhase);
  out.z = data.fall.z + data.outDir[1] * foam.out + data.latDir[1] * foam.lat;
  out.scale = foam.size;
  out.u = 0;
  return out;
}

// ---------------------------------------------------------------------------
// Ambient motes — subtle additive warm specks drifting in r 12..110, y 4..48.
// ---------------------------------------------------------------------------

export const MOTE_COUNT = 150;

export const MOTE_DATA = (() => {
  const rng = new RNG(0x307e5);
  const colors = ['#ffd27a', '#ffd2a1', '#f09ab0', '#fff1e4', '#9fe8ff', '#ffb347'];
  const motes = [];
  for (let i = 0; i < MOTE_COUNT; i++) {
    motes.push({
      baseAngle: rng.range(0, TAU),
      angleDrift: rng.range(-0.006, 0.006),
      angleAmp: rng.range(0.04, 0.16),
      angleFreq: rng.range(0.07, 0.2),
      anglePhase: rng.range(0, TAU),
      baseRadius: rng.range(20, 100),
      radiusAmp: rng.range(1.0, 3.5),
      radiusFreq: rng.range(0.09, 0.24),
      radiusPhase: rng.range(0, TAU),
      baseY: rng.range(8.5, 43.5),
      yAmp: rng.range(0.8, 2.4),
      yFreq: rng.range(0.12, 0.3),
      yPhase: rng.range(0, TAU),
      fadeFreq: rng.range(0.15, 0.42),
      fadePhase: rng.range(0, TAU),
      color: colors[rng.int(0, colors.length - 1)],
      intensity: rng.range(0.34, 0.82),
      size: rng.range(0.75, 1.25),
    });
  }
  return motes;
})();

export function sampleMote(mote, t, out) {
  const angle =
    mote.baseAngle +
    mote.angleDrift * t +
    mote.angleAmp * Math.sin(mote.angleFreq * t + mote.anglePhase);
  const radius =
    mote.baseRadius + mote.radiusAmp * Math.sin(mote.radiusFreq * t + mote.radiusPhase);
  const y = mote.baseY + mote.yAmp * Math.sin(mote.yFreq * t + mote.yPhase);
  const fade = 0.5 + 0.5 * Math.sin(mote.fadeFreq * t + mote.fadePhase);
  out.x = Math.cos(angle) * radius;
  out.y = y;
  out.z = Math.sin(angle) * radius;
  out.radius = radius;
  out.alpha = 0.12 + 0.88 * smooth01(fade);
  return out;
}

/** Fixed constants used by both the module and validation scripts. */
export const ATMOSPHERE_LIMITS = {
  airshipMinRadius: CAMERA.airshipMinRadius,
  balloonRadiusBand: CAMERA.balloonRadiusBand,
  cloudSeaY: CLOUD_SEA_Y,
};
