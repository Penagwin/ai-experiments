// Aurelia rail — voxel rolling stock: six detailed 4-car trains (3 Orbital,
// 3 Meridian), each car pivot-following the route via front/rear bogie
// sampling. Per car: one merged solid mesh + one merged glow mesh; per train:
// one constant-red tail-light mesh + one additive headlight beam.

import * as THREE from 'three';
import {
  TRACK, TRAIN_SPEC, TRAIN_DEFS, LIVERIES, TRAFFIC,
} from './config.js';
import { routeFrame, routeLength } from './routeMath.js';
import { MeshBuilder } from './voxelBuilder.js';

const COLS = 0x2a303c;
const STEEL = 0x9aa6b8;
const DARK = 0x262c38;

// ------------------------------------------------------------- car placement
function carPose(routeId, sCenter) {
  const b = TRAIN_SPEC.bogieHalfSpacing;
  const f1 = routeFrame(routeId, sCenter - b);
  const f2 = routeFrame(routeId, sCenter + b);
  const x = (f1.x + f2.x) / 2;
  const z = (f1.z + f2.z) / 2;
  const heading = Math.atan2(f2.x - f1.x, f2.z - f1.z);
  return { x, z, heading };
}

function cornersOf(pose, hl, hw) {
  const fx = Math.sin(pose.heading);
  const fz = Math.cos(pose.heading);
  const rx = Math.cos(pose.heading);
  const rz = -Math.sin(pose.heading);
  const out = [];
  for (const [lx, lz] of [[hw, hl], [-hw, hl], [-hw, -hl], [hw, -hl]]) {
    out.push({ x: pose.x + rx * lx + fx * lz, z: pose.z + rz * lx + fz * lz });
  }
  return out;
}

function pointInRect(p, pose, hl, hw, eps = 0.005) {
  const fx = Math.sin(pose.heading);
  const fz = Math.cos(pose.heading);
  const rx = Math.cos(pose.heading);
  const rz = -Math.sin(pose.heading);
  const dx = p.x - pose.x;
  const dz = p.z - pose.z;
  const lx = dx * rx + dz * rz;
  const lz = dx * fx + dz * fz;
  return Math.abs(lx) < hw - eps && Math.abs(lz) < hl - eps;
}

function rectsOverlap(a, b, hl, hw) {
  for (const p of cornersOf(a, hl, hw)) if (pointInRect(p, b, hl, hw)) return true;
  for (const p of cornersOf(b, hl, hw)) if (pointInRect(p, a, hl, hw)) return true;
  return false;
}

function baseOffsets() {
  const CL = TRAIN_SPEC.carLength;
  const GAP = TRAIN_SPEC.carGap;
  const total = TRAIN_SPEC.carCount * CL + (TRAIN_SPEC.carCount - 1) * GAP;
  const pitch = CL + GAP;
  const offs = [];
  for (let k = 0; k < TRAIN_SPEC.carCount; k++) offs.push(total / 2 - CL / 2 - k * pitch);
  return offs;
}

/**
 * Car center arc offsets for a train centered at s. Symmetric nominal spacing;
 * on tight terminal curves the gaps open slightly so car corners never
 * interpenetrate. Exported for geometry tests.
 */
export function computeCarOffsets(routeId, s) {
  const HL = TRAIN_SPEC.carLength / 2;
  const HW = 1.49;
  let offs = baseOffsets();
  let frames = offs.map((o) => carPose(routeId, s + o));
  for (let pass = 0; pass < 2; pass++) {
    let changed = false;
    for (let k = 0; k < offs.length - 1; k++) {
      let extra = 0;
      while (extra < 1.6 && rectsOverlap(frames[k], frames[k + 1], HL, HW)) {
        extra += 0.07;
        offs[k] += 0.035;
        for (let j = k + 1; j < offs.length; j++) offs[j] -= 0.035;
        frames[k] = carPose(routeId, s + offs[k]);
        frames[k + 1] = carPose(routeId, s + offs[k + 1]);
        changed = true;
      }
    }
    // recenter the whole consist on s
    const lo = offs[0] + HL;
    const hi = offs[offs.length - 1] - HL;
    const shift = -(lo + hi) / 2;
    if (Math.abs(shift) > 1e-9) {
      offs = offs.map((o) => o + shift);
      frames = offs.map((o) => carPose(routeId, s + o));
    }
    if (!changed) break;
  }
  return offs;
}

// ------------------------------------------------------------- car geometry
function addWheels(mb, zBogie) {
  for (const zs of [-0.42, 0.42]) {
    for (const xs of [-1.0, 1.0]) {
      mb.addBox([xs, 0.36, zBogie + zs], [0.2, 0.72, 0.72], 0x2a2f3a, {
        faceColors: { top: 0x3b4252, left: 0x232833, right: 0x232833 },
      });
      mb.addBox([xs + Math.sign(xs) * 0.055, 0.36, zBogie + zs], [0.14, 0.26, 0.26], 0x9aa6b8);
    }
  }
  // bogie frame + bolster
  for (const xs of [-1.02, 1.02]) {
    mb.addBox([xs, 0.62, zBogie], [0.16, 0.3, 1.95], COLS);
  }
  mb.addBox([0, 0.68, zBogie], [2.0, 0.26, 0.62], 0x39404f);
  mb.addBox([0, 0.86, zBogie], [1.2, 0.18, 0.9], 0x2f3542);
}

function addBogies(mb) {
  addWheels(mb, -1.35);
  addWheels(mb, 1.35);
}

function addRoofGear(mb, livery, kind, carIndex) {
  const roofBody = livery.roof;
  // roof rails
  for (const xs of [-1.12, 1.12]) {
    mb.addBox([xs, 4.08, 0], [0.1, 0.1, 3.7], STEEL);
  }
  // AC / equipment boxes
  mb.addBox([0, 4.16, -0.85], [1.5, 0.28, 1.35], 0x8c97a8, { faceColors: { top: 0xa9b3c2 } });
  mb.addBox([0, 4.1, -0.85], [1.7, 0.1, 1.5], 0x5b6474);
  mb.addBox([0, 4.11, 0.75], [0.8, 0.2, 0.8], 0x6d7889);
  if (kind === 'lead') {
    mb.addBox([0, 4.12, 0.6], [1.1, 0.16, 0.9], 0x8c97a8);
  }
  if (carIndex === 1) {
    // pantograph folded reach
    mb.addBox([0, 4.28, 0.25], [1.1, 0.12, 0.8], COLS);
    for (const xs of [-0.38, 0.38]) {
      mb.addBeam([xs, 4.35, 0.48], [xs * 0.6, 4.78, 0.32], 0.08, 0.08, 0x2f3542);
      mb.addBeam([xs * 0.6, 4.78, 0.32], [xs * 0.5, 5.12, 0.24], 0.07, 0.07, 0x39404f);
    }
    mb.addBox([0, 5.16, 0.24], [1.2, 0.09, 0.14], 0xb8c2d2);
  }
  // tiny roof vent
  mb.addBox([0, 4.06, 1.45], [0.55, 0.12, 0.5], roofBody);
}

function buildCarGeoms(livery) {
  const CL = TRAIN_SPEC.carLength;
  const HL = CL / 2;
  const solid = new MeshBuilder();
  const glow = new MeshBuilder();
  const tail = new MeshBuilder();
  const cache = {};

  for (const kind of ['lead', 'mid', 'tail']) {
    const s = new MeshBuilder();
    const g = new MeshBuilder();
    const t = new MeshBuilder();

    // ---- shell extents: lead tapers at the nose (front +Z), tail is full
    const zBack = -HL;
    const zFront = kind === 'lead' ? HL - 0.62 : HL;
    const shellLen = zFront - zBack;
    const shellMid = (zFront + zBack) / 2;

    // main body
    s.addBox([0, 2.42, shellMid], [2.8, 2.72, shellLen], livery.body);
    // lower band
    s.addBox([0, 1.25, shellMid], [2.84, 0.62, shellLen + 0.02], livery.lower, {
      faceColors: { top: livery.lower, bottom: livery.skirt },
    });
    // accent belt
    s.addBox([0, 1.95, shellMid], [2.84, 0.18, shellLen + 0.02], livery.accent);
    // upper stripe
    s.addBox([0, 3.3, shellMid], [2.84, 0.16, shellLen + 0.02], livery.stripe);
    // roof cap
    s.addBox([0, 3.86, shellMid], [2.7, 0.38, shellLen + 0.02], livery.roof, {
      faceColors: { top: livery.roof },
    });
    // skirt / underframe
    s.addBox([0, 0.75, shellMid], [2.52, 0.42, shellLen - 0.2], livery.skirt);
    s.addBox([0, 0.6, 0], [1.4, 0.3, 1.4], DARK);

    // ---- side windows, doors
    const sideX = 1.415;
    const winY = 2.64;
    const winH = 0.74;
    const winZ = kind === 'lead' ? [-1.05, -0.25, 0.55] : [-0.82, 0.0, 0.82];
    for (const sx of [-1, 1]) {
      for (const z of winZ) {
        g.addBox([sx * (sideX + 0.005), winY, z], [0.05, winH, 0.6], livery.seat);
        // window frame shadow
        s.addBox([sx * (sideX + 0.0), winY, z], [0.02, winH - 0.1, 0.48], 0x2a3140);
      }
      // doors
      const doorZ = kind === 'lead' ? [-1.72, 1.55] : [-1.68, 1.68];
      for (const dz of doorZ) {
        s.addBox([sx * 1.425, 2.05, dz], [0.06, 2.06, 0.6], livery.door, {
          faceColors: { top: livery.door },
        });
        g.addBox([sx * 1.45, 2.62, dz], [0.04, 0.64, 0.34], livery.seat);
        s.addBox([sx * 1.45, 1.34, dz], [0.04, 0.22, 0.42], livery.accent);
      }
    }

    // ---- livery nose / tail treatments
    if (kind === 'lead') {
      // stepped voxel nose from zFront to HL
      const n1z = zFront + 0.24;
      s.addBox([0, 2.38, n1z], [2.46, 2.5, 0.5], livery.body, { faceColors: { front: livery.nose } });
      s.addBox([0, 1.4, n1z], [2.52, 0.56, 0.52], livery.lower);
      s.addBox([0, 1.94, n1z], [2.52, 0.16, 0.52], livery.accent);
      const n2z = HL - 0.16;
      s.addBox([0, 2.06, n2z], [1.94, 1.72, 0.36], livery.nose, { faceColors: { top: livery.trim } });
      s.addBox([0, 1.38, n2z + 0.02], [1.78, 0.4, 0.4], livery.skirt);
      // windshield
      g.addBox([0, 2.74, n2z + 0.175], [1.42, 0.62, 0.06], 0xd6f3ff);
      s.addBox([0, 2.74, n2z + 0.15], [1.6, 0.78, 0.08], 0x1c2330);
      // headlights
      for (const sx of [-1, 1]) {
        s.addBox([sx * 0.78, 1.72, HL - 0.02], [0.36, 0.3, 0.1], 0x1c2330);
        g.addBox([sx * 0.78, 1.72, HL + 0.035], [0.28, 0.22, 0.06], 0xfff2c0);
      }
      // front coupler + pilot
      s.addBox([0, 0.78, HL + 0.11], [0.42, 0.3, 0.26], DARK);
      s.addBox([0, 1.02, HL - 0.02], [1.5, 0.2, 0.24], livery.skirt);
      // front roof lip
      s.addBox([0, 3.7, zFront + 0.1], [2.2, 0.2, 0.42], livery.trim);
    }
    if (kind === 'tail') {
      // rear window + tail light housings
      g.addBox([0, 2.64, -HL - 0.03], [1.42, 0.62, 0.05], livery.seat);
      s.addBox([0, 2.64, -HL - 0.015], [1.66, 0.8, 0.06], 0x1c2330);
      for (const sx of [-1, 1]) {
        s.addBox([sx * 0.92, 1.84, -HL - 0.015], [0.5, 0.36, 0.08], 0x1c2330);
        t.addBox([sx * 0.92, 1.84, -HL - 0.065], [0.38, 0.24, 0.06], 0xff2a2a);
      }
      s.addBox([0, 0.78, -HL - 0.1], [0.42, 0.3, 0.24], DARK);
      s.addBox([0, 1.0, -HL + 0.02], [1.5, 0.2, 0.22], livery.skirt);
    }
    // gangways at non-nose ends
    if (kind !== 'tail') {
      s.addBox([0, 2.42, -HL - 0.1], [0.94, 1.86, 0.2], 0x1a1f2a);
    }
    if (kind !== 'lead') {
      s.addBox([0, 2.42, HL + 0.1], [0.94, 1.86, 0.2], 0x1a1f2a);
    }

    addBogies(s);
    addRoofGear(s, livery, kind, kind === 'mid' ? 1 : kind === 'lead' ? 0 : 3);

    cache[kind] = {
      solid: s.buildGeometry(),
      glow: g.buildGeometry(),
      tail: kind === 'tail' ? t.buildGeometry() : null,
    };
  }
  return cache;
}

// ------------------------------------------------------------------ fleet
export function createFleet(parentGroup, controller) {
  const geomCache = new Map();
  const env = { beams: [], tailMeshes: [], trains: [] };

  const solidMat = new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.52, metalness: 0.28,
  });
  const glowMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  const tailMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.04, 0.03) });
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xffe8b8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
    fog: false,
  });

  // shared headlight beam geometry (apex at origin, expands along +Z)
  const beamGeo = new THREE.ConeGeometry(0.92, 8.6, 8, 1, true);
  beamGeo.rotateX(-Math.PI / 2);
  beamGeo.translate(0, 0, 4.3);

  for (const train of controller.trains) {
    const livery = LIVERIES[train.livery];
    if (!geomCache.has(train.livery)) geomCache.set(train.livery, buildCarGeoms(livery));
    const geoms = geomCache.get(train.livery);
    const kinds = ['lead', 'mid', 'mid', 'tail'];
    const cars = [];
    for (let k = 0; k < kinds.length; k++) {
      const kind = kinds[k];
      const carGroup = new THREE.Group();
      carGroup.name = `${train.id}-car-${k}`;
      const solidMesh = new THREE.Mesh(geoms[kind].solid, solidMat);
      solidMesh.castShadow = true;
      solidMesh.receiveShadow = true;
      carGroup.add(solidMesh);
      const glowMesh = new THREE.Mesh(geoms[kind].glow, glowMat);
      glowMesh.castShadow = false;
      glowMesh.receiveShadow = false;
      carGroup.add(glowMesh);
      if (kind === 'tail') {
        const tailMesh = new THREE.Mesh(geoms[kind].tail, tailMat);
        tailMesh.castShadow = false;
        carGroup.add(tailMesh);
        env.tailMeshes.push(tailMesh);
      }
      if (kind === 'lead') {
        const beam = new THREE.Mesh(beamGeo, beamMat);
        beam.position.set(0, 1.26, 2.3);
        beam.frustumCulled = false;
        beam.renderOrder = 5;
        carGroup.add(beam);
        env.beams.push(beam);
      }
      parentGroup.add(carGroup);
      cars.push(carGroup);
    }
    env.trains.push({ train, cars });
  }

  env.update = (lightFactor, elapsed = 0) => {
    for (const entry of env.trains) {
      const { train, cars } = entry;
      const offs = computeCarOffsets(train.routeId, train.s);
      for (let k = 0; k < cars.length; k++) {
        const pose = carPose(train.routeId, train.s + offs[k]);
        const g = cars[k];
        g.position.set(pose.x, TRACK.y, pose.z);
        g.rotation.y = pose.heading;
      }
    }
    // Brake lights glow slightly stronger? Keep tail constant; beam follows lightsOn.
    const beamOpacity = 0.005 + 0.075 * lightFactor;
    beamMat.opacity = beamOpacity;
    beamMat.visible = lightFactor > 0.03;
    for (const beam of env.beams) {
      beam.visible = lightFactor > 0.03;
      const pulse = 0.92 + 0.08 * Math.sin(elapsed * 2.1);
      beam.scale.set(0.85 + 0.25 * lightFactor, 0.85 + 0.25 * lightFactor, (0.8 + 0.35 * lightFactor) * pulse);
    }
    env.setLightFactor(lightFactor);
  };

  env.setLightFactor = (lightFactor) => {
    const m = 0.45 + 1.35 * lightFactor;
    glowMat.color.setRGB(m, m, m);
  };

  env.materials = { solidMat, glowMat, tailMat, beamMat };
  env.update(0.8, 0);
  return env;
}

export default createFleet;
