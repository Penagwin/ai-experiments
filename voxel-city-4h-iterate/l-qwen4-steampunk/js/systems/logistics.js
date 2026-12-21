/**
 * Logistics & street life subsystem.
 *
 * - Gantry cranes: one animated portal crane per city.anchors.gantries entry.
 *   Looping cycle pick -> lift -> trolley/travel -> lower -> release -> return
 *   with eased motion; each completed move bumps sim.counters.cargoMoved.
 * - Elevator: platform + counterweight cycling on the lift tower face
 *   (city.anchors.elevators[0]), sometimes carrying a crate.
 * - Pedestrians: 26 voxel people walking the city.streets graph via Dijkstra
 *   paths; halved (hidden) at night (nightFactor > 0.6).
 * - Dock porters: 2 shufflers per city.docks platform walking crates back
 *   and forth on the platform while carrying a box.
 * - Delivery runners: one pair per Civic Reach dock. Each runner waits by
 *   the dock pile (sim.systems.airships.piles); when a crate is lying on the
 *   platform it is re-parented into this group, carried down a purpose-built
 *   exit ramp + steep stair to the street graph (routes voxel-probed clear of
 *   the dock railings, the (-24,-12) block, the yard stacks and the ring
 *   viaduct), walked to the warehouse door strip (z=-13, clear of the stack
 *   rows) and stacked in bounded slots. Empty pile => idle by the dock.
 *   Concurrent carries capped at 5.
 * - Cargo conveyor: static inclined belt from the warehouse door strip up to
 *   the yard gap column at x=19.5, with 8 instanced crates looping it.
 *
 * Collision notes (verified against the static city):
 * - The ring rail (radius 40, deck y=5, trains up to ~y11.6) cuts across the
 *   cargo yard's NE corner, so the yard crane's leg frames run at z=-14/-20
 *   (inside the arc) and cargo only shuttles between the 8 yard cells with
 *   dRing < 36 — cargo paths never cross the track band at train height.
 * - People stand at y=1 (top of the y=0 paving/island surface voxels).
 */
import * as THREE from 'three';

const lambert = (c) => new THREE.MeshLambertMaterial({ color: c });

// ------------------------------------------------------------------ shared materials
const MAT = {
  darkIron: lambert(0x333338),
  iron: lambert(0x4a4a52),
  brass: lambert(0xc9a24a),
  copper: lambert(0x4e8f7c),
  wood: lambert(0x5f4229),
  woodLight: lambert(0x7a5a36),
  cable: lambert(0x232327),
  container: [0xa63d2f, 0x3d6ea6, 0x4a7a46, 0xb08a3e, 0x7a4a6e, 0x9c5a30].map(lambert),
  coat: [0x6e4a3a, 0x3e5e46, 0x46587a, 0x7a3b2e, 0x55555f, 0x8a6a3e, 0x4a3a52, 0x37555e].map(lambert),
  trouser: [0x2e2e34, 0x3a3228, 0x44404a, 0x33302e].map(lambert),
  skin: [0xd8a878, 0xc08a5e, 0x9a6a48, 0x8a5f42].map(lambert),
  hat: [0x2a2a30, 0x5a3a2a, 0x3e4a3a, 0x4a3030].map(lambert),
};

// ------------------------------------------------------------------ shared geometry
const GEO = {
  leg: new THREE.BoxGeometry(0.16, 0.5, 0.16),
  body: new THREE.BoxGeometry(0.5, 0.58, 0.3),
  head: new THREE.BoxGeometry(0.3, 0.3, 0.3),
  hat: new THREE.BoxGeometry(0.38, 0.12, 0.38),
  crateSmall: new THREE.BoxGeometry(0.65, 0.65, 0.65),
  crateBig: new THREE.BoxGeometry(0.85, 0.85, 0.85),
  container: new THREE.BoxGeometry(3.6, 1.8, 1.8),
  crateMed: new THREE.BoxGeometry(1.0, 1.0, 1.0),
  // origin at the top so scale.y hangs downward
  cable: new THREE.BoxGeometry(0.05, 1, 0.05).translate(0, -0.5, 0),
  wheel: new THREE.CylinderGeometry(0.3, 0.3, 0.2, 10).rotateX(Math.PI / 2),
  sheave: new THREE.CylinderGeometry(0.32, 0.32, 0.16, 12).rotateX(Math.PI / 2),
};

const easeInOut = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
const lerp = (a, b, p) => a + (b - a) * p;

function boxMesh(w, h, d, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
}

// ------------------------------------------------------------------ people
function makePerson(rng, carry = false) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(GEO.body, MAT.coat[(rng() * MAT.coat.length) | 0]);
  body.position.y = 0.81;
  body.castShadow = true;
  const head = new THREE.Mesh(GEO.head, MAT.skin[(rng() * MAT.skin.length) | 0]);
  head.position.y = 1.25;
  const hat = new THREE.Mesh(GEO.hat, MAT.hat[(rng() * MAT.hat.length) | 0]);
  hat.position.y = 1.46;
  const trouser = MAT.trouser[(rng() * MAT.trouser.length) | 0];
  const mkLeg = (sx) => {
    const hip = new THREE.Group();
    hip.position.set(sx, 0.52, 0);
    const m = new THREE.Mesh(GEO.leg, trouser);
    m.position.y = -0.25;
    hip.add(m);
    return hip;
  };
  const legL = mkLeg(-0.13);
  const legR = mkLeg(0.13);
  g.add(body, head, hat, legL, legR);
  let crate = null;
  if (carry) {
    crate = new THREE.Mesh(GEO.crateSmall, MAT.woodLight);
    crate.position.set(0, 0.98, 0.5);
    crate.castShadow = true;
    g.add(crate);
  }
  return { group: g, legL, legR, crate };
}

/** leg swing + slight bob; eases legs back to rest when idle */
function posePerson(w, dt, moving) {
  if (moving) w.phase += dt * 8.2;
  const sw = moving ? Math.sin(w.phase) * 0.55 : 0;
  const k = Math.min(1, dt * 12);
  const p = w.p;
  p.legL.rotation.x += (sw - p.legL.rotation.x) * k;
  p.legR.rotation.x += (-sw - p.legR.rotation.x) * k;
  p.group.position.y = w.baseY + (moving ? Math.abs(Math.sin(w.phase)) * 0.05 : 0);
}

// ------------------------------------------------------------------ street graph
function dijkstra(nodes, from, to) {
  const n = nodes.length;
  const dist = new Array(n).fill(Infinity);
  const prev = new Array(n).fill(-1);
  const done = new Array(n).fill(false);
  dist[from] = 0;
  for (;;) {
    let u = -1, best = Infinity;
    for (let i = 0; i < n; i++) if (!done[i] && dist[i] < best) { best = dist[i]; u = i; }
    if (u === -1 || u === to) break;
    done[u] = true;
    for (const v of nodes[u].edges) {
      const w = Math.hypot(nodes[u].x - nodes[v].x, nodes[u].z - nodes[v].z);
      if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; }
    }
  }
  if (!isFinite(dist[to])) return null;
  const path = [];
  for (let u = to; u !== -1; u = prev[u]) path.push(u);
  path.reverse();
  return path;
}

function startWalk(sim, w, nodes) {
  let path = null;
  for (let tries = 0; tries < 5 && !path; tries++) {
    const to = (sim.rng() * nodes.length) | 0;
    if (to === w.node) continue;
    path = dijkstra(nodes, w.node, to);
  }
  if (!path || path.length < 2) { w.state = 'pause'; w.pauseT = 0.5 + sim.rng(); return; }
  w.path = path;
  w.seg = 0;
  w.segDist = 0;
  w.state = 'walk';
}

function updateWalkers(sim, walkers, dt) {
  const nodes = sim.city.streets.nodes;
  for (const w of walkers) {
    if (w.state === 'pause') {
      w.pauseT -= dt;
      posePerson(w, dt, false);
      if (w.pauseT <= 0) startWalk(sim, w, nodes);
      continue;
    }
    const path = w.path;
    const from = nodes[path[w.seg]];
    const to = nodes[path[w.seg + 1]];
    const dx = to.x - from.x, dz = to.z - from.z;
    const segLen = Math.hypot(dx, dz);
    w.segDist += 1.4 * dt;
    const f = segLen > 0 ? Math.min(1, w.segDist / segLen) : 1;
    // keep-right lane offset so oncoming walkers pass on each other's right
    const inv = segLen > 0 ? 1 / segLen : 0;
    w.p.group.position.x = from.x + dx * f + w.ox - dz * inv * 0.5;
    w.p.group.position.z = from.z + dz * f + w.oz + dx * inv * 0.5;
    w.p.group.rotation.y = Math.atan2(dx, dz);
    posePerson(w, dt, true);
    if (f >= 1) {
      w.seg++;
      w.segDist = 0;
      w.node = path[w.seg];
      // pause 1-4 s at nodes: always at the end of a path, sometimes midway
      if (w.seg >= path.length - 1 || sim.rng() < 0.28) {
        w.state = 'pause';
        w.pauseT = 1 + sim.rng() * 3;
      }
    }
  }
  // pairwise separation: nudge apart walkers closer than 0.9 units
  for (let i = 0; i < walkers.length; i++) {
    const a = walkers[i];
    if (!a.p.group.visible) continue;
    for (let j = i + 1; j < walkers.length; j++) {
      const b = walkers[j];
      if (!b.p.group.visible) continue;
      const dx = b.p.group.position.x - a.p.group.position.x;
      const dz = b.p.group.position.z - a.p.group.position.z;
      const d2 = dx * dx + dz * dz;
      if (d2 > 0.81 || d2 < 1e-6) continue;
      const d = Math.sqrt(d2);
      const push = (0.9 - d) * 0.5;
      const ux = dx / d, uz = dz / d;
      a.p.group.position.x -= ux * push;
      a.p.group.position.z -= uz * push;
      b.p.group.position.x += ux * push;
      b.p.group.position.z += uz * push;
    }
  }
}

// ------------------------------------------------------------------ gantry cranes
function probeTop(sim, x, z, groundY) {
  const vx = Math.round(x), vz = Math.round(z);
  for (let y = 30; y >= 1; y--) if (sim.world.get(vx, y, vz)) return y + 1;
  return groundY;
}

/**
 * Yard crane cargo cells: same grid city.js used for container stacks, minus
 * cells inside the ring-rail corridor (dRing > 35.5) which the crane cannot
 * reach without crossing the track.
 */
function yardPoints(sim) {
  const pts = [];
  for (let cx = 15; cx <= 27; cx += 6) {
    for (let cz = -27; cz <= -15; cz += 6) {
      if (Math.hypot(cx + 1.5, cz + 0.5) > 35.5) continue;
      pts.push({ x: cx + 2, z: cz + 1, top: probeTop(sim, cx + 1.5, cz + 0.5, 1) });
    }
  }
  return pts;
}

function buildCrane(sim, g, spec, root, supplyPile = null) {
  const groundY = g.y;
  const beamY = g.y + g.height;
  const hangY = beamY - 0.35;   // cable attach point under the beam
  const restY = beamY - 1.5;    // hook rest height
  const legH = beamY - groundY;

  const travel = new THREE.Group(); // rides along x
  for (const zF of spec.legZs) {
    for (const sx of [-1.15, 1.15]) {
      travel.add(boxMesh(0.45, legH, 0.45, MAT.darkIron, sx, groundY + legH / 2, zF));
      const wheel = new THREE.Mesh(GEO.wheel, MAT.darkIron);
      wheel.position.set(sx, groundY + 0.3, zF);
      travel.add(wheel);
    }
    travel.add(boxMesh(2.9, 0.26, 0.3, MAT.iron, 0, groundY + legH * 0.5, zF));
    travel.add(boxMesh(2.9, 0.34, 0.44, MAT.iron, 0, beamY - 0.6, zF));
  }
  const beamLen = spec.beamZ1 - spec.beamZ0;
  travel.add(boxMesh(0.7, 0.7, beamLen, MAT.iron, 0, beamY + 0.35, (spec.beamZ0 + spec.beamZ1) / 2));
  travel.add(boxMesh(0.85, 0.85, 0.22, MAT.brass, 0, beamY + 0.35, spec.beamZ0));
  travel.add(boxMesh(0.85, 0.85, 0.22, MAT.brass, 0, beamY + 0.35, spec.beamZ1));

  const trolley = new THREE.Group(); // slides along the beam (z)
  trolley.add(boxMesh(1.05, 0.42, 1.25, MAT.brass, 0, beamY - 0.12, 0));
  trolley.add(boxMesh(0.2, 0.5, 1.35, MAT.darkIron, -0.5, beamY + 0.05, 0));
  trolley.add(boxMesh(0.2, 0.5, 1.35, MAT.darkIron, 0.5, beamY + 0.05, 0));
  travel.add(trolley);

  const cable = new THREE.Mesh(GEO.cable, MAT.cable);
  travel.add(cable);
  const hookG = new THREE.Group();
  hookG.add(boxMesh(0.3, 0.34, 0.3, MAT.darkIron, 0, -0.12, 0));
  hookG.add(boxMesh(0.55, 0.1, 0.16, MAT.brass, 0, -0.34, 0));
  travel.add(hookG);

  root.add(travel);

  // dynamic cargo placed on cells (bounded; oldest removed on overflow)
  const cellTop = new Map();
  for (const pt of spec.points) cellTop.set(pt.x + ',' + pt.z, pt.top);
  const placed = [];

  const crane = {
    name: g.name,
    group: travel,
    x: spec.points[0].x,
    tz: spec.points[0].z,
    hookY: restY,
    srcPt: null,
    dstPt: null,
    steps: null,
    stepI: 0,
    stepT: 0,
    carrying: null,
    placed,
  };

  function onGrab() {
    const key = crane.srcPt.x + ',' + crane.srcPt.z;
    let mesh = null;
    // lift a previously placed container off this cell if there is one
    for (let i = placed.length - 1; i >= 0; i--) {
      if (placed[i].key === key) {
        mesh = placed[i].mesh;
        placed.splice(i, 1);
        cellTop.set(key, Math.max(crane.srcPt.top, (cellTop.get(key) ?? crane.srcPt.top) - (mesh.userData.h ?? spec.cargo.h)));
        break;
      }
    }
    if (!mesh && supplyPile && supplyPile.length) {
      // belt-discharged crate: scale the small cargo box up to yard size
      mesh = supplyPile.pop();
      const k = spec.cargo.h / 0.45;
      mesh.scale.setScalar(k);
      mesh.userData.h = 0.45 * k;
      mesh.castShadow = true;
    }
    if (!mesh) {
      mesh = new THREE.Mesh(spec.cargo.geo, spec.cargo.mats[(sim.rng() * spec.cargo.mats.length) | 0]);
      mesh.castShadow = true;
    }
    mesh.position.set(0, -0.3 - spec.cargo.h / 2, 0);
    mesh.rotation.set(0, 0, 0);
    hookG.add(mesh);
    crane.carrying = mesh;
  }

  function onRelease() {
    const mesh = crane.carrying;
    crane.carrying = null;
    if (!mesh) return;
    hookG.remove(mesh);
    const b = crane.dstPt;
    const key = b.x + ',' + b.z;
    const top = cellTop.get(key);
    const h = mesh.userData.h ?? spec.cargo.h;
    mesh.position.set(b.x, top + h / 2, b.z);
    root.add(mesh);
    cellTop.set(key, top + h);
    placed.push({ mesh, key });
    while (placed.length > 9) {
      const old = placed.shift();
      root.remove(old.mesh);
      cellTop.set(old.key, Math.max(0, (cellTop.get(old.key) ?? 0) - (old.mesh.userData.h ?? spec.cargo.h)));
    }
    sim.counters.cargoMoved++;
    if (sim.rng() < 0.35) sim.emit(spec.emit);
  }

  /** plan one full pick->move->release cycle as eased steps */
  function planNext() {
    const pts = spec.points;
    const a = pts[(sim.rng() * pts.length) | 0];
    let b = pts[(sim.rng() * pts.length) | 0];
    for (let guard = 0; b === a && guard < 10; guard++) b = pts[(sim.rng() * pts.length) | 0];
    if (b === a) b = pts[(pts.indexOf(a) + 1) % pts.length];
    crane.srcPt = a;
    crane.dstPt = b;

    const h = spec.cargo.h;
    const grabA = (cellTop.get(a.x + ',' + a.z) ?? a.top) + h + 0.3;
    const grabB = (cellTop.get(b.x + ',' + b.z) ?? b.top) + h + 0.3;
    const carryY = hangY - 2.0;
    // route order that keeps cargo off the ring track (see file header)
    const zFirst = spec.zFirstX.has(a.x);

    const steps = [];
    const state = { x: crane.x, tz: crane.tz, hookY: restY };
    const push = (dur, to, onEnd) => {
      const from = { ...state };
      Object.assign(state, to);
      steps.push({ dur, from, to: { ...state }, onEnd });
    };
    push(1.6, { x: a.x });
    push(1.2, { tz: a.z });
    push(1.2, { hookY: grabA });
    push(0.4, {}, onGrab);
    push(1.2, { hookY: carryY });
    if (zFirst) {
      push(1.2, { tz: b.z });
      push(1.6, { x: b.x });
    } else {
      push(1.6, { x: b.x });
      push(1.2, { tz: b.z });
    }
    push(1.2, { hookY: grabB });
    push(0.4, {}, onRelease);
    push(1.0, { hookY: restY });
    crane.steps = steps;
    crane.stepI = 0;
    crane.stepT = 0;
  }

  planNext();

  function update(dt) {
    const s = crane.steps[crane.stepI];
    crane.stepT += dt;
    const p = easeInOut(Math.min(1, crane.stepT / s.dur));
    crane.x = lerp(s.from.x, s.to.x, p);
    crane.tz = lerp(s.from.tz, s.to.tz, p);
    crane.hookY = lerp(s.from.hookY, s.to.hookY, p);
    if (crane.stepT >= s.dur) {
      if (s.onEnd) s.onEnd();
      crane.stepI++;
      crane.stepT = 0;
      if (crane.stepI >= crane.steps.length) {
        crane.stepI = 0;
        planNext();
      }
    }
    travel.position.x = crane.x;
    trolley.position.z = crane.tz;
    const len = Math.max(0.1, hangY - crane.hookY);
    cable.scale.y = len;
    cable.position.set(0, hangY, crane.tz);
    hookG.position.set(0, crane.hookY, crane.tz);
  }

  return { name: g.name, group: travel, update };
}

function genericCraneSpec(sim, g) {
  // fallback for any unexpected gantry anchor: span the footprint, shuttle crates
  const p1 = { x: g.x0 + (g.x1 - g.x0) * 0.3, z: g.z0 + (g.z1 - g.z0) * 0.5 };
  const p2 = { x: g.x0 + (g.x1 - g.x0) * 0.7, z: g.z0 + (g.z1 - g.z0) * 0.5 };
  p1.top = probeTop(sim, p1.x, p1.z, g.y);
  p2.top = probeTop(sim, p2.x, p2.z, g.y);
  return {
    legZs: [g.z0 + 0.9, g.z1 - 0.9],
    beamZ0: g.z0 + 0.3,
    beamZ1: g.z1 - 0.3,
    points: [p1, p2],
    cargo: { geo: GEO.crateMed, mats: [MAT.woodLight, MAT.wood], h: 1.0 },
    zFirstX: new Set(),
    emit: `Crane moved cargo at ${g.name}`,
  };
}

// ------------------------------------------------------------------ elevator
function buildElevator(sim, a, root) {
  const px = a.x - 1.15;   // platform column, outboard of the guide posts
  const cwX = a.x + 1.0;   // counterweight column, building side
  const zc = a.z;
  const beamY = a.y1 + 1.6;

  root.add(boxMesh(3.0, 0.3, 0.55, MAT.darkIron, a.x - 0.3, beamY, zc));
  for (const sx of [px, cwX]) {
    const sh = new THREE.Mesh(GEO.sheave, MAT.brass);
    sh.position.set(sx, beamY - 0.32, zc);
    root.add(sh);
  }

  const plat = new THREE.Group();
  plat.add(boxMesh(1.2, 0.24, 2.0, MAT.wood, 0, 0.12, 0));
  plat.add(boxMesh(1.24, 0.09, 0.1, MAT.darkIron, 0, 0.29, 0.95));
  plat.add(boxMesh(1.24, 0.09, 0.1, MAT.darkIron, 0, 0.29, -0.95));
  for (const rz of [-0.8, 0, 0.8]) plat.add(boxMesh(0.07, 0.75, 0.07, MAT.darkIron, -0.55, 0.6, rz));
  plat.add(boxMesh(0.09, 0.07, 1.9, MAT.brass, -0.55, 0.98, 0));
  const crate = new THREE.Mesh(GEO.crateBig, MAT.woodLight);
  crate.position.set(0.1, 0.24 + 0.425, 0);
  crate.castShadow = true;
  crate.visible = false;
  plat.add(crate);
  plat.position.set(px, a.y0, zc);
  root.add(plat);

  const cw = boxMesh(0.5, 1.4, 0.9, MAT.darkIron, cwX, a.y1, zc);
  root.add(cw);

  const cableP = new THREE.Mesh(GEO.cable, MAT.cable);
  const cableC = new THREE.Mesh(GEO.cable, MAT.cable);
  root.add(cableP, cableC);

  let platY = a.y0;
  let phase = 'wait';
  let timer = 1 + sim.rng() * 2;
  let carried = false;
  const SPEED = 4.0;

  function arrive() {
    phase = 'wait';
    timer = 2.5 + sim.rng() * 2.5;
    if (carried) {
      carried = false;
      crate.visible = false;
      sim.counters.cargoUnloaded++;
      sim.emit('Elevator delivered a crate up the tower');
    }
  }

  function update(dt) {
    if (phase === 'wait') {
      timer -= dt;
      if (timer <= 0) {
        phase = platY >= (a.y0 + a.y1) / 2 ? 'down' : 'up';
        if (phase === 'up' && sim.rng() < 0.45) {
          carried = true;
          crate.visible = true;
        }
      }
    } else {
      platY += (phase === 'up' ? 1 : -1) * SPEED * dt;
      if (platY >= a.y1) { platY = a.y1; arrive(); }
      else if (platY <= a.y0) { platY = a.y0; arrive(); }
    }
    plat.position.y = platY;
    // counterweight mirrors the platform, compressed so it stays on its rails
    const f = (a.y1 - platY) / (a.y1 - a.y0);
    cw.position.y = (a.y0 + 0.7) + f * (a.y1 - a.y0 - 1.2);
    const topY = beamY - 0.32;
    cableP.scale.y = Math.max(0.1, topY - (platY + 0.24));
    cableP.position.set(px, topY, zc);
    cableC.scale.y = Math.max(0.1, topY - (cw.position.y + 0.7));
    cableC.position.set(cwX, topY, zc);
  }

  return { name: 'elevator', update };
}

// ------------------------------------------------------------------ dock porters
function buildPorters(sim, root, perDock = 2) {
  const porters = [];
  for (const dock of sim.city.docks) {
    // the Civic Reach docks host delivery runners as well, so they keep
    // fewer shufflers; the far-island docks keep two.
    const n = perDock(dock.name) ;
    const P = dock.platform;
    const tx = P.x - 0.5, tz = P.z - 0.5; // dock tower cell origin
    const ax = dock.approach;
    // static clutter to walk around: mooring mast, platform-crane column, crates
    const obstacles = [
      { x: Math.round(tx + ax.x * 3) + 0.5, z: Math.round(tz + ax.z * 3) + 0.5 },
      { x: Math.round(tx - ax.x * 3) + 0.5, z: Math.round(tz - ax.z * 3) + 0.5 },
      { x: tx - 1, z: tz - 1 },
      { x: tx + 2, z: tz + 2.5 },
    ];
    const randPoint = () => {
      for (let i = 0; i < 40; i++) {
        const x = P.x + (sim.rng() - 0.5) * 5.4;
        const z = P.z + (sim.rng() - 0.5) * 5.4;
        if (Math.abs(x - P.x) > 2.7 || Math.abs(z - P.z) > 2.7) continue;
        let ok = true;
        for (const o of obstacles) if (Math.hypot(x - o.x, z - o.z) < 1.7) { ok = false; break; }
        if (ok) return { x, z };
      }
      return { x: P.x + 1.8, z: P.z + 1.8 };
    };
    for (let k = 0; k < n; k++) {
      const p = makePerson(sim.rng, true);
      const a = randPoint();
      let b = randPoint();
      for (let guard = 0; Math.hypot(a.x - b.x, a.z - b.z) < 2.5 && guard < 10; guard++) b = randPoint();
      const pt = {
        p,
        baseY: P.y,
        a, b,
        from: { ...a },
        to: { ...b },
        t: 0,
        state: 'walk',
        pauseT: 0,
        phase: sim.rng() * 6.28,
        speed: 1.05 + sim.rng() * 0.3,
      };
      p.group.position.set(a.x, P.y, a.z);
      root.add(p.group);
      porters.push(pt);
    }
  }
  return porters;
}

function updatePorters(sim, porters, dt) {
  for (const pt of porters) {
    if (pt.state === 'pause') {
      pt.pauseT -= dt;
      posePerson(pt, dt, false);
      if (pt.pauseT <= 0) {
        const t = pt.from;
        pt.from = pt.to;
        pt.to = t;
        pt.state = 'walk';
        pt.t = 0;
      }
      continue;
    }
    const dx = pt.to.x - pt.from.x, dz = pt.to.z - pt.from.z;
    const len = Math.hypot(dx, dz) || 1;
    pt.t += pt.speed * dt;
    const f = Math.min(1, pt.t / len);
    pt.p.group.position.x = pt.from.x + dx * f;
    pt.p.group.position.z = pt.from.z + dz * f;
    pt.p.group.rotation.y = Math.atan2(dx, dz);
    posePerson(pt, dt, true);
    if (f >= 1) {
      pt.state = 'pause';
      pt.pauseT = 0.6 + sim.rng() * 1.4;
    }
  }
}

// ------------------------------------------------------------------ delivery runners
// Warehouse door strip: cells (x, 1..3, -13) are clear (stack rows sit at
// z=-15..-14, the roof eave at y=8), so crates stack along z=-12.5.
const DOOR_SLOTS = [
  [20.6, -12.5], [21.4, -12.5], [22.2, -12.5],
  [23.0, -12.5], [23.8, -12.5], [24.6, -12.5],
];
// ground waypoints from street node (18,-18) to the door strip (voxel-probed).
const DOOR_WPS = [[19.5, -16], [19.6, -12.9], [20.5, -12.7]];
const DOOR_NODE = [18, -18];

function findNodeIndex(nodes, x, z) {
  for (let i = 0; i < nodes.length; i++) if (nodes[i].x === x && nodes[i].z === z) return i;
  return -1;
}

/** steep voxel stair from `top` down to `bottom` (world coords) */
function buildStair(root, top, bottom) {
  const dx = bottom[0] - top[0], dz = bottom[2] - top[2];
  const run = Math.hypot(dx, dz), drop = top[1] - bottom[1];
  const g = new THREE.Group();
  g.position.set(top[0], top[1], top[2]);
  g.rotation.y = Math.atan2(dx, dz);
  const n = Math.max(8, Math.round(drop / 0.85));
  const rise = drop / n, tread = run / n;
  for (let k = 0; k < n; k++) {
    g.add(boxMesh(1.2, 0.14, Math.max(0.3, tread * 0.8), MAT.wood, 0, -rise * (k + 1), tread * (k + 0.5)));
  }
  const slope = Math.hypot(run, drop), ang = Math.atan2(drop, run);
  for (const sx of [-0.65, 0.65]) {
    const s = boxMesh(0.1, 0.22, slope, MAT.darkIron, sx, -drop / 2 - 0.12, run / 2);
    s.rotation.x = ang;
    g.add(s);
  }
  root.add(g);
}

/** short wedge ramp from platform floor up over the dock railing */
function buildRamp(root, from, to) {
  const dx = to[0] - from[0], dz = to[2] - from[2], dy = to[1] - from[1];
  const horiz = Math.hypot(dx, dz), ang = Math.atan2(dy, horiz);
  const m = boxMesh(1.4, 0.14, Math.hypot(horiz, dy), MAT.woodLight,
    (from[0] + to[0]) / 2, (from[1] + to[1]) / 2 - 0.07, (from[2] + to[2]) / 2);
  if (Math.abs(dx) > Math.abs(dz)) m.rotation.z = ang;
  else m.rotation.x = ang;
  root.add(m);
}

function buildExitStructure(root, spec) {
  buildRamp(root, spec.exit[0], spec.exit[1]);
  root.add(boxMesh(spec.landing[0], spec.landing[1], spec.landing[2], MAT.woodLight, ...spec.landingC));
  buildStair(root, spec.stairTop, spec.stairBottom);
}

/**
 * Runners: idle by the dock until the airship pile holds a crate, then carry
 * it down the exit ramp/stair, across the street graph to the warehouse door
 * and back. Paths are polylines of [x,y,z] waypoints; the graph leg uses the
 * same Dijkstra the pedestrians use.
 */
function buildRunners(sim, root, nodes, doorQ) {
  const specs = [
    {
      dock: 'Civic Reach West Dock',
      idle: [-22.6, 15, -23.6],
      // ramp base -> ramp top -> stair top -> stair foot (street node)
      exit: [[-21.2, 15, -22.5], [-20.0, 16.32, -22.5], [-18.6, 16.32, -22.5], [-18, 1, -18]],
      stairTop: [-18.6, 16.32, -22.5],
      stairBottom: [-18, 1, -18],
      landing: [1.5, 0.14, 1.4],
      landingC: [-19.3, 16.25, -22.5],
    },
    {
      dock: 'Civic Reach East Dock',
      idle: [34.2, 15, -10.6],
      exit: [[35.5, 15, -10.0], [35.5, 16.32, -10.9], [35.5, 16.32, -12.9], [18, 1, -18]],
      stairTop: [35.5, 16.32, -12.9],
      stairBottom: [18, 1, -18],
      landing: [1.4, 0.14, 2.2],
      landingC: [35.5, 16.25, -11.9],
    },
  ];

  const doorNode = findNodeIndex(nodes, DOOR_NODE[0], DOOR_NODE[1]);
  const placed = [];
  let dropI = 0;
  let carrying = 0;
  const runners = [];

  for (const spec of specs) {
    buildExitStructure(root, spec);
    for (let k = 0; k < 2; k++) {
      const p = makePerson(sim.rng);
      p.group.position.set(spec.idle[0] + (k ? 0.9 : 0), spec.idle[1], spec.idle[2] + (k ? 0 : 0.9));
      root.add(p.group);
      runners.push({
        p, spec,
        state: 'idle',
        pauseT: 0.5 + sim.rng() * 2,
        pts: null, seg: 0, segD: 0,
        crate: null,
        baseY: spec.idle[1],
        phase: sim.rng() * 6.28,
        speed: 1.15,
      });
    }
  }

  function startPts(r, pts) {
    r.pts = pts;
    r.seg = 0;
    r.segD = 0;
  }

  function updateRunner(r, dt) {
    const piles = sim.systems?.airships?.piles;
    switch (r.state) {
      case 'idle': {
        posePerson(r, dt, false);
        r.pauseT -= dt;
        if (r.pauseT > 0) break;
        const pile = piles?.get(r.spec.dock);
        if (!pile || !pile.length || carrying >= 5) { r.pauseT = 1 + sim.rng(); break; }
        const crate = pile[pile.length - 1];
        pile.pop();
        root.attach(crate);          // keep world transform out of the airship scene graph
        r.p.group.attach(crate);
        crate.position.set(0, 1.05, 0.52);
        crate.rotation.set(0, 0, 0);
        crate.scale.setScalar(0.4);
        r.crate = crate;
        carrying++;
        // full outbound route: exit ramp/stair, street graph, door strip
        const home = findNodeIndex(nodes, r.spec.stairBottom[0], r.spec.stairBottom[2]);
        const graph = home === doorNode ? [] : (dijkstra(nodes, home, doorNode) || [home, doorNode]);
        const pts = r.spec.exit.map((q) => [...q]);
        for (let i = 1; i < graph.length; i++) pts.push([nodes[graph[i]].x, 1, nodes[graph[i]].z]);
        for (const w of DOOR_WPS) pts.push([w[0], 1, w[1]]);
        const slot = DOOR_SLOTS[dropI % DOOR_SLOTS.length];
        pts.push([slot[0] - 0.8, 1, -12.55]);
        r.slot = slot;
        startPts(r, pts);
        r.state = 'out';
        break;
      }
      case 'out':
      case 'back': {
        const a = r.pts[r.seg], b = r.pts[r.seg + 1];
        const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
        const len = Math.hypot(dx, dy, dz) || 1;
        r.segD += r.speed * dt;
        const f = Math.min(1, r.segD / len);
        r.baseY = a[1] + dy * f;
        r.p.group.position.set(a[0] + dx * f, r.baseY, a[2] + dz * f);
        r.p.group.rotation.y = Math.atan2(dx, dz);
        posePerson(r, dt, true);
        if (f >= 1) {
          r.seg++;
          r.segD = 0;
          if (r.seg >= r.pts.length - 1) {
            if (r.state === 'out') {
              r.state = 'drop';
              r.pauseT = 0.7;
            } else {
              r.state = 'idle';
              // rest at the dock after a delivery run so piles linger long
              // enough for a moored airship to load one before departing
              r.pauseT = 18 + sim.rng() * 18;
            }
          }
        }
        break;
      }
      case 'drop': {
        posePerson(r, dt, false);
        r.pauseT -= dt;
        if (r.pauseT > 0) break;
        const crate = r.crate;
        r.crate = null;
        carrying--;
        if (crate) {
          root.attach(crate);
          crate.scale.setScalar(0.4);
          crate.rotation.set(0, (sim.rng() - 0.5) * 0.4, 0);
          crate.position.set(r.slot[0], 1.26, r.slot[1]);
          placed.push({ mesh: crate });
          doorQ.push(crate);   // belt pickup for the conveyor
          while (placed.length > 8) root.remove(placed.shift().mesh);
          sim.counters.cargoMoved++;
          sim.emit(`Porter delivered crate from ${r.spec.dock} to the warehouse door`);
        }
        // return route: door strip back to the stair foot, graph, up the stair
        const foot = findNodeIndex(nodes, r.spec.stairBottom[0], r.spec.stairBottom[2]);
        const graph = foot === doorNode ? [] : (dijkstra(nodes, doorNode, foot) || [doorNode, foot]);
        const pts = [[r.slot[0] - 0.8, 1, -12.55]];
        for (let i = DOOR_WPS.length - 1; i >= 0; i--) pts.push([DOOR_WPS[i][0], 1, DOOR_WPS[i][1]]);
        if (graph.length) {
          for (let i = graph.length - 1; i >= 0; i--) pts.push([nodes[graph[i]].x, 1, nodes[graph[i]].z]);
        } else {
          pts.push([r.spec.stairBottom[0], 1, r.spec.stairBottom[2]]);
        }
        for (let i = r.spec.exit.length - 2; i >= 0; i--) pts.push([...r.spec.exit[i]]);
        pts.push([...r.spec.idle]);
        startPts(r, pts);
        r.state = 'back';
        break;
      }
    }
  }

  return { runners, update: updateRunner };
}

// ------------------------------------------------------------------ cargo conveyor
/**
 * Static belt from the warehouse door strip (above the clear z=-13 cells)
 * west to the yard gap column x=19.5, then inclined up over the yard stacks.
 * Route avoids the stack rows (z=-15..-14), the ring viaduct mass at x>=22
 * and the crane leg sweep (x 15.8..24.2 at z=-14/-20).
 */
function buildConveyor(sim, root, doorQ, supply) {
  const A = new THREE.Vector3(21.8, 3.4, -12.55);
  const B = new THREE.Vector3(19.6, 3.4, -12.55);
  const C = new THREE.Vector3(19.6, 7.2, -20.6);
  const slopeAng = Math.atan2(C.y - B.y, B.z - C.z);
  const slopeLen = B.distanceTo(C);

  // side rails
  for (const sz of [-0.32, 0.32]) {
    root.add(boxMesh(A.distanceTo(B) + 0.3, 0.1, 0.08, MAT.darkIron,
      (A.x + B.x) / 2, A.y - 0.08, A.z + sz));
  }
  for (const sx of [-0.32, 0.32]) {
    const r = boxMesh(0.08, 0.1, slopeLen + 0.3, MAT.darkIron,
      B.x + sx, (B.y + C.y) / 2 - 0.08, (B.z + C.z) / 2);
    r.rotation.x = slopeAng;
    root.add(r);
  }
  // sleepers + support posts + end hopper
  const sleepers = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.08, 0.9), MAT.wood, 14);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const v = new THREE.Vector3();
  let si = 0;
  for (let i = 0; i < 4; i++) {
    v.set(B.x + 0.3 + i * 0.6, A.y - 0.16, A.z);
    m4.makeRotationY(0).setPosition(v);
    sleepers.setMatrixAt(si++, m4);
  }
  for (let i = 0; i < 10; i++) {
    const f = (i + 0.5) / 10;
    v.set(B.x, B.y + (C.y - B.y) * f - 0.16, B.z + (C.z - B.z) * f);
    e.set(slopeAng, 0, 0);
    q.setFromEuler(e);
    m4.compose(v, q, new THREE.Vector3(1, 1, 1));
    sleepers.setMatrixAt(si++, m4);
  }
  sleepers.castShadow = true;
  root.add(sleepers);
  for (const [px, pz, top] of [[21.8, -12.55, 3.2], [19.6, -12.55, 3.2], [19.6, -16.5, 5.2], [19.6, -20.6, 7.0]]) {
    root.add(boxMesh(0.16, top - 1, 0.16, MAT.darkIron, px, (1 + top) / 2, pz));
  }
  root.add(boxMesh(0.9, 0.5, 0.9, MAT.iron, C.x, C.y + 0.35, C.z - 0.35));

  // discrete crates: door queue -> belt -> supply pile for the yard crane
  const l1 = A.distanceTo(B), total = l1 + slopeLen;
  const items = [];
  const SPOTS = [];
  const g0 = sim.city.anchors.gantries?.[0];
  if (g0) {
    for (let i = 0; i < 6; i++) {
      SPOTS.push([g0.x + 1.7 + (i % 3) * 0.7, g0.y + 0.23, g0.z + 2.3 + Math.floor(i / 3) * 0.7]);
    }
  }
  let idleT = 0;

  function update(dt) {
    if (items.length < 3 && doorQ.length) {
      const mesh = doorQ.shift();
      root.attach(mesh);
      items.push({ mesh, mode: 'rise', t: 0, s: 0, from: mesh.position.clone(), spot: null });
    } else if (items.length === 0) {
      idleT += dt;
      if (idleT > 12 && supply.length < 6) {
        // yard backlog keeps the belt alive between deliveries
        idleT = 0;
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.45, 0.5), MAT.woodLight);
        mesh.castShadow = true;
        mesh.position.set(20.4 + sim.rng() * 1.2, 1.26, -12.55);
        root.add(mesh);
        items.push({ mesh, mode: 'rise', t: 0, s: 0, from: mesh.position.clone(), spot: null });
      }
    } else {
      idleT = 0;
    }
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      if (it.mode === 'rise') {
        it.t += dt * 2.2;
        const f = Math.min(1, it.t);
        it.mesh.position.set(
          it.from.x + (A.x - it.from.x) * f,
          it.from.y + (A.y + 0.3 - it.from.y) * f,
          it.from.z + (A.z - it.from.z) * f);
        if (f >= 1) { it.mode = 'ride'; it.s = 0; }
      } else if (it.mode === 'ride') {
        it.s += dt * 0.9;
        if (it.s < l1) {
          it.mesh.position.set(A.x + (B.x - A.x) * (it.s / l1), A.y + 0.3, A.z);
        } else if (it.s < total) {
          const f = (it.s - l1) / slopeLen;
          it.mesh.position.set(B.x, B.y + (C.y - B.y) * f + 0.3, B.z + (C.z - B.z) * f);
        } else if (supply.length >= 6) {
          it.mode = 'wait';
        } else {
          it.mode = 'fall';
          it.t = 0;
          it.spot = SPOTS.length
            ? SPOTS[supply.length % SPOTS.length]
            : [C.x, 1.23, C.z - 1];
          it.from = it.mesh.position.clone();
        }
      } else if (it.mode === 'wait') {
        if (supply.length < 6) {
          it.mode = 'fall';
          it.t = 0;
          it.spot = SPOTS.length
            ? SPOTS[supply.length % SPOTS.length]
            : [C.x, 1.23, C.z - 1];
          it.from = it.mesh.position.clone();
        }
      } else if (it.mode === 'fall') {
        it.t += dt * 2.4;
        const f = Math.min(1, it.t);
        it.mesh.position.set(
          it.from.x + (it.spot[0] - it.from.x) * f,
          it.from.y + (it.spot[1] - it.from.y) * f,
          it.from.z + (it.spot[2] - it.from.z) * f);
        if (f >= 1) {
          it.mesh.position.set(it.spot[0], it.spot[1], it.spot[2]);
          supply.push(it.mesh);
          items.splice(i, 1);
        }
      }
    }
  }

  return { update, items, supply };
}

// ------------------------------------------------------------------ module
export function createLogistics(sim) {
  const root = new THREE.Group();
  sim.engine.scene.add(root);

  const gantries = sim.city.anchors.gantries || [];
  const doorQ = [];  // crates placed at warehouse doors, awaiting belt pickup
  const supply = []; // belt-discharged crates waiting for the yard crane grab
  const specs = [
    {
      // Yard Crane: leg frames run inside the ring-rail arc; beam cantilevers
      // over the z=-26 container row. Travel clamped to keep legs clear of the
      // track deck (d < 37). Cargo shuttles only between the 8 inner cells.
      legZs: [-14, -20],
      beamZ0: -28.5,
      beamZ1: -12.6,
      points: yardPoints(sim),
      cargo: { geo: GEO.container, mats: MAT.container, h: 1.8 },
      zFirstX: new Set([17, 23]),
      emit: 'Crane moved container at YARD',
    },
    {
      // Yard Gantry (shipyard slipway): legs clear of the shed (x<98), the deck
      // and the parked airship; crates move in the gaps between the rib frames.
      legZs: [-58.6, -67.2],
      beamZ0: -68,
      beamZ1: -57.8,
      points: [
        { x: 99.5, z: -61, top: 10 },
        { x: 105.5, z: -65, top: 10 },
      ],
      cargo: { geo: GEO.crateMed, mats: [MAT.woodLight, MAT.wood], h: 1.0 },
      zFirstX: new Set(),
      emit: 'Crane moved airship parts at SLIPWAY',
    },
  ];
  const cranes = gantries.map((g, i) => buildCrane(sim, g, specs[i] || genericCraneSpec(sim, g), root, i === 0 ? supply : null));

  const elevAnchor = (sim.city.anchors.elevators || [])[0];
  const elevator = elevAnchor ? buildElevator(sim, elevAnchor, root) : null;

  // pedestrians on the street graph
  const nodes = sim.city.streets.nodes;
  const walkers = [];
  for (let i = 0; i < 40; i++) {
    const p = makePerson(sim.rng);
    const n0 = (sim.rng() * nodes.length) | 0;
    const w = {
      p,
      baseY: 1,
      ox: (sim.rng() - 0.5) * 1.0,
      oz: (sim.rng() - 0.5) * 1.0,
      node: n0,
      path: null,
      seg: 0,
      segDist: 0,
      state: 'pause',
      pauseT: sim.rng() * 2.5,
      phase: sim.rng() * 6.28,
    };
    p.group.position.set(nodes[n0].x + w.ox, w.baseY, nodes[n0].z + w.oz);
    root.add(p.group);
    walkers.push(w);
  }

  const porters = buildPorters(sim, root, (name) => (name.startsWith('Civic Reach') ? 1 : 2));
  const runnerSys = buildRunners(sim, root, nodes, doorQ);
  const conveyor = buildConveyor(sim, root, doorQ, supply);

  let nightThin = false;

  return {
    name: 'logistics',
    walkers,
    conveyor,
    list: [
      ...cranes.map((c) => ({ name: c.name, pos: c.group.position })),
      ...runnerSys.runners.map((r) => ({ name: 'porter', pos: r.p.group.position })),
    ],
    update(dt, t) {
      void t;
      for (const c of cranes) c.update(dt);
      if (elevator) elevator.update(dt);
      // night: halve the crowd
      const night = sim.state.nightFactor > 0.6;
      if (night !== nightThin) {
        nightThin = night;
        for (let i = 0; i < walkers.length; i++) {
          walkers[i].p.group.visible = !(night && i % 2 === 1);
        }
      }
      updateWalkers(sim, walkers, dt);
      updatePorters(sim, porters, dt);
      for (const r of runnerSys.runners) runnerSys.update(r, dt);
      conveyor.update(dt);
    },
  };
}