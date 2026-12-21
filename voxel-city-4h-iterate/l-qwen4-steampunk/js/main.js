import * as THREE from 'three';
import { Engine } from './core/engine.js';
import { VoxelWorld } from './core/voxelworld.js';
import { mulberry32, clamp } from './core/math.js';
import { buildCity } from './world/city.js';
import { buildRailNetwork } from './world/rails.js';
import { buildFarlands } from './world/farlands.js';
import { createShipyard } from './systems/shipyard.js';
import { ParticleSystem } from './systems/particles.js';
import { RailTransit } from './systems/trains.js';
import { CityProps } from './systems/props.js';
import { createWeather } from './systems/weather.js';
import { createAirships } from './systems/airships.js';
import { createBirds } from './systems/birds.js';
import { createLogistics } from './systems/logistics.js';
import { createHUD } from './ui/hud.js';

const loadbar = document.getElementById('loadbar');
const loadstep = document.getElementById('loadstep');
const tick = () => new Promise(r => setTimeout(r, 40));

function step(pct, text) {
  loadbar.style.width = pct + '%';
  loadstep.textContent = text;
}

async function boot() {
  const canvas = document.getElementById('scene');
  step(5, 'stoking the boilers…');
  await tick();

  const engine = new Engine(canvas);
  const world = new VoxelWorld(engine.scene);

  step(15, 'shaping the floating islands…');
  await tick();
  const city = buildCity(world, 1337);

  step(45, 'laying rails and raising gantries…');
  await tick();
  const rails = buildRailNetwork(world, city);

  step(55, 'raising the far horizons…');
  await tick();
  buildFarlands(world, 99);

  step(65, 'setting every brick…');
  await tick();
  const buildStats = world.build();

  const sim = {
    engine, world, city, rails, buildStats,
    rng: mulberry32(9001),
    state: {
      timeOfDay: 0.34,
      nightFactor: 0,
      dayFactor: 1,
      weather: 'clear',
      wind: new THREE.Vector3(2.2, 0, 1.1),
      windSpeed: 2.2,
      timeScale: 1,
    },
    counters: { cargoMoved: 0, cargoUnloaded: 0, passengers: 0, trains: 3, airships: 0 },
    events: [],
    emit(text) {
      this.events.push({ text, t: performance.now() });
      if (this.events.length > 24) this.events.shift();
    },
  };

  step(75, 'releasing the birds…');
  await tick();
  sim.particles = new ParticleSystem(engine.scene, { max: 2600 });
  engine.addSystem(sim.particles);

  const weather = createWeather(sim);
  engine.addSystem(weather);
  const trains = new RailTransit(sim);
  engine.addSystem(trains);
  const props = new CityProps(sim);
  engine.addSystem(props);
  const airships = createAirships(sim);
  engine.addSystem(airships);
  const birds = createBirds(sim);
  engine.addSystem(birds);
  const logistics = createLogistics(sim);
  engine.addSystem(logistics);
  const shipyard = createShipyard(sim);
  engine.addSystem(shipyard);
  const hud = createHUD(sim);
  engine.addSystem(hud);

  sim.systems = { weather, trains, props, airships, birds, logistics, shipyard, hud };

  // the orbit camera must never rest inside solid voxels (facades, decks)
  engine.cameraCollider = (p) =>
    sim.world.typeAt(Math.round(p.x), Math.round(p.y), Math.round(p.z)) >= 0;

  step(90, 'opening the throttles…');
  await tick();
  engine.start();

  // test / debug hooks
  window.__aether = {
    engine, sim, world,
    ready: true,
    setTimeOfDay(t) { sim.state.timeOfDay = t; },
    setTimeScale(s) { sim.state.timeScale = s; },
    setWeather(w) { sim.state.weather = w; },
    setCameraPose(pos, look) {
      const o = engine.orbit;
      engine.cameraController = null;
      o.tTarget.set(look[0], look[1], look[2]);
      o.target.copy(o.tTarget);
      const d = new THREE.Vector3(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]);
      o.dist = o.tDist = d.length();
      o.phi = o.tPhi = Math.acos(clamp(d.y / d.length(), -1, 1));
      o.theta = o.tTheta = Math.atan2(d.x, d.z);
    },
    stats() {
      return {
        fps: engine.fps,
        voxels: buildStats.voxels,
        faces: buildStats.faces,
        trains: sim.trains?.length ?? 0,
        airships: sim.systems.airships.list?.length ?? 0,
        particles: sim.particles.count,
        timeOfDay: sim.state.timeOfDay,
        weather: sim.state.weather,
        cargo: sim.counters.cargoMoved,
      };
    },
  };

  step(100, 'underway!');
  await tick();
  document.getElementById('loading').classList.add('hidden');
}

boot().catch(err => {
  console.error('BOOT FAILURE:', err);
  loadstep.textContent = 'boot failure: ' + err.message;
  loadstep.style.color = '#e05a4a';
});