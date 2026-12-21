import * as THREE from 'three';
import { Path3, clamp, damp, orientAlong } from '../core/math.js';
import { buildAirshipVisuals, buildPropGeometry, AIRSHIP_DIMS } from './airship-model.js';

/**
 * Cargo airship system.
 *
 * 8 voxel cargo airships cycle through a state machine:
 *   docked -> takeoff (climb from a city.docks hover point) -> cruise
 *   along a Path3 air route -> approach -> hover & unload (cargo container
 *   on a cable) -> docked ...
 *
 * Routes connect the four city docks at altitudes ~24-58, arcing between
 * islands (cruise legs stay outside island radius + 6 and above y=20, only
 * the final dock approaches dip in). The Outer Reach Circuit links all four
 * docks at y=48-52, above the town roofline (~38), so the archipelago is
 * served at scale. Ships on the same route keep spacing; per-ship altitude
 * offsets keep ships on different routes apart.
 *
 * Draw calls: per ship = hull(1) + windows(1) + props(2) + nav light(1)
 * + container(1) + cable(1) = 7, x8 ships = 56.
 */

// ---- scratch (module-level, single-threaded) ----
const _pos = new THREE.Vector3();
const _tan = new THREE.Vector3();
const _tan2 = new THREE.Vector3();
const _cross = new THREE.Vector3();
const _bezA = new THREE.Vector3();
const _bezB = new THREE.Vector3();
const _bezC = new THREE.Vector3();
const _smokePos = new THREE.Vector3();
const _smokeVel = new THREE.Vector3();
const _side = new THREE.Vector3();
const SMOKE_COLOR = new THREE.Color(0x9a9a98);

function bezier(out, a, c, b, t) {
  const it = 1 - t;
  out.set(
    it * it * a.x + 2 * it * t * c.x + t * t * b.x,
    it * it * a.y + 2 * it * t * c.y + t * t * b.y,
    it * it * a.z + 2 * it * t * c.z + t * t * b.z,
  );
  return out;
}
const _bt1 = new THREE.Vector3();
const _bt2 = new THREE.Vector3();
function bezierTangent(out, a, c, b, t) {
  // d/dt of quadratic bezier
  _bt1.subVectors(c, a).multiplyScalar(2 * (1 - t));
  _bt2.subVectors(b, c).multiplyScalar(2 * t);
  out.addVectors(_bt1, _bt2);
  return out.normalize();
}

// smoothstep-style ease for takeoff/approach progress
const ease = (t) => t * t * (3 - 2 * t);

export function createAirships(sim) {
  const docksByName = {};
  for (const d of sim.city.docks) docksByName[d.name] = d;

  // ---------------------------------------------------------- air routes
  // Waypoints are [x, y, z]; cruise legs arc between islands, the last
  // waypoint sits right beside the destination dock's hover point.
  const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
  function mkRoute(name, fromName, toName, pts) {
    const path = new Path3(pts.map(V), { closed: false, fillet: 12, step: 2 });
    return { name, from: docksByName[fromName], to: docksByName[toName], path };
  }

  const routes = [
    // south corridor: Civic Reach West -> Irongull
    mkRoute('Gull\u2019s Wake', 'Civic Reach West Dock', 'Irongull Dock', [
      [-46, 36, -48], [-20, 37, -78], [35, 38, -88], [58, 38, -82], [77, 31, -59], [73, 27, -50],
    ]),
    // long western arc: Irongull -> Cinderbank Works
    mkRoute('Ember Run', 'Irongull Dock', 'Cinderbank Dock', [
      [58, 48, -80], [10, 50, -98], [-55, 52, -82], [-105, 52, -35], [-132, 48, 16], [-117, 21, 55],
    ]),
    // return leg: Cinderbank -> Civic Reach West
    mkRoute('Cinder Cross', 'Cinderbank Dock', 'Civic Reach West Dock', [
      [-132, 42, 28], [-96, 44, -16], [-62, 44, -56], [-42, 26, -38],
    ]),
    // high northern arc: Civic Reach West -> Civic Reach East (over Brierwood gap)
    mkRoute('Meridian Hop', 'Civic Reach West Dock', 'Civic Reach East Dock', [
      [-46, 56, -48], [-60, 58, 4], [-28, 58, 52], [16, 58, 56], [54, 56, 26], [46, 24, -6],
    ]),
    // outer circuit: all four docks in sequence (West -> East -> Irongull ->
    // Cinderbank), cruising at y=48-52 above the roofline; only the Cinderbank
    // dock approach dips in, same pattern as the other routes' final legs.
    mkRoute('Outer Reach Circuit', 'Civic Reach West Dock', 'Cinderbank Dock', [
      [-40, 48, -46], [-14, 50, -54], [26, 50, -50], [50, 49, -32], [52, 48, -4],
      [56, 48, 26], [34, 50, 62], [-16, 52, 78], [-58, 50, 74], [-84, 48, 78], [-102, 24, 62],
    ]),
  ];

  // ---------------------------------------------------------- ship specs
  const SPECS = [
    { name: 'S.S. Aether Drake', route: 0, home: 'Civic Reach West Dock', alt: 0, speed: 8.5, dwell: 3,
      pal: { envelope: 0x9a5a42, stripe: 0xcfc0a0, dorsal: 0x4a8a7a, wood: 0x6a4a30, trim: 0xb08d4a } },
    { name: 'Brass Heron', route: 0, home: 'Civic Reach West Dock', alt: -5, speed: 7.4, dwell: 18,
      pal: { envelope: 0x5a8a7a, stripe: 0x8a4a3a, dorsal: 0xcfc0a0, wood: 0x5a4028, trim: 0xb08d4a } },
    { name: 'Copper Phantom', route: 1, home: 'Irongull Dock', alt: 0, speed: 8.0, dwell: 7,
      pal: { envelope: 0x8a6a3a, stripe: 0x3a3a42, dorsal: 0x9a5a42, wood: 0x6a4a30, trim: 0xc08a3a } },
    { name: 'Gilded Moth', route: 1, home: 'Irongull Dock', alt: 6, speed: 7.0, dwell: 26,
      pal: { envelope: 0xcfc0a0, stripe: 0x7a3a34, dorsal: 0x4a8a7a, wood: 0x5a4028, trim: 0xb08d4a } },
    { name: 'Ember Lark', route: 2, home: 'Cinderbank Dock', alt: 0, speed: 8.2, dwell: 10,
      pal: { envelope: 0x7a3a34, stripe: 0xc08a3a, dorsal: 0x3a3a42, wood: 0x6a4a30, trim: 0xb08d4a } },
    { name: 'Storm Petrel', route: 3, home: 'Civic Reach West Dock', alt: 0, speed: 9.0, dwell: 13,
      pal: { envelope: 0x5a626e, stripe: 0xcfc0a0, dorsal: 0x9a5a42, wood: 0x5a4028, trim: 0xc08a3a } },
    // Outer Reach Circuit pair: distinct liveries (verdigris/brass vs iron/cream),
    // different speed/dwell so they don't fly in lockstep.
    { name: 'Verdigris Comet', route: 4, home: 'Civic Reach West Dock', alt: 0, speed: 8.6, dwell: 6,
      pal: { envelope: 0x4a8a7a, stripe: 0xc08a3a, dorsal: 0xcfc0a0, wood: 0x6a4a30, trim: 0xb08d4a } },
    { name: 'Iron Sparrow', route: 4, home: 'Cinderbank Dock', alt: 4, speed: 7.6, dwell: 14,
      pal: { envelope: 0x3a3a42, stripe: 0xcfc0a0, dorsal: 0x8a4a3a, wood: 0x5a4028, trim: 0xc08a3a } },
  ];

  // ---------------------------------------------------------- shared resources
  const hullMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const glowMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  const propMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const propGeo = buildPropGeometry();
  const navGeo = new THREE.SphereGeometry(0.26, 6, 5);
  const navMat = new THREE.MeshBasicMaterial({ color: 0xffb050 });
  const cableMat = new THREE.MeshBasicMaterial({ color: 0x1e1a16 });
  const cableGeo = new THREE.BoxGeometry(0.07, 1, 0.07); // scaled in Y per ship
  const containerGeo = new THREE.BoxGeometry(1.6, 1.3, 2.4);
  const containerMats = [0x8a4a3a, 0x4a8a7a, 0xb08d4a].map(
    (c) => new THREE.MeshLambertMaterial({ color: c }));

  const GROUP = sim.engine.scene; // ships live directly in the scene
  const ships = [];

  class Ship {
    constructor(spec, index) {
      this.name = spec.name;
      this.route = routes[spec.route];
      this.dir = 1;                 // +1 travels from->to, -1 travels to->from
      this.alt = spec.alt;          // per-ship altitude offset (no route intersections)
      this.cruiseSpeed = spec.speed;
      this.v = 0;
      this.s = 0;                   // arc-length position along route path
      this.state = 'docked';
      this.dwell = spec.dwell + index * 2.5; // stagger initial departures
      this.phase = sim.rng() * Math.PI * 2;
      this.roll = 0;
      this.smokeT = sim.rng();
      this.transT = 0;              // takeoff/approach progress 0..1
      this.transDur = 4;
      this.unloadT = 0;
      this.dock = spec.home ? docksByName[spec.home] : this.route.from;
      this.listEntry = { name: this.name, pos: new THREE.Vector3(), state: this.state };

      // mooring slot so ships sharing a dock don't overlap:
      // lateral (along dock tangent) x radial (along approach) offset
      const lateral = ((index % 3) - 1) * 7.5;
      const radial = Math.floor(index / 3) * 20;
      this.dockLateral = lateral;
      this.dockRadial = radial;

      // ---- visuals ----
      const { hullGeo, windowGeo } = buildAirshipVisuals(spec.pal);
      this.group = new THREE.Group();
      this.hull = new THREE.Mesh(hullGeo, hullMat);
      this.hull.castShadow = true;
      this.group.add(this.hull);
      this.group.add(new THREE.Mesh(windowGeo, glowMat));

      this.props = [];
      for (const off of AIRSHIP_DIMS.propOffsets) {
        const prop = new THREE.Mesh(propGeo, propMat);
        prop.position.set(off[0], off[1], off[2]);
        this.group.add(prop);
        this.props.push(prop);
      }

      this.navLight = new THREE.Mesh(navGeo, navMat);
      this.navLight.position.set(...AIRSHIP_DIMS.navLight);
      this.navLight.visible = false;
      this.group.add(this.navLight);

      // cargo container + cable (only visible while unloading)
      this.cable = new THREE.Mesh(cableGeo, cableMat);
      this.cable.visible = false;
      this.group.add(this.cable);
      this.container = new THREE.Mesh(containerGeo, containerMats[index % containerMats.length]);
      this.container.castShadow = true;
      this.container.visible = false;
      this.group.add(this.container);

      // start moored at the home dock
      this.moorPos = new THREE.Vector3();
      this.computeMoorPos(this.dock, this.moorPos);
      this.group.position.copy(this.moorPos);
      this.faceDock(this.dock);
      GROUP.add(this.group);
    }

    /** moored spot beside a dock: hover + lateral/radial slot offsets */
    computeMoorPos(dock, out) {
      _side.set(-dock.approach.z, 0, dock.approach.x); // horizontal tangent
      out.copy(dock.hover)
        .addScaledVector(_side, this.dockLateral)
        .addScaledVector(dock.approach, this.dockRadial);
      return out;
    }

    faceDock(dock) {
      // nose pointing outward along the dock approach vector
      _tan.copy(dock.approach);
      orientAlong(this.group, this.group.position, _tan);
      this.roll = 0;
    }

    routeEntryS() { return this.dir > 0 ? 0 : this.route.path.length; }

    routePoint(s, out) {
      this.route.path.pointAt(s, out);
      out.y += this.alt;
      return out;
    }

    beginTakeoff() {
      this.state = 'takeoff';
      this.listEntry.state = this.state;
      this.routeEntryS_ = this.routeEntryS();
      this.routePoint(this.routeEntryS_, _bezB); // destination (path entry)
      _bezA.copy(this.group.position);
      _bezC.lerpVectors(_bezA, _bezB, 0.5);
      _bezC.y += 5; // gentle climb arc
      const d = _bezA.distanceTo(_bezB);
      this.transDur = clamp(d / 5.5, 3, 10);
      this.transT = 0;
      sim.emit(`Airship ${this.name} casting off from ${this.dock.name}`);
    }

    beginApproach() {
      this.state = 'approach';
      this.listEntry.state = this.state;
      this.dock = this.dir > 0 ? this.route.to : this.route.from;
      this.routePoint(this.dir > 0 ? this.route.path.length : 0, _bezA);
      this.computeMoorPos(this.dock, _bezB);
      _bezC.lerpVectors(_bezA, _bezB, 0.5);
      _bezC.y += 3;
      const d = _bezA.distanceTo(_bezB);
      this.transDur = clamp(d / 4.5, 2.5, 9);
      this.transT = 0;
      this.v = 0;
    }

    pickNextRoute() {
      // prefer a route departing from the dock we just unloaded at
      const candidates = routes.filter((r) => r.from === this.dock && r !== this.route);
      if (candidates.length) {
        this.route = candidates[(sim.rng() * candidates.length) | 0];
        this.dir = 1;
      } else {
        // no onward route: run the current one in reverse
        this.dir = -this.dir;
      }
    }

    update(dt, t) {
      const g = this.group;
      switch (this.state) {
        case 'docked': {
          // gentle moored bob
          this.computeMoorPos(this.dock, _pos);
          _pos.y += Math.sin(t * 1.1 + this.phase) * 0.14;
          g.position.copy(_pos);
          this.faceDock(this.dock);
          // bad weather keeps ships tied up longer
          const wx = sim.state.weather;
          const slow = wx === 'storm' ? 0.35 : wx === 'rain' ? 0.6 : wx === 'cloudy' ? 0.8 : 1;
          this.dwell -= dt * slow;
          if (this.dwell <= 0) {
            if (this.beginLoad()) break; // crates waiting on the dock first
            this.pickNextRoute();
            this.beginTakeoff();
          }
          break;
        }
        case 'load': {
          // lift a dock crate aboard before departure
          this.computeMoorPos(this.dock, _pos);
          _pos.y += Math.sin(t * 1.1 + this.phase) * 0.12;
          g.position.copy(_pos);
          this.faceDock(this.dock);
          this.loadT += dt;
          const e = ease(clamp(this.loadT / 2.6, 0, 1));
          _loadV.set(0, AIRSHIP_DIMS.gondolaY - 0.2, 0.2);
          this.loadCrate.position.lerpVectors(this.loadFrom, _loadV, e);
          if (this.loadT >= 2.6) {
            this.group.remove(this.loadCrate);
            this.loadCrate = null;
            this.pickNextRoute();
            this.beginTakeoff();
          }
          break;
        }
        case 'takeoff': {
          this.transT += dt / this.transDur;
          const e = ease(clamp(this.transT, 0, 1));
          bezier(_pos, _bezA, _bezC, _bezB, e);
          g.position.copy(_pos);
          bezierTangent(_tan, _bezA, _bezC, _bezB, clamp(e, 0.02, 0.98));
          orientAlong(g, _pos, _tan);
          this.v = this.cruiseSpeed * 0.5;
          if (this.transT >= 1) {
            this.state = 'cruise';
            this.listEntry.state = this.state;
            this.s = this.routeEntryS_;
          }
          break;
        }
        case 'cruise': {
          const path = this.route.path;
          // spacing: slow for the ship ahead on the same route (or an oncoming one)
          let targetV = this.cruiseSpeed;
          for (const other of ships) {
            if (other === this || other.route !== this.route) continue;
            if (other.state !== 'cruise') continue;
            const gap = (other.s - this.s) * this.dir;
            if (gap > 0 && gap < 25) {
              targetV = Math.min(targetV, Math.max(1.4, other.v * 0.55));
            } else if (other.dir !== this.dir && Math.abs(gap) < 25) {
              targetV = Math.min(targetV, 1.0); // yield to oncoming traffic
            }
          }
          this.v = damp(this.v, targetV, 1.6, dt);
          this.s += this.v * dt * this.dir;

          const atEnd = this.dir > 0 ? this.s >= path.length : this.s <= 0;
          if (atEnd) {
            this.s = clamp(this.s, 0, path.length);
            this.beginApproach();
            break;
          }
          this.routePoint(this.s, _pos);
          _pos.y += Math.sin(t * 0.9 + this.phase) * 0.2; // lazy float
          g.position.copy(_pos);
          path.tangentAt(this.s, _tan);
          _tan.multiplyScalar(this.dir);
          orientAlong(g, _pos, _tan);

          // bank into turns: roll proportional to signed curvature
          path.tangentAt(this.s + this.dir * 3, _tan2);
          _cross.crossVectors(_tan, _tan2);
          const rollTarget = clamp(-_cross.y * 10, -0.5, 0.5);
          this.roll = damp(this.roll, rollTarget, 3, dt);
          g.rotateZ(this.roll);

          // engine smoke puffs while cruising
          this.smokeT -= dt;
          if (this.smokeT <= 0) {
            this.smokeT = 0.4 + sim.rng() * 0.4;
            _smokePos.set(0, AIRSHIP_DIMS.gondolaY + 2.4, -1.6);
            g.localToWorld(_smokePos);
            _smokeVel.copy(_tan).multiplyScalar(-1.6);
            _smokeVel.y += 0.7;
            _smokeVel.x += (sim.rng() - 0.5) * 0.5;
            _smokeVel.z += (sim.rng() - 0.5) * 0.5;
            sim.particles.emit({
              pos: _smokePos, vel: _smokeVel,
              life: 2.2 + sim.rng(), size: 0.8, sizeEnd: 2.6,
              color: SMOKE_COLOR, alpha: 0.22,
              gravity: -0.12, drag: 0.6,
            });
          }
          break;
        }
        case 'approach': {
          this.transT += dt / this.transDur;
          const e = ease(clamp(this.transT, 0, 1));
          bezier(_pos, _bezA, _bezC, _bezB, e);
          g.position.copy(_pos);
          bezierTangent(_tan, _bezA, _bezC, _bezB, clamp(e, 0.02, 0.98));
          orientAlong(g, _pos, _tan);
          this.roll = damp(this.roll, 0, 3, dt);
          if (this.transT >= 1) {
            this.state = 'unload';
            this.listEntry.state = this.state;
            this.unloadT = 0;
            this.cable.visible = true;
            this.container.visible = true;
          }
          break;
        }
        case 'unload': {
          // hold the moored spot with a bob while the cargo goes down
          this.computeMoorPos(this.dock, _pos);
          _pos.y += Math.sin(t * 1.1 + this.phase) * 0.12;
          g.position.copy(_pos);
          this.faceDock(this.dock);
          this.unloadT += dt;
          const LOWER = 2.4, HOLD = 2.8;
          let drop = 0;
          if (this.unloadT < LOWER) {
            drop = ease(this.unloadT / LOWER) * 6;
          } else {
            drop = 6;
            if (!this.unloaded) {
              this.unloaded = true;
              sim.counters.cargoUnloaded++;
              sim.emit(`Airship ${this.name} unloading cargo at ${this.dock.name}`);
              depositCrate(this);
            }
          }
          this.setCable(drop);
          if (this.unloadT >= LOWER + HOLD) {
            this.unloaded = false;
            this.cable.visible = false;
            this.container.visible = false;
            this.state = 'docked';
            this.listEntry.state = this.state;
            this.dwell = 8 + sim.rng() * 10;
          }
          break;
        }
      }

      // propellers: spin faster when moving, idle churn when moored
      const spin = (this.state === 'cruise' || this.state === 'takeoff' || this.state === 'approach')
        ? 4 + this.v * 2.6
        : 0.8;
      for (const prop of this.props) prop.rotation.z += spin * dt;

      // navigation / mooring light: steady glow at night, blinking when moored
      const night = sim.state.nightFactor > 0.3;
      const moored = this.state === 'docked' || this.state === 'unload';
      this.navLight.visible = night || moored;
      if (this.navLight.visible) {
        const pulse = moored ? 1 + 0.45 * Math.max(0, Math.sin(t * 3.2 + this.phase)) : 1;
        this.navLight.scale.setScalar(pulse);
      }

      // public list for the HUD minimap
      this.listEntry.pos.copy(g.position);
      this.listEntry.state = this.state;
    }

    /** lift a crate off the home dock pile when one is waiting; false = none */
    beginLoad() {
      const pile = sim.systems?.airships?.piles?.get(this.dock.name);
      if (!pile || pile.length === 0) return false;
      const crate = pile.pop();
      const wp = crate.position.clone();
      sim.engine.scene.remove(crate);
      this.group.add(crate);
      this.group.worldToLocal(crate.position.copy(wp));
      this.loadFrom = crate.position.clone();
      this.loadCrate = crate;
      this.loadT = 0;
      this.state = 'load';
      this.listEntry.state = 'load';
      sim.emit(`Airship ${this.name} loading cargo at ${this.dock.name}`);
      return true;
    }

    /** cable + container hang below the gondola; drop = meters lowered */
    setCable(drop) {
      const attachY = AIRSHIP_DIMS.gondolaY - 0.8; // gondola bottom
      const len = Math.max(0.001, drop);
      this.cable.scale.y = len;
      this.cable.position.set(0, attachY - len / 2, 0.8);
      this.container.position.set(0, attachY - len - 0.65, 0.8);
    }
  }

  // crates left on dock platforms by unloading airships; bounded piles
  const dockPiles = new Map();
  const _depV = new THREE.Vector3();
  const _loadV = new THREE.Vector3();
  function depositCrate(ship) {
    const dock = ship.dock;
    let pile = dockPiles.get(dock.name);
    if (!pile) { pile = []; dockPiles.set(dock.name, pile); }
    const m = new THREE.Mesh(containerGeo, containerMats[(Math.random() * containerMats.length) | 0]);
    m.castShadow = true;
    // land it where the hook left it, snapped onto the platform top
    ship.container.getWorldPosition(_depV);
    const dx = clamp(_depV.x - dock.platform.x, -3.2, 3.2);
    const dz = clamp(_depV.z - dock.platform.z, -3.2, 3.2);
    m.position.set(dock.platform.x + dx, dock.platform.y + 0.68, dock.platform.z + dz);
    m.rotation.y = pile.length * 0.53;
    sim.engine.scene.add(m);
    pile.push(m);
    while (pile.length > 6) {
      const old = pile.shift();
      sim.engine.scene.remove(old);
    }
  }

  for (let i = 0; i < SPECS.length; i++) ships.push(new Ship(SPECS[i], i));
  sim.counters.airships = ships.length;

  const list = ships.map((s) => s.listEntry);

  return {
    name: 'airships',
    routes,
    piles: dockPiles,
    list,
    update(dt, t) {
      for (const ship of ships) ship.update(dt, t);
    },
  };
}