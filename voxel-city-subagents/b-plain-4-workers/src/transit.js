// Transit — both rail circuits, trains, stations, signals and pure block simulation.

import * as THREE from 'three';
import { RAIL_LINES } from './core/layout.js';
import { VoxelBatch } from './core/voxel.js';
import { TrackPath } from './transit/path.js';
import { LineSimulation, TransitSimulation } from './transit/sim.js';
import { buildTrack } from './transit/trackGeometry.js';
import { buildStations } from './transit/stations.js';
import { buildSignalMasts, createSignalLampMesh, applySignalColors } from './transit/signals.js';
import { TrainFleet } from './transit/trains.js';

export function createTransit(scene, options = {}) {
  const group = new THREE.Group();
  group.name = 'transit';
  scene.add(group);

  const pathsByLine = new Map();
  const sims = [];
  let trackSamples = 0;
  for (const line of RAIL_LINES) {
    const path = new TrackPath(line);
    pathsByLine.set(line.id, path);
    trackSamples += path.sampleCount;
    sims.push(new LineSimulation(line, path));
  }
  const simulation = new TransitSimulation(sims);

  // Build batches first so signal masts can join each line's track batch.
  const trackByLine = new Map();
  const stationByLine = new Map();
  const litByLine = new Map();
  for (const line of RAIL_LINES) {
    const path = pathsByLine.get(line.id);
    const track = buildTrack(line, path);
    trackByLine.set(line.id, track);
    litByLine.set(line.id, track.lit);

    const stationLit = new VoxelBatch();
    const stationGlow = new VoxelBatch({ faceShade: false });
    const station = buildStations(line, path, stationLit, stationGlow, group);
    stationByLine.set(line.id, { lit: stationLit, glow: stationGlow, boxes: station.boxes });
  }

  const lampData = buildSignalMasts(RAIL_LINES, pathsByLine, litByLine);

  for (const line of RAIL_LINES) {
    const track = trackByLine.get(line.id);
    const trackLit = track.lit.build({
      name: `${line.id}-track-lit`,
      castShadow: true,
      receiveShadow: true,
      roughness: 0.62,
      metalness: 0.18,
    });
    const trackGlow = track.glow.build({
      basic: true,
      name: `${line.id}-track-glow`,
      castShadow: false,
      receiveShadow: false,
    });
    const station = stationByLine.get(line.id);
    const stationLitMesh = station.lit.build({
      name: `${line.id}-station-lit`,
      castShadow: true,
      receiveShadow: true,
      roughness: 0.82,
      metalness: 0.05,
    });
    const stationGlowMesh = station.glow.build({
      basic: true,
      name: `${line.id}-station-glow`,
      castShadow: false,
      receiveShadow: false,
    });
    group.add(trackLit, trackGlow, stationLitMesh, stationGlowMesh);
  }

  const signalLampMesh = createSignalLampMesh(lampData.lamps);
  group.add(signalLampMesh);
  for (const sim of sims) {
    const baseInfo = lampData.bases[sim.id];
    applySignalColors(signalLampMesh, baseInfo.base, sim.signals);
    sim.signalDirty = false;
  }

  const fleet = new TrainFleet(RAIL_LINES, pathsByLine, simulation);
  group.add(fleet.group);

  let trainsTotal = 0;
  let carsTotal = 0;
  for (const line of RAIL_LINES) {
    trainsTotal += line.trainCount;
    carsTotal += line.trainCount * line.carCount;
  }

  const stats = {
    trains: trainsTotal,
    cars: carsTotal,
    signals: lampData.signalCount,
    trackSamples,
  };

  function update(dt, elapsed) {
    if (!(dt > 0)) return;
    simulation.update(dt);
    fleet.update(simulation);
    for (let i = 0; i < sims.length; i++) {
      const sim = sims[i];
      if (!sim.signalDirty) continue;
      const baseInfo = lampData.bases[sim.id];
      applySignalColors(signalLampMesh, baseInfo.base, sim.signals);
      sim.signalDirty = false;
    }
  }

  return {
    group,
    update,
    stats,
    getState() {
      return simulation.getState();
    },
    getChaseTarget(trainId) {
      return fleet.getChaseTarget(trainId);
    },
  };
}
