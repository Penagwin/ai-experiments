// Life: ring road, ground traffic, sky taxis, drone garland, Ferris wheel, sky turbines.
// Exposes { group, update(dt, elapsed), stats, getState } per the module contract.

import * as THREE from 'three';
import { LaneTraffic } from './life/traffic.js';
import {
  GROUND_LANES,
  AIR_LANES,
  GROUND_TRAFFIC_SEED,
  AIR_TRAFFIC_SEED,
} from './life/fleet.js';
import { InstancedVoxels } from './life/instancer.js';
import {
  buildGroundFleet,
  buildAirFleet,
  updateGroundFleet,
  updateAirFleet,
} from './life/vehicles.js';
import { buildRoad } from './life/road.js';
import { buildDrones } from './life/drones.js';
import { buildFerris } from './life/ferris.js';
import { buildTurbines } from './life/turbines.js';

const MAX_ANIM_DT = 0.25;

export function createLife(scene, options = {}) {
  const group = new THREE.Group();
  group.name = 'life';
  scene.add(group);

  // Ring road slab, kerbs and decals.
  const road = buildRoad();
  group.add(road.group);

  // Traffic simulations (pure, deterministic, dt=0 safe).
  const groundSim = new LaneTraffic(GROUND_LANES, { seed: GROUND_TRAFFIC_SEED });
  const airSim = new LaneTraffic(AIR_LANES, { seed: AIR_TRAFFIC_SEED });

  // Ground vehicles and sky taxis as instanced voxel parts.
  const groundField = new InstancedVoxels('ground-fleet');
  buildGroundFleet(groundField);
  groundField.build({ roughness: 0.62, metalness: 0.1, castShadow: true, receiveShadow: false });
  group.add(groundField.group);

  const airField = new InstancedVoxels('air-fleet');
  buildAirFleet(airField);
  airField.build({ roughness: 0.55, metalness: 0.16, castShadow: false, receiveShadow: false });
  group.add(airField.group);

  // Owners were created in lane/vehicle order; bind each simulated vehicle to its frame.
  let ownerCursor = 0;
  for (const lane of groundSim.lanes) {
    for (const vehicle of lane.vehicles) vehicle.owner = ownerCursor++;
  }
  ownerCursor = 0;
  for (const lane of airSim.lanes) {
    for (const vehicle of lane.vehicles) vehicle.owner = ownerCursor++;
  }

  const drones = buildDrones();
  group.add(drones.group);

  const ferris = buildFerris();
  group.add(ferris.group);

  const turbines = buildTurbines();
  group.add(turbines.group);

  let time = 0;

  const update = (dt, elapsed) => {
    let step = Number.isFinite(dt) ? dt : 0;
    if (step < 0) step = 0;
    if (step > MAX_ANIM_DT) step = MAX_ANIM_DT;
    time += step;

    groundSim.update(step);
    airSim.update(step);

    updateGroundFleet(groundField, groundSim, time);
    updateAirFleet(airField, airSim, time);
    drones.update(time);
    ferris.update(time);
    turbines.update(time);
  };

  let drawCalls = 0;
  let meshCount = 0;
  group.traverse((object) => {
    if (object.isMesh) {
      meshCount++;
      drawCalls++;
    }
  });

  const stats = {
    roadTopY: road.topY,
    groundVehicles: groundSim.count,
    skyTaxis: airSim.count,
    drones: drones.count,
    ferrisGondolas: 12,
    skyTurbines: turbines.entries.length,
    groundParts: groundField.parts.length,
    airParts: airField.parts.length,
    meshes: meshCount,
    drawCalls,
  };

  // Prime all matrices/colours at t = 0 before the first rendered frame.
  update(0, 0);

  const getState = () => ({
    ground: {
      count: groundSim.count,
      minGap: groundSim.minGap,
      collisions: groundSim.collisions,
    },
    air: {
      count: airSim.count,
      minGap: airSim.minGap,
      collisions: airSim.collisions,
    },
    drones: drones.count,
    ferrisAngle: ferris.angle,
    turbineAngles: [turbines.angles[0], turbines.angles[1]],
  });

  return { group, update, stats, getState };
}
