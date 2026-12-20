// Pure fleet specification for Life-owned traffic. No THREE imports so the same data
// drives both the simulation tests and the instanced voxel builders.
//
// Ground vehicle coordinates are local to the road surface: +Z forward, +Y up, wheel
// bottoms at y = 0. Air taxis are centered on their craft origin with +Z forward.

import { ATTRACTIONS } from '../core/layout.js';

export const GROUND_TRAFFIC_SEED = 0x4c1f;
export const AIR_TRAFFIC_SEED = 0xa17e;
export const DRONE_SEED = 0xd20e;

const TAXI_AMBER = '#ffb347';
const INK = '#2a2d44';
const CREAM = '#f2d8b8';
const CORAL = '#ff7559';
const TEAL = '#3fc7c2';
const VIOLET = '#8d6fd1';
const CRIMSON = '#d94f5c';
const MINT = '#9fe0b8';

export const GROUND_FLEET = {
  inner: [
    { type: 'taxi', length: 4.5, width: 1.95, height: 1.68, body: TAXI_AMBER, accent: INK },
    { type: 'compact', length: 3.9, width: 1.85, height: 1.5, body: CORAL, accent: CREAM },
    { type: 'van', length: 5.2, width: 2.0, height: 2.22, body: CREAM, accent: TEAL },
    { type: 'compact', length: 3.9, width: 1.86, height: 1.5, body: VIOLET, accent: CREAM },
    { type: 'tuk', length: 3.6, width: 1.8, height: 1.68, body: MINT, accent: CORAL },
    { type: 'compact', length: 3.9, width: 1.84, height: 1.5, body: TEAL, accent: CREAM },
    { type: 'taxi', length: 4.5, width: 1.95, height: 1.68, body: '#ffc35c', accent: INK },
  ],
  outer: [
    { type: 'bus', length: 6.3, width: 2.06, height: 2.48, body: CREAM, accent: CORAL },
    { type: 'truck', length: 5.8, width: 2.08, height: 2.45, body: CORAL, accent: CREAM },
    { type: 'compact', length: 3.9, width: 1.85, height: 1.5, body: CRIMSON, accent: CREAM },
    { type: 'taxi', length: 4.5, width: 1.92, height: 1.68, body: TAXI_AMBER, accent: INK },
    { type: 'compact', length: 3.9, width: 1.86, height: 1.5, body: CREAM, accent: VIOLET },
    { type: 'van', length: 5.2, width: 2.0, height: 2.22, body: TEAL, accent: CREAM },
  ],
};

export const AIR_FLEET = {
  'sky-taxi-lower': [
    { length: 6.2, body: '#262a3d', deck: '#efe4d0', accent: CORAL, canopy: '#5fe6ff', strip: '#5fe6ff' },
    { length: 6.2, body: '#efe4d0', deck: '#2c3046', accent: TEAL, canopy: '#ffb347', strip: '#ff5fa2' },
    { length: 6.2, body: '#262a3d', deck: '#efe4d0', accent: TAXI_AMBER, canopy: '#5fe6ff', strip: '#ff5fa2' },
    { length: 6.2, body: '#efe4d0', deck: '#2c3046', accent: VIOLET, canopy: '#ffb347', strip: '#5fe6ff' },
    { length: 6.2, body: '#262a3d', deck: '#efe4d0', accent: TEAL, canopy: '#5fe6ff', strip: '#5fe6ff' },
  ],
  'sky-taxi-upper': [
    { length: 6.2, body: '#efe4d0', deck: '#2c3046', accent: CORAL, canopy: '#5fe6ff', strip: '#5fe6ff' },
    { length: 6.2, body: '#262a3d', deck: '#efe4d0', accent: TAXI_AMBER, canopy: '#ffb347', strip: '#ff5fa2' },
    { length: 6.2, body: '#efe4d0', deck: '#2c3046', accent: VIOLET, canopy: '#ffb347', strip: '#ff5fa2' },
    { length: 6.2, body: '#262a3d', deck: '#efe4d0', accent: TEAL, canopy: '#5fe6ff', strip: '#5fe6ff' },
    { length: 6.2, body: '#efe4d0', deck: '#2c3046', accent: CRIMSON, canopy: '#ffb347', strip: '#5fe6ff' },
  ],
};

/** Simulation lane descriptors, keyed by the layout lanes so coordinates stay canonical. */
export const GROUND_LANES = ATTRACTIONS.groundTraffic.lanes.map((lane) => ({
  id: lane.id,
  radius: lane.radius,
  dir: lane.dir,
  phase: lane.phase,
  speedMin: lane.speedMin,
  speedMax: lane.speedMax,
  y: ATTRACTIONS.groundTraffic.y,
  minGap: 2.0,
  accel: 2.6,
  brake: 3.8,
  tau: 0.55,
  vehicles: GROUND_FLEET[lane.id],
}));

export const AIR_LANES = ATTRACTIONS.airTraffic.map((lane) => ({
  id: lane.id,
  radius: lane.radius,
  dir: lane.dir,
  phase: lane.phase,
  y: lane.y,
  speedMin: lane.speedMin,
  speedMax: lane.speedMax,
  minGap: 4.0,
  accel: 3.2,
  brake: 5.0,
  tau: 0.6,
  vehicles: AIR_FLEET[lane.id],
}));
