import * as THREE from 'three';
import { Path3 } from '../core/math.js';

const UP = new THREE.Vector3(0, 1, 0);
const _p = new THREE.Vector3(), _t = new THREE.Vector3(), _m = new THREE.Matrix4();
const _q = new THREE.Quaternion(), _fwd = new THREE.Vector3(), _right = new THREE.Vector3(), _up2 = new THREE.Vector3();

function lambert(color) { return new THREE.MeshLambertMaterial({ color }); }

// shared materials
const MAT = {
  darkIron: lambert(0x333338),
  iron: lambert(0x4a4a52),
  brass: lambert(0xc9a24a),
  copper: lambert(0x4e8f7c),
  wood: lambert(0x5f4229),
  wheel: lambert(0x26262b),
  glassDim: new THREE.MeshBasicMaterial({ color: 0x8a7a55 }),
  lampGlow: new THREE.MeshBasicMaterial({ color: 0xffd98a }),
  container: [0xa63d2f, 0x3d6ea6, 0x4a7a46, 0xb08a3e, 0x7a4a6e, 0x8a8f94].map(lambert),
  locoColors: [0x7a3b2e, 0x3e5e46, 0x46587a, 0x6e4a2e].map(lambert),
  passenger: [lambert(0xc9b896), lambert(0x9db4a8), lambert(0xb08a6a)],
  trimOx: lambert(0x6e3226),
};

function box(w, h, d, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
}

function makeWheel(r = 0.55) {
  const g = new THREE.CylinderGeometry(r, r, 0.2, 10);
  g.rotateZ(Math.PI / 2);
  const m = new THREE.Mesh(g, MAT.wheel);
  m.castShadow = true;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.3, r * 0.3, 0.24, 6), MAT.brass);
  hub.rotation.z = Math.PI / 2;
  m.add(hub);
  return m;
}

function buildLoco(colorMat) {
  const g = new THREE.Group();
  const wheels = [];
  // chassis
  g.add(box(2.6, 0.5, 7.0, MAT.darkIron, 0, 0.85, 0));
  // boiler
  const boiler = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 4.4, 12), colorMat);
  boiler.rotation.x = Math.PI / 2;
  boiler.position.set(0, 1.95, 1.1);
  boiler.castShadow = true;
  g.add(boiler);
  for (const bz of [0.0, 1.6, 3.0]) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.16, 12), MAT.brass);
    band.rotation.x = Math.PI / 2;
    band.position.set(0, 1.95, bz);
    g.add(band);
  }
  // smokebox
  const smokebox = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.7, 12), MAT.darkIron);
  smokebox.rotation.x = Math.PI / 2;
  smokebox.position.set(0, 1.95, 3.5);
  g.add(smokebox);
  // chimney
  g.add(box(0.55, 1.3, 0.55, MAT.darkIron, 0, 3.3, 3.1));
  g.add(box(0.75, 0.22, 0.75, MAT.brass, 0, 3.95, 3.1));
  // steam dome
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), MAT.brass);
  dome.position.set(0, 3.0, 1.2);
  g.add(dome);
  // cab
  g.add(box(2.5, 2.3, 2.1, colorMat, 0, 2.75, -1.7));
  g.add(box(2.9, 0.22, 2.6, MAT.copper, 0, 4.0, -1.7));
  // cab windows (front + sides)
  const winF = box(1.7, 0.8, 0.08, MAT.glassDim, 0, 3.2, -0.62); g.add(winF);
  const winL = box(0.08, 0.8, 1.3, MAT.glassDim, -1.28, 3.2, -1.7); g.add(winL);
  const winR = box(0.08, 0.8, 1.3, MAT.glassDim, 1.28, 3.2, -1.7); g.add(winR);
  // headlight
  const head = box(0.5, 0.5, 0.3, MAT.lampGlow, 0, 3.1, 3.9);
  g.add(head);
  const spot = new THREE.SpotLight(0xffe6b0, 0, 70, 0.46, 0.5, 1.2);
  spot.position.set(0, 3.1, 3.9);
  const spotTarget = new THREE.Object3D();
  spotTarget.position.set(0, 1.5, 30);
  g.add(spotTarget);
  spot.target = spotTarget;
  g.add(spot);
  g.userData.headlight = spot;
  // cowcatcher
  const catcher = box(2.2, 0.9, 0.9, MAT.trimOx, 0, 0.6, 3.9);
  catcher.rotation.x = 0.5;
  g.add(catcher);
  // buffer beam
  g.add(box(2.7, 0.6, 0.3, MAT.trimOx, 0, 1.0, -3.6));
  // wheels: 3 per side
  for (const wx of [-0.95, 0.95]) {
    for (const wz of [2.3, 0.5, -1.3]) {
      const w = makeWheel(0.55);
      w.position.set(wx, 0.55, wz);
      g.add(w);
      wheels.push(w);
    }
  }
  // side rods
  for (const wx of [-1.1, 1.1]) {
    const rod = box(0.09, 0.14, 3.9, MAT.brass, wx, 0.55, 0.5);
    g.add(rod);
    wheels.push(rod); // rods rotate visually with wheels (approximation: they just spin in place)
  }
  g.userData.wheels = wheels;
  g.userData.steamPos = new THREE.Vector3(0, 4.1, 3.1);
  return g;
}

function buildPassengerCar(colorMat) {
  const g = new THREE.Group();
  const wheels = [];
  g.add(box(2.4, 0.4, 6.6, MAT.darkIron, 0, 0.95, 0));
  g.add(box(2.5, 2.1, 6.4, colorMat, 0, 2.2, 0));
  g.add(box(2.7, 0.3, 6.7, MAT.copper, 0, 3.35, 0)); // roof
  // window strips
  for (const side of [-1.28, 1.28]) {
    for (let i = 0; i < 5; i++) {
      const w = box(0.07, 0.75, 0.85, MAT.glassDim, side, 2.5, -2.4 + i * 1.2);
      g.add(w);
    }
    g.add(box(2.52, 0.18, 6.45, MAT.trimOx, 0, 1.35, 0)); // trim band (spans, ok)
  }
  // end platforms
  g.add(box(2.5, 0.15, 0.5, MAT.wood, 0, 1.1, 3.3));
  g.add(box(2.5, 0.15, 0.5, MAT.wood, 0, 1.1, -3.3));
  for (const wx of [-0.9, 0.9]) {
    for (const wz of [2.3, -2.3]) {
      const w = makeWheel(0.45);
      w.position.set(wx, 0.45, wz);
      g.add(w);
      wheels.push(w);
    }
  }
  g.userData.wheels = wheels;
  return g;
}

function buildFreightCar(kind, rng) {
  const g = new THREE.Group();
  const wheels = [];
  g.add(box(2.4, 0.35, 6.2, MAT.darkIron, 0, 1.0, 0));
  if (kind === 0) {
    // container flat
    const cm = MAT.container[(rng() * MAT.container.length) | 0];
    g.add(box(2.2, 2.0, 5.4, cm, 0, 2.2, 0));
    // corner posts
    for (const cx of [-1.05, 1.05]) for (const cz of [-2.6, 2.6])
      g.add(box(0.14, 2.1, 0.14, MAT.darkIron, cx, 2.2, cz));
  } else if (kind === 1) {
    // boxcar
    g.add(box(2.5, 2.4, 6.0, MAT.locoColors[(rng() * 4) | 0], 0, 2.4, 0));
    g.add(box(2.6, 0.25, 6.2, MAT.iron, 0, 3.7, 0));
    // sliding door
    g.add(box(0.1, 1.8, 1.6, MAT.darkIron, 1.28, 2.3, 0.4));
    g.add(box(0.1, 1.8, 1.6, MAT.darkIron, -1.28, 2.3, -0.4));
  } else {
    // tanker
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 5.2, 10), MAT.iron);
    tank.rotation.x = Math.PI / 2;
    tank.position.y = 2.4;
    tank.castShadow = true;
    g.add(tank);
    g.add(box(0.5, 0.5, 0.5, MAT.brass, 0, 3.6, 0));
    for (const bz of [-1.5, 1.5]) {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.16, 0.18, 10), MAT.darkIron);
      band.rotation.x = Math.PI / 2;
      band.position.set(0, 2.4, bz);
      g.add(band);
    }
  }
  for (const wx of [-0.9, 0.9]) {
    for (const wz of [2.2, -2.2]) {
      const w = makeWheel(0.45);
      w.position.set(wx, 0.45, wz);
      g.add(w);
      wheels.push(w);
    }
  }
  g.userData.wheels = wheels;
  return g;
}

class Train {
  constructor(sim, route) {
    this.sim = sim;
    this.route = route;               // {path, closed, stations:[{s,dwell}], cruise, accel, name}
    this.s = route.startS ?? 0;
    this.dir = 1;
    this.v = 0;
    this.state = 'cruise';            // cruise | dwell | hold
    this.dwellT = 0;
    this.nextStation = 0;
    this.steamAcc = 0;
    this.name = route.name;

    this.cars = [];
    this.wheels = [];
    const rng = sim.rng;
    const loco = buildLoco(MAT.locoColors[(rng() * 4) | 0]);
    this.scene_add(loco, 0);
    this.cars.push(loco);
    this.wheels.push(...loco.userData.wheels);
    this.loco = loco;
    const kinds = route.kind === 'freight' ? [0, 2, 1] : [1, 0];
    for (let i = 0; i < kinds.length; i++) {
      let car;
      if (route.kind === 'freight') car = buildFreightCar(kinds[i], rng);
      else car = buildPassengerCar(MAT.passenger[(rng() * 3) | 0]);
      this.scene_add(car, i + 1);
      this.cars.push(car);
      this.wheels.push(...car.userData.wheels);
    }
    this.spacing = 7.4;
    if (route.closed) this.nextStation = this.findNextStation();
  }

  scene_add(obj, _i) { this.sim.engine.scene.add(obj); }

  findNextStation() {
    const st = this.route.stations;
    let best = 0, bd = Infinity;
    for (let i = 0; i < st.length; i++) {
      let d = st[i].s - this.s;
      if (this.route.closed) d = ((d % this.route.path.length) + this.route.path.length) % this.route.path.length;
      if (d < bd && d > 0.5) { bd = d; best = i; }
    }
    return best;
  }

  update(dt) {
    const route = this.route;
    const path = route.path;
    const L = path.length;
    let vTarget = route.cruise;

    // ---- station logic ----
    if (this.state === 'dwell') {
      this.dwellT -= dt;
      vTarget = 0;
      if (this.dwellT <= 0) {
        this.state = 'cruise';
        if (route.closed) {
          this.nextStation = (this.nextStation + 1) % route.stations.length;
        } else {
          // shuttle: flip direction at ends
          this.dir *= -1;
          this.nextStation = 0;
        }
      }
    } else if (this.state === 'hold') {
      vTarget = 0;
      if (!this.holdFn || !this.holdFn()) this.state = 'cruise';
    } else {
      if (route.closed) {
        const stn = route.stations[this.nextStation];
        let d = stn.s - this.s;
        d = ((d % L) + L) % L;
        // brake profile
        const brakeD = Math.max(0, d - 1.0);
        const vBrake = Math.sqrt(2 * 4.2 * brakeD);
        vTarget = Math.min(route.cruise, vBrake);
        // capture window is wider than the brake curve's zero point, so a
        // train that stops just short of the platform still dwells there
        if (d < 1.6 && this.v < 0.5) {
          this.s = stn.s;
          this.state = 'dwell';
          this.dwellT = stn.dwell;
          this.sim.emit(`Train "${this.name}" arriving at ${stn.name}`);
          this.sim.counters.passengers += 6 + ((this.sim.rng() * 18) | 0);
          this.doorSteam();
        }
      } else {
        // shuttle: destination is far end in current direction
        const destS = this.dir > 0 ? L - 2 : 2;
        const d = (destS - this.s) * this.dir;
        const brakeD = Math.max(0, d - 1.0);
        const vBrake = Math.sqrt(2 * 4.2 * brakeD);
        vTarget = Math.min(route.cruise, vBrake);
        if (d < 1.6 && this.v < 0.5) {
          this.s = destS;
          this.state = 'dwell';
          this.dwellT = route.endDwell ?? 7;
          this.sim.counters.passengers += 4 + ((this.sim.rng() * 10) | 0);
          this.doorSteam();
        }
      }
    }

    // ---- interlocking holds (set by coordinator) ----
    if (this.holdFn && this.holdFn()) {
      if (this.state !== 'dwell') this.state = 'hold';
      vTarget = 0;
    }

    // ---- following distance on shared route ----
    if (this.followGap !== undefined && this.followGap < 30) {
      vTarget = Math.min(vTarget, Math.max(0, (this.followGap - 15) * 0.45));
    }

    // ---- integrate ----
    const accel = vTarget > this.v ? route.accel : 6.5;
    if (this.v < vTarget) this.v = Math.min(vTarget, this.v + accel * dt);
    else this.v = Math.max(vTarget, this.v - accel * dt);

    if (this.state !== 'dwell') {
      this.s += this.v * this.dir * dt;
      if (route.closed) {
        this.s = ((this.s % L) + L) % L;
      } else {
        this.s = Math.max(0.5, Math.min(L - 0.5, this.s));
      }
    }

    // ---- place cars ----
    const nCars = this.cars.length;
    for (let i = 0; i < nCars; i++) {
      let si = this.s - this.dir * i * this.spacing;
      if (route.closed) si = ((si % L) + L) % L;
      else si = Math.max(0.3, Math.min(L - 0.3, si));
      path.pointAt(si, _p);
      path.tangentAt(si, _t);
      // forward = tangent * dir; right = fwd x up; up2 = right x fwd
      _fwd.copy(_t).multiplyScalar(this.dir);
      _right.crossVectors(_fwd, UP).normalize();
      _up2.crossVectors(_right, _fwd).normalize();
      _m.makeBasis(_right, _up2, _fwd);
      _q.setFromRotationMatrix(_m);
      const car = this.cars[i];
      car.position.set(_p.x, _p.y - 0.55, _p.z);
      car.quaternion.copy(_q);
    }

    // ---- wheels + steam ----
    const spin = this.v * dt / 0.55;
    for (const w of this.wheels) w.rotation.x += spin;
    if (this.v > 0.5) {
      this.steamAcc += dt;
      const interval = 0.16 - Math.min(0.09, this.v * 0.006);
      while (this.steamAcc > interval) {
        this.steamAcc -= interval;
        this.puff();
      }
    }
    // headlight by night
    if (this.loco.userData.headlight) {
      this.loco.userData.headlight.intensity = (this.sim.state?.nightFactor ?? 0) * 60;
    }
  }

  puff() {
    const ps = this.sim.particles;
    if (!ps) return;
    const sp = this.loco.userData.steamPos;
    const p = new THREE.Vector3().copy(sp);
    this.loco.localToWorld(p);
    const back = new THREE.Vector3(0, 0, -1).applyQuaternion(this.loco.quaternion);
    ps.emit({
      pos: p,
      vel: new THREE.Vector3(
        (Math.random() - 0.5) * 0.8 - back.x * this.v * 0.25,
        1.6 + Math.random() * 1.2,
        (Math.random() - 0.5) * 0.8 - back.z * this.v * 0.25
      ),
      life: 1.4 + Math.random() * 0.9,
      size: 0.9 + Math.random() * 0.5,
      sizeEnd: 3.4 + Math.random() * 1.4,
      color: new THREE.Color(0.82, 0.82, 0.85),
      alpha: 0.4,
      gravity: 0.5,
      drag: 0.8,
    });
  }

  doorSteam() {
    const ps = this.sim.particles;
    if (!ps) return;
    for (let i = 0; i < 8; i++) {
      const car = this.cars[1 + ((Math.random() * (this.cars.length - 1)) | 0)];
      const p = car.position.clone();
      p.y += 1.2;
      ps.emit({
        pos: p,
        vel: new THREE.Vector3((Math.random() - 0.5) * 2, 0.8 + Math.random(), (Math.random() - 0.5) * 2),
        life: 0.9, size: 0.7, sizeEnd: 2.2,
        color: new THREE.Color(0.9, 0.9, 0.92), alpha: 0.35, gravity: 0.6, drag: 1.2,
      });
    }
  }

  dispose() {
    for (const c of this.cars) this.sim.engine.scene.remove(c);
  }
}

export class RailTransit {
  constructor(sim) {
    this.sim = sim;
    this.name = 'rail';
    const R = sim.rails;
    const routes = [];

    // ring: passenger loop
    routes.push({
      name: 'Civic Circuit', kind: 'passenger', path: R.ringPath, closed: true,
      cruise: 9.5, accel: 3.2, startS: 0,
      stations: [
        { s: R.stationS[0], dwell: 6, name: 'Civic Reach Station' },
        { s: R.stationS[1], dwell: 3.5, name: 'Westgate Halt' },
      ],
    });
    // freight loop: yard -> bridge -> junction -> chord A -> station -> chord B -> junction -> bridge -> yard
    const fp = sim.city.rail;
    const loopPts = buildFreightLoop(fp);
    const freightPath = new Path3(loopPts, { closed: true, step: 0.7, fillet: 4 });
    routes.push({
      name: 'Cinderbank Freight', kind: 'freight', path: freightPath, closed: true,
      cruise: 7.5, accel: 2.4, startS: 20,
      stations: [], // shuttle-like dwell at yard via endDwell logic below
    });

    this.trains = [];
    // two passenger trains on the ring, offset
    for (let i = 0; i < 2; i++) {
      const t = new Train(sim, { ...routes[0], startS: routes[0].stations[0].s + i * R.ringPath.length * 0.5 });
      this.trains.push(t);
    }
    // freight with yard dwell: implement as station at s of yard end
    const freightRoute = { ...routes[1] };
    // find yard s (start of loop is at yard)
    freightRoute.stations = [{ s: 1.0, dwell: 9, name: 'Cinderbank Freight Yard' }];
    const ft = new Train(sim, freightRoute);
    this.trains.push(ft);
    this.freight = ft;
    this.freightPath = freightPath;

    // junction s on ring + on freight path
    this.junctionS = R.junctionS;
    this.freightJunctionS = nearestSOn(freightPath, fp.junction);
    this.freightStationS = nearestSOn(freightPath, new THREE.Vector3(0, fp.railY, 40));

    // parked rolling stock on the marshalling yard stubs (guard: yard optional)
    const spots = (this.sim.city?.anchors?.parkedSpots) || [];
    this.parked = [];
    const pk = [0, 2, 1, 0, 2];
    for (let i = 0; i < spots.length; i++) {
      const car = buildFreightCar(pk[i % pk.length], this.sim.rng);
      car.position.copy(spots[i].pos);
      car.rotation.y = spots[i].yaw || 0;
      this.sim.engine.scene.add(car);
      this.parked.push(car);
    }

    // ---- yard shunter: switches a flatcar between stub tracks ----
    this.shunt = null;
    if (this.sim.city?.yard) {
      const loco = buildLoco(MAT.locoColors[1]);
      loco.scale.setScalar(0.8);
      const flat = buildFreightCar(0, this.sim.rng);
      flat.scale.setScalar(0.9);
      this.sim.engine.scene.add(loco);
      this.sim.engine.scene.add(flat);
      // [x, z, dwell at arrival]: shuttle stub 20, cross the throat,
      // shuttle stub 23, return; stays east of the parked-car spots
      this.shunt = {
        loco, flat,
        pts: [
          [-86, 20, 0], [-92, 20, 5], [-86, 20, 0], [-86, 23, 4],
          [-92, 23, 5], [-86, 23, 0], [-86, 20, 4],
        ],
        seg: 0, t: 0, dwell: 2, speed: 2.4,
      };
      this.shuntUpdate(0);
    }

    // interlocking coordinator
    this._coordT = 0;
  }

  shuntUpdate(dt) {
    const s = this.shunt;
    if (!s) return;
    if (s.dwell > 0) {
      s.dwell -= dt;
    } else {
      const a = s.pts[s.seg], b = s.pts[(s.seg + 1) % s.pts.length];
      const segLen = Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1]));
      s.t += dt * s.speed / segLen;
      if (s.t >= 1) {
        s.t = 0;
        s.seg = (s.seg + 1) % s.pts.length;
        s.dwell = s.pts[s.seg][2];
      }
    }
    const a = s.pts[s.seg], b = s.pts[(s.seg + 1) % s.pts.length];
    const x = a[0] + (b[0] - a[0]) * s.t;
    const z = a[1] + (b[1] - a[1]) * s.t;
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const len = Math.hypot(dx, dz) || 1;
    s.loco.position.set(x, 6.45, z);
    s.loco.rotation.y = Math.atan2(dx, dz);
    s.flat.position.set(x - (dx / len) * 6.4, 6.45, z - (dz / len) * 6.4);
    s.flat.rotation.y = s.loco.rotation.y;
  }

  update(dt) {
    const ring = this.trains.slice(0, 2);
    const freight = this.freight;

    // ---- following distance between the two ring trains ----
    const L = this.sim.rails.ringPath.length;
    for (const t of ring) {
      const other = ring[0] === t ? ring[1] : ring[0];
      let gap = other.s - t.s;
      gap = ((gap % L) + L) % L;
      t.followGap = gap;
      t.otherV = other.v;
    }
    // freight follow gap: n/a (single)

    // ---- junction interlocking ----
    const Lf = this.freightPath.length;
    const fj = this.freightJunctionS;
    const fSignedToJ = ((fj - freight.s) % Lf + Lf) % Lf;      // forward distance to junction
    const freightApproaching = fSignedToJ < 22 && fSignedToJ > 0.5;
    const freightInJunction = circDist(freight.s, fj, Lf) < 7;
    let ringNearJunction = false;
    for (const t of ring) {
      if (circDist(t.s, this.junctionS, L) < 16) ringNearJunction = true;
    }
    const fHold = freightApproaching && ringNearJunction;
    freight.holdFn = fHold ? (() => true) : (() => false);

    // ring trains yield at station if freight is loitering there,
    // and yield at the junction if freight is committed to crossing it
    const fs = this.freightStationS;
    const freightAtStation = circDist(freight.s, fs, Lf) < 26;
    for (const t of ring) {
      const stS = this.sim.rails.stationS[0];
      const dToSt = ((stS - t.s) % L + L) % L;
      const dToJ = ((this.junctionS - t.s) % L + L) % L;
      const holdStation = freightAtStation && dToSt < 20 && dToSt > 1;
      const holdJunction = freightInJunction && dToJ < 18 && dToJ > 0.5;
      t.holdFn = (holdStation || holdJunction) ? (() => true) : (() => false);
    }

    for (const t of this.trains) t.update(dt);
    this.shuntUpdate(dt);

    // expose for HUD/follow cameras
    this.sim.trains = this.trains.map(t => ({
      name: t.name, s: t.s, v: t.v, state: t.state,
      pos: t.cars[0].position.clone(),
      group: t.cars[0],
    }));
  }
}

function circDist(a, b, L) {
  let d = Math.abs(a - b) % L;
  return Math.min(d, L - d);
}

function nearestSOn(path, target) {
  let best = 0, bd = Infinity;
  const p = new THREE.Vector3();
  for (let s = 0; s < path.length; s += 0.5) {
    path.pointAt(s, p);
    const d = p.distanceToSquared(target);
    if (d < bd) { bd = d; best = s; }
  }
  return best;
}

function buildFreightLoop(fp) {
  const Y = fp.railY;
  const pts = [];
  // yard -> bridge (reverse of bridgePoints) -> junction
  pts.push(new THREE.Vector3(-84, Y, 26));
  for (let i = fp.bridgePoints.length - 1; i >= 0; i--) pts.push(fp.bridgePoints[i].clone());
  // chord A: junction -> station (matches city.js spurPts)
  pts.push(new THREE.Vector3(-24, Y, 28));
  pts.push(new THREE.Vector3(-12, Y, 33));
  pts.push(new THREE.Vector3(0, Y, 40));
  // chord B (offset return, plaza side): station -> back toward junction
  pts.push(new THREE.Vector3(-10.1, Y, 30.2));
  pts.push(new THREE.Vector3(-22.1, Y, 25.2));
  // junction, then bridge back to yard
  pts.push(fp.junction.clone());
  pts.push(new THREE.Vector3(-48, Y, 20));
  pts.push(new THREE.Vector3(-60, Y, 25));
  pts.push(new THREE.Vector3(-72, Y, 30));
  pts.push(new THREE.Vector3(-80, Y, 28));
  return pts;
}