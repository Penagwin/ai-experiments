// Voxel ground vehicles and sky taxis built as instanced box parts.
// Ground crafts keep wheel bottoms at local y = 0 (+Z forward). Air taxis are centred
// on their origin (+Z forward) and are positioned by the lane simulation each frame.

import * as THREE from 'three';
import { GROUND_LANES, AIR_LANES } from './fleet.js';

const TYRE = '#15151f';
const GLASS = '#1a2238';
const DARK = '#222639';
const WARM_HEAD = '#fff1cf';
const RED_TAIL = '#ff3b4a';
const ROOF_SIGN = '#ffd27a';

const Y_AXIS = new THREE.Vector3(0, 1, 0);
const Z_AXIS = new THREE.Vector3(0, 0, 1);
const ONE_SCALE = new THREE.Vector3(1, 1, 1);
const _pos = new THREE.Vector3();
const _qa = new THREE.Quaternion();
const _qb = new THREE.Quaternion();

// ---------------------------------------------------------------------------
// Ground vehicles

function addWheels(field, owner, wheels) {
  for (let i = 0; i < wheels.length; i++) {
    const w = wheels[i];
    field.addBox(owner, w[0], 0, w[1], w[2], w[3], w[4], TYRE);
  }
}

function buildTaxi(field, owner, spec) {
  const { body, accent } = spec;
  addWheels(field, owner, [
    [-0.75, 1.35, 0.24, 0.64, 0.72],
    [0.75, 1.35, 0.24, 0.64, 0.72],
    [-0.75, -1.35, 0.24, 0.64, 0.72],
    [0.75, -1.35, 0.24, 0.64, 0.72],
  ]);
  field.addBox(owner, 0, 0.4, 0, 1.86, 0.56, 4.3, body);
  field.addBox(owner, 0, 0.96, 1.45, 1.76, 0.14, 1.2, body);
  field.addBox(owner, 0, 0.96, -1.6, 1.76, 0.12, 1.0, body);
  field.addBox(owner, 0, 0.96, -0.05, 1.64, 0.46, 1.62, GLASS);
  field.addBox(owner, -0.85, 0.96, 0.72, 0.1, 0.48, 0.12, body);
  field.addBox(owner, 0.85, 0.96, 0.72, 0.1, 0.48, 0.12, body);
  field.addBox(owner, -0.85, 0.96, -0.82, 0.1, 0.48, 0.12, body);
  field.addBox(owner, 0.85, 0.96, -0.82, 0.1, 0.48, 0.12, body);
  field.addBox(owner, 0, 1.42, -0.05, 1.72, 0.1, 1.7, body);
  field.addBox(owner, -0.935, 0.74, 0, 0.03, 0.14, 3.5, accent);
  field.addBox(owner, 0.935, 0.74, 0, 0.03, 0.14, 3.5, accent);
  field.addBox(owner, 0, 0.44, 2.17, 1.9, 0.2, 0.14, DARK);
  field.addBox(owner, 0, 0.44, -2.17, 1.9, 0.2, 0.14, DARK);
  field.addBox(owner, 0, 0.62, 2.16, 0.66, 0.16, 0.05, '#12141f');
  field.addGlowBox(owner, -0.62, 0.7, 2.17, 0.34, 0.16, 0.07, WARM_HEAD, 2.8);
  field.addGlowBox(owner, 0.62, 0.7, 2.17, 0.34, 0.16, 0.07, WARM_HEAD, 2.8);
  field.addGlowBox(owner, -0.68, 0.72, -2.17, 0.3, 0.14, 0.07, RED_TAIL, 2.4);
  field.addGlowBox(owner, 0.68, 0.72, -2.17, 0.3, 0.14, 0.07, RED_TAIL, 2.4);
  field.addBox(owner, 0, 1.52, -0.05, 0.7, 0.05, 0.32, accent);
  field.addGlowBox(owner, 0, 1.57, -0.05, 0.62, 0.11, 0.26, ROOF_SIGN, 2.0);
}

function buildCompact(field, owner, spec) {
  const { body, accent } = spec;
  addWheels(field, owner, [
    [-0.7, 1.15, 0.22, 0.56, 0.62],
    [0.7, 1.15, 0.22, 0.56, 0.62],
    [-0.7, -1.15, 0.22, 0.56, 0.62],
    [0.7, -1.15, 0.22, 0.56, 0.62],
  ]);
  field.addBox(owner, 0, 0.36, 0, 1.78, 0.5, 3.7, body);
  field.addBox(owner, 0, 0.86, 1.2, 1.66, 0.12, 0.8, body);
  field.addBox(owner, 0, 0.86, -1.4, 1.66, 0.1, 0.7, body);
  field.addBox(owner, 0, 0.86, -0.1, 1.56, 0.42, 1.6, GLASS);
  field.addBox(owner, -0.79, 0.86, 0.68, 0.09, 0.44, 0.1, body);
  field.addBox(owner, 0.79, 0.86, 0.68, 0.09, 0.44, 0.1, body);
  field.addBox(owner, -0.79, 0.86, -0.82, 0.09, 0.44, 0.1, body);
  field.addBox(owner, 0.79, 0.86, -0.82, 0.09, 0.44, 0.1, body);
  field.addBox(owner, 0, 1.28, -0.1, 1.64, 0.14, 1.5, body);
  field.addBox(owner, 0, 1.42, -0.62, 0.08, 0.08, 0.32, accent);
  field.addBox(owner, -0.895, 0.6, 0, 0.04, 0.1, 3.0, accent);
  field.addBox(owner, 0.895, 0.6, 0, 0.04, 0.1, 3.0, accent);
  field.addBox(owner, 0, 0.42, 1.86, 1.8, 0.18, 0.12, DARK);
  field.addBox(owner, 0, 0.42, -1.86, 1.8, 0.18, 0.12, DARK);
  field.addBox(owner, 0, 0.56, 1.83, 0.5, 0.12, 0.05, '#12141f');
  field.addGlowBox(owner, -0.58, 0.66, 1.89, 0.3, 0.14, 0.06, WARM_HEAD, 2.8);
  field.addGlowBox(owner, 0.58, 0.66, 1.89, 0.3, 0.14, 0.06, WARM_HEAD, 2.8);
  field.addGlowBox(owner, -0.62, 0.68, -1.89, 0.28, 0.14, 0.06, RED_TAIL, 2.4);
  field.addGlowBox(owner, 0.62, 0.68, -1.89, 0.28, 0.14, 0.06, RED_TAIL, 2.4);
}

function buildVan(field, owner, spec) {
  const { body, accent } = spec;
  addWheels(field, owner, [
    [-0.82, 1.65, 0.26, 0.66, 0.78],
    [0.82, 1.65, 0.26, 0.66, 0.78],
    [-0.82, -1.65, 0.26, 0.66, 0.78],
    [0.82, -1.65, 0.26, 0.66, 0.78],
  ]);
  field.addBox(owner, 0, 0.4, -0.1, 1.7, 0.16, 4.7, DARK);
  field.addBox(owner, 0, 0.46, -0.85, 1.96, 1.64, 3.1, body);
  field.addBox(owner, 0, 0.44, 1.45, 1.9, 0.74, 1.5, body);
  field.addBox(owner, 0, 1.18, 1.35, 1.78, 0.58, 1.2, GLASS);
  field.addBox(owner, 0, 1.76, 1.35, 1.86, 0.12, 1.3, body);
  field.addBox(owner, 0, 2.1, -1.0, 0.8, 0.12, 0.7, accent);
  field.addBox(owner, -0.975, 0.92, -0.85, 0.03, 0.3, 2.6, accent);
  field.addBox(owner, 0.975, 0.92, -0.85, 0.03, 0.3, 2.6, accent);
  field.addBox(owner, -0.96, 0.82, 1.45, 0.03, 0.18, 1.2, accent);
  field.addBox(owner, 0.96, 0.82, 1.45, 0.03, 0.18, 1.2, accent);
  field.addBox(owner, 0, 0.7, -2.42, 1.5, 1.15, 0.06, '#1b1e2e');
  field.addBox(owner, 0, 0.42, -2.48, 1.9, 0.18, 0.12, DARK);
  field.addBox(owner, 0, 0.42, 2.27, 1.9, 0.2, 0.14, DARK);
  field.addBox(owner, 0, 0.62, 2.21, 0.9, 0.16, 0.04, '#12141f');
  field.addBox(owner, 0, 1.88, 0.95, 0.22, 0.1, 0.16, '#ffb347');
  field.addGlowBox(owner, -0.62, 0.78, 2.21, 0.32, 0.16, 0.06, WARM_HEAD, 2.8);
  field.addGlowBox(owner, 0.62, 0.78, 2.21, 0.32, 0.16, 0.06, WARM_HEAD, 2.8);
  field.addGlowBox(owner, -0.78, 0.86, -2.42, 0.16, 0.28, 0.07, RED_TAIL, 2.4);
  field.addGlowBox(owner, 0.78, 0.86, -2.42, 0.16, 0.28, 0.07, RED_TAIL, 2.4);
  field.addGlowBox(owner, 0, 1.98, 0.95, 0.18, 0.08, 0.12, '#ffb347', 1.8);
}

function buildBus(field, owner, spec) {
  const { body, accent } = spec;
  addWheels(field, owner, [
    [-0.86, 2.05, 0.28, 0.74, 0.86],
    [0.86, 2.05, 0.28, 0.74, 0.86],
    [-0.86, -2.05, 0.28, 0.74, 0.86],
    [0.86, -2.05, 0.28, 0.74, 0.86],
  ]);
  field.addBox(owner, 0, 0.46, 0, 2.0, 1.74, 6.0, body);
  field.addBox(owner, 0, 0.46, 0, 2.04, 0.34, 6.0, accent);
  field.addBox(owner, 0, 1.86, 0, 2.02, 0.08, 6.0, accent);
  // Five warm passenger window panes down each side.
  const paneZ = [-2.04, -1.02, 0, 1.02, 2.04];
  for (let i = 0; i < paneZ.length; i++) {
    field.addGlowBox(owner, -1.0, 1.3, paneZ[i], 0.05, 0.5, 0.9, '#ffd27a', 1.35);
    field.addGlowBox(owner, 1.0, 1.3, paneZ[i], 0.05, 0.5, 0.9, '#ffd27a', 1.35);
  }
  field.addBox(owner, 0, 1.24, 3.01, 1.7, 0.66, 0.05, GLASS);
  field.addGlowBox(owner, 0, 1.98, 3.01, 1.4, 0.14, 0.05, '#ffb347', 1.5);
  field.addBox(owner, 0, 2.2, 0, 1.94, 0.14, 5.8, body);
  field.addBox(owner, 0, 2.34, 1.35, 0.92, 0.14, 1.15, '#545872');
  field.addBox(owner, 0, 2.34, -1.35, 0.92, 0.14, 1.15, '#545872');
  field.addBox(owner, 0, 0.48, 3.07, 1.98, 0.22, 0.14, DARK);
  field.addBox(owner, 0, 0.48, -3.07, 1.98, 0.22, 0.14, DARK);
  field.addGlowBox(owner, -0.68, 0.86, 3.01, 0.32, 0.16, 0.07, WARM_HEAD, 2.8);
  field.addGlowBox(owner, 0.68, 0.86, 3.01, 0.32, 0.16, 0.07, WARM_HEAD, 2.8);
  field.addGlowBox(owner, -0.82, 0.86, -3.01, 0.18, 0.22, 0.07, RED_TAIL, 2.4);
  field.addGlowBox(owner, 0.82, 0.86, -3.01, 0.18, 0.22, 0.07, RED_TAIL, 2.4);
}

function buildTruck(field, owner, spec) {
  const { body, accent } = spec;
  addWheels(field, owner, [
    [-0.86, 1.72, 0.28, 0.7, 0.82],
    [0.86, 1.72, 0.28, 0.7, 0.82],
    [-0.86, -1.6, 0.28, 0.7, 0.82],
    [0.86, -1.6, 0.28, 0.7, 0.82],
  ]);
  field.addBox(owner, 0, 0.42, 0, 1.6, 0.24, 5.2, DARK);
  field.addBox(owner, 0, 0.56, 1.6, 1.98, 1.34, 1.9, body);
  field.addBox(owner, 0, 1.24, 1.62, 1.84, 0.56, 1.28, GLASS);
  field.addBox(owner, 0, 1.9, 1.55, 1.9, 0.14, 1.5, body);
  field.addBox(owner, 0, 0.75, -1.1, 2.0, 1.6, 3.5, accent);
  field.addBox(owner, -1.015, 1.0, -1.1, 0.03, 0.28, 3.15, body);
  field.addBox(owner, 1.015, 1.0, -1.1, 0.03, 0.28, 3.15, body);
  field.addBox(owner, 0, 2.35, -1.1, 0.85, 0.1, 1.0, '#a3705f');
  field.addBox(owner, 0, 0.9, -2.86, 1.7, 1.25, 0.06, '#1b1e2e');
  field.addBox(owner, 0, 0.44, -2.82, 1.96, 0.16, 0.12, DARK);
  field.addBox(owner, 0, 0.48, 2.68, 2.0, 0.24, 0.16, DARK);
  field.addBox(owner, 0, 0.98, 2.57, 1.1, 0.3, 0.06, '#12141f');
  for (let i = -1; i <= 1; i++) {
    field.addGlowBox(owner, i * 0.5, 2.04, 2.2, 0.14, 0.08, 0.08, '#ffb347', 1.8);
  }
  field.addGlowBox(owner, -0.68, 0.8, 2.58, 0.32, 0.16, 0.07, WARM_HEAD, 2.8);
  field.addGlowBox(owner, 0.68, 0.8, 2.58, 0.32, 0.16, 0.07, WARM_HEAD, 2.8);
  field.addGlowBox(owner, -0.86, 0.78, -2.84, 0.16, 0.22, 0.08, RED_TAIL, 2.4);
  field.addGlowBox(owner, 0.86, 0.78, -2.84, 0.16, 0.22, 0.08, RED_TAIL, 2.4);
}

function buildTuk(field, owner, spec) {
  const { body, accent } = spec;
  addWheels(field, owner, [
    [0, 1.25, 0.2, 0.52, 0.56],
    [-0.68, -1.1, 0.22, 0.56, 0.6],
    [0.68, -1.1, 0.22, 0.56, 0.6],
  ]);
  field.addBox(owner, 0, 0.4, -0.1, 1.5, 0.46, 3.3, body);
  field.addBox(owner, 0, 0.56, 1.5, 1.05, 0.5, 0.55, body);
  field.addBox(owner, 0, 0.52, 1.25, 0.86, 0.16, 0.75, accent);
  field.addBox(owner, 0, 0.86, -0.45, 1.42, 0.5, 1.7, '#1b1e2e');
  field.addBox(owner, 0, 1.06, 0.49, 1.42, 0.34, 0.06, GLASS);
  field.addBox(owner, -0.8, 0.86, 0.5, 0.1, 0.54, 0.1, body);
  field.addBox(owner, 0.8, 0.86, 0.5, 0.1, 0.54, 0.1, body);
  field.addBox(owner, -0.8, 0.86, -1.35, 0.1, 0.54, 0.1, body);
  field.addBox(owner, 0.8, 0.86, -1.35, 0.1, 0.54, 0.1, body);
  field.addBox(owner, 0, 0.86, -1.4, 1.6, 0.54, 0.1, body);
  field.addBox(owner, 0, 1.4, -0.4, 1.78, 0.16, 2.3, accent);
  field.addBox(owner, -0.76, 0.5, -0.2, 0.04, 0.1, 2.6, accent);
  field.addBox(owner, 0.76, 0.5, -0.2, 0.04, 0.1, 2.6, accent);
  field.addBox(owner, 0, 0.46, 1.77, 1.2, 0.12, 0.06, DARK);
  field.addBox(owner, 0, 0.46, -1.76, 1.4, 0.14, 0.07, DARK);
  field.addGlowBox(owner, -0.3, 0.78, 1.76, 0.24, 0.14, 0.06, WARM_HEAD, 2.6);
  field.addGlowBox(owner, 0.3, 0.78, 1.76, 0.24, 0.14, 0.06, WARM_HEAD, 2.6);
  field.addGlowBox(owner, -0.62, 0.62, -1.76, 0.16, 0.14, 0.06, RED_TAIL, 2.2);
  field.addGlowBox(owner, 0.62, 0.62, -1.76, 0.16, 0.14, 0.06, RED_TAIL, 2.2);
  field.addGlowBox(owner, 0, 1.56, 0.55, 0.42, 0.12, 0.26, ROOF_SIGN, 2.0);
}

const GROUND_BUILDERS = {
  taxi: buildTaxi,
  compact: buildCompact,
  van: buildVan,
  bus: buildBus,
  truck: buildTruck,
  tuk: buildTuk,
};

/** Add every ground vehicle in fleet order. Owner index = running vehicle index. */
export function buildGroundFleet(field) {
  for (let li = 0; li < GROUND_LANES.length; li++) {
    const vehicles = GROUND_LANES[li].vehicles;
    for (let i = 0; i < vehicles.length; i++) {
      const spec = vehicles[i];
      const owner = field.addOwner();
      const builder = GROUND_BUILDERS[spec.type];
      if (!builder) throw new Error(`Unknown ground vehicle type: ${spec.type}`);
      builder(field, owner, spec);
    }
  }
  return field;
}

function updateGroundFleet(field, traffic, time) {
  const lanes = traffic.lanes;
  for (let li = 0; li < lanes.length; li++) {
    const lane = lanes[li];
    const cfg = GROUND_LANES[li];
    const vs = lane.vehicles;
    for (let i = 0; i < vs.length; i++) {
      const vehicle = vs[i];
      const theta = cfg.phase + cfg.dir * (vehicle.s / cfg.radius);
      const cs = Math.cos(theta);
      const sn = Math.sin(theta);
      const fx = cfg.dir * -sn;
      const fz = cfg.dir * cs;
      const yaw = Math.atan2(fx, fz);
      const m = field.owner(vehicle.owner);
      m.makeRotationY(yaw);
      m.setPosition(cfg.radius * cs, cfg.y, cfg.radius * sn);
    }
  }
  field.update();
}

// ---------------------------------------------------------------------------
// Sky taxis

function buildAirTaxi(field, owner, spec) {
  const { body, deck, accent, canopy, strip } = spec;
  const hullDark = '#1b1e2e';
  // Hull and stepped nose/tail (length 6.2, width <= 2.4, centred on the origin).
  field.addCenterBox(owner, 0, -0.38, 0.05, 1.45, 0.26, 4.4, hullDark);
  field.addCenterBox(owner, 0, -0.06, -0.05, 1.7, 0.5, 4.6, body);
  field.addCenterBox(owner, 0, 0.24, -0.25, 1.36, 0.3, 2.7, deck);
  field.addCenterBox(owner, 0, -0.02, 2.45, 1.32, 0.38, 0.75, body);
  field.addCenterBox(owner, 0, -0.06, 2.9, 0.95, 0.26, 0.36, deck);
  field.addCenterBox(owner, 0, -0.24, 2.75, 1.1, 0.2, 0.6, hullDark);
  field.addCenterBox(owner, 0, -0.02, -2.55, 1.3, 0.34, 0.8, body);
  // Twin tail fins with accent tips.
  field.addCenterBox(owner, -0.7, 0.36, -2.55, 0.16, 0.72, 0.8, accent);
  field.addCenterBox(owner, 0.7, 0.36, -2.55, 0.16, 0.72, 0.8, accent);
  // Belly rails and hover strips.
  field.addCenterBox(owner, -0.66, -0.6, 0.05, 0.16, 0.16, 3.6, hullDark);
  field.addCenterBox(owner, 0.66, -0.6, 0.05, 0.16, 0.16, 3.6, hullDark);
  field.addCenterGlowBox(owner, 0, -0.56, 0.05, 1.15, 0.06, 4.0, strip, 2.1);
  // Side lift pods.
  field.addCenterBox(owner, -1.02, -0.12, -0.1, 0.3, 0.28, 2.6, deck);
  field.addCenterBox(owner, 1.02, -0.12, -0.1, 0.3, 0.28, 2.6, deck);
  field.addCenterBox(owner, -1.02, 0.06, 0.95, 0.34, 0.2, 0.5, accent);
  field.addCenterBox(owner, 1.02, 0.06, 0.95, 0.34, 0.2, 0.5, accent);
  field.addCenterBox(owner, -1.02, 0.06, -1.3, 0.34, 0.2, 0.4, accent);
  field.addCenterBox(owner, 1.02, 0.06, -1.3, 0.34, 0.2, 0.4, accent);
  field.addCenterGlowBox(owner, -1.02, -0.31, -0.1, 0.2, 0.07, 2.3, strip, 1.9);
  field.addCenterGlowBox(owner, 1.02, -0.31, -0.1, 0.2, 0.07, 2.3, strip, 1.9);
  // Side skirts and canard winglets.
  field.addCenterBox(owner, -0.87, -0.05, -0.1, 0.08, 0.22, 3.2, accent);
  field.addCenterBox(owner, 0.87, -0.05, -0.1, 0.08, 0.22, 3.2, accent);
  field.addCenterBox(owner, -0.9, -0.02, 1.75, 0.28, 0.08, 0.6, deck);
  field.addCenterBox(owner, 0.9, -0.02, 1.75, 0.28, 0.08, 0.6, deck);
  // Canopy and cabin glass.
  field.addCenterGlowBox(owner, 0, 0.38, 0.85, 1.05, 0.26, 0.95, canopy, 1.5);
  field.addCenterBox(owner, -0.69, 0.2, -0.3, 0.05, 0.22, 2.0, '#141a2c');
  field.addCenterBox(owner, 0.69, 0.2, -0.3, 0.05, 0.22, 2.0, '#141a2c');
  field.addCenterGlowBox(owner, 0, 0.54, -0.55, 0.24, 0.14, 0.55, canopy, 1.8);
  // Lights.
  field.addCenterGlowBox(owner, -0.5, 0.0, 3.06, 0.28, 0.14, 0.07, WARM_HEAD, 2.9);
  field.addCenterGlowBox(owner, 0.5, 0.0, 3.06, 0.28, 0.14, 0.07, WARM_HEAD, 2.9);
  field.addCenterGlowBox(owner, -0.56, 0.02, -2.96, 0.26, 0.12, 0.06, RED_TAIL, 2.5);
  field.addCenterGlowBox(owner, 0.56, 0.02, -2.96, 0.26, 0.12, 0.06, RED_TAIL, 2.5);
}

/** Add every sky taxi in fleet order. */
export function buildAirFleet(field) {
  for (let li = 0; li < AIR_LANES.length; li++) {
    const vehicles = AIR_LANES[li].vehicles;
    for (let i = 0; i < vehicles.length; i++) {
      const spec = vehicles[i];
      const owner = field.addOwner();
      buildAirTaxi(field, owner, spec);
    }
  }
  return field;
}

function updateAirFleet(field, traffic, time) {
  const lanes = traffic.lanes;
  for (let li = 0; li < lanes.length; li++) {
    const lane = lanes[li];
    const cfg = AIR_LANES[li];
    const vs = lane.vehicles;
    for (let i = 0; i < vs.length; i++) {
      const vehicle = vs[i];
      const theta = cfg.phase + cfg.dir * (vehicle.s / cfg.radius);
      const cs = Math.cos(theta);
      const sn = Math.sin(theta);
      const fx = cfg.dir * -sn;
      const fz = cfg.dir * cs;
      const yaw = Math.atan2(fx, fz);
      const bob = Math.sin(time * 1.15 + vehicle.index * 1.7 + li * 2.1) * 0.25;
      const bank = Math.min(0.19, 0.075 + vehicle.v * 0.0075) * cfg.dir;
      _qa.setFromAxisAngle(Y_AXIS, yaw);
      _qb.setFromAxisAngle(Z_AXIS, bank);
      _qa.multiply(_qb);
      _pos.set(cfg.radius * cs, cfg.y + bob, cfg.radius * sn);
      field.owner(vehicle.owner).compose(_pos, _qa, ONE_SCALE);
    }
  }
  field.update();
}

export { updateGroundFleet, updateAirFleet };
