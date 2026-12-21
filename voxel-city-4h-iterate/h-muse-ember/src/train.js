// Train loop, station and articulated 5-car train.
// Coordinates: y up, x east, z south. Track loop is CCW (seen from above
// with x east / z south): south straight eastbound, then east side northbound.
import * as THREE from 'three';
import {
  box, cyl, glowSprite, getGlowTexture, canvasTexture, VoxelBatch, stdMat,
  clamp, smoothstep, angleDelta,
} from './util.js';

export const PATH_HALF = 40;
export const CORNER_R = 18;
export const TRACK_Y = 16;
export const RAIL_TOP_Y = 16.43;

const UP = new THREE.Vector3(0, 1, 0);
const CRUISE = 15;
const CAR_W = 2.9;
const FLOOR_Y = RAIL_TOP_Y + 0.55; // car-group local floor offset is 0.55 (origin at rail top)
const CRUISE2 = 13.5; // train 2 cruise (slightly slower than train 1's 15, so it settles into following)
const DWELL2_TIME = 5.0; // train 2 station dwell seconds

function yawOf(tangent) {
  return Math.atan2(tangent.x, tangent.z);
}

// Cylinder stretched between two local points (pantograph arms).
function linkBetween(a, b, r, mat) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 6), mat);
  m.position.copy(a).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(UP, dir.normalize());
  m.castShadow = false;
  return m;
}

export function createTrainSystem() {
  const group = new THREE.Group();
  group.name = 'trainSystem';

  // ---------------------------------------------------------------- path
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const path = new THREE.CurvePath();
  path.add(new THREE.LineCurve3(V(-22, 16, 40), V(22, 16, 40))); // south, eastbound
  path.add(new THREE.QuadraticBezierCurve3(V(22, 16, 40), V(40, 16, 40), V(40, 16, 22))); // SE
  path.add(new THREE.LineCurve3(V(40, 16, 22), V(40, 16, -22))); // east, northbound
  path.add(new THREE.QuadraticBezierCurve3(V(40, 16, -22), V(40, 16, -40), V(22, 16, -40))); // NE
  path.add(new THREE.LineCurve3(V(22, 16, -40), V(-22, 16, -40))); // north, westbound (tunnel)
  path.add(new THREE.QuadraticBezierCurve3(V(-22, 16, -40), V(-40, 16, -40), V(-40, 16, -22))); // NW
  path.add(new THREE.LineCurve3(V(-40, 16, -22), V(-40, 16, 22))); // west, southbound
  path.add(new THREE.QuadraticBezierCurve3(V(-40, 16, 22), V(-40, 16, 40), V(-22, 16, 40))); // SW

  const pathLength = path.getLength();

  // STOP_ARC: arc where the loco centre passes (17.5, 16, 40) on the south straight,
  // so more of the train aligns with the lengthened x[-20, 20] platform at the stop.
  let stopArc = 0;
  {
    const target = V(17.5, 16, 40);
    let best = Infinity;
    const p = new THREE.Vector3();
    for (let i = 0; i < 2000; i++) {
      const u = i / 2000;
      path.getPointAt(u, p);
      const d = p.distanceToSquared(target);
      if (d < best) { best = d; stopArc = u * pathLength; }
    }
  }

  const wrapArc = (s) => ((s % pathLength) + pathLength) % pathLength;
  const wrapDelta = (d) => ((d % pathLength) + pathLength) % pathLength; // forward distance 0..L
  function pointAtArc(s, out = new THREE.Vector3()) {
    return path.getPointAt(wrapArc(s) / pathLength, out);
  }
  function tangentAtArc(s, out = new THREE.Vector3()) {
    const a = pointAtArc(s + 0.6, new THREE.Vector3());
    const b = pointAtArc(s - 0.6, new THREE.Vector3());
    return out.subVectors(a, b).normalize();
  }
  // Basis with local +Z along travel, +X to one side, +Y up.
  function basisAt(s, outQuat = new THREE.Quaternion()) {
    const t = tangentAtArc(s, new THREE.Vector3());
    t.y = 0; t.normalize();
    const x = new THREE.Vector3().crossVectors(UP, t).normalize();
    const y = new THREE.Vector3().crossVectors(t, x).normalize();
    const m = new THREE.Matrix4().makeBasis(x, y, t);
    return outQuat.setFromRotationMatrix(m);
  }

  // ---------------------------------------------------------------- track
  const trackGroup = new THREE.Group();
  trackGroup.name = 'track';
  group.add(trackGroup);

  // Ties: instanced every 1.15u, centred y16.12 (sit on deck top 15.95 + ~0.08).
  {
    const count = Math.floor(pathLength / 1.15);
    const geo = new THREE.BoxGeometry(0.55, 0.18, 3.1);
    const mat = stdMat(0x4a3521, { rough: 0.95 });
    const ties = new THREE.InstancedMesh(geo, mat, count);
    const m4 = new THREE.Matrix4();
    const p = new THREE.Vector3(), t = new THREE.Vector3();
    const xa = new THREE.Vector3(), ya = new THREE.Vector3(), za = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      const s = i * 1.15;
      pointAtArc(s, p); p.y = 16.12;
      tangentAtArc(s, t); t.y = 0; t.normalize();
      xa.copy(t); // local X (0.55 side) along the track
      za.crossVectors(UP, xa).negate().normalize(); // local Z (3.1 side) across; basis below flips to right-handed
      // Right-handed basis: x = tangent, y = up, z = x cross y.
      ya.set(0, 1, 0);
      za.crossVectors(xa, ya).normalize();
      m4.makeBasis(xa, ya, za); m4.setPosition(p);
      ties.setMatrixAt(i, m4);
    }
    ties.instanceMatrix.needsUpdate = true;
    ties.receiveShadow = true;
    ties.castShadow = false;
    ties.frustumCulled = false;
    trackGroup.add(ties);
  }

  // Deck ribbon (width 4.6 at y15.95) + darker fascia strips (15.95 -> 15.3).
  {
    const N = 320;
    const halfW = 2.3;
    const positions = [];
    const indices = [];
    const left = [], right = [];
    const p = new THREE.Vector3(), t = new THREE.Vector3(), lat = new THREE.Vector3();
    for (let i = 0; i < N; i++) {
      const s = (i / N) * pathLength;
      pointAtArc(s, p);
      tangentAtArc(s, t); t.y = 0; t.normalize();
      lat.crossVectors(UP, t).normalize();
      left.push(new THREE.Vector3(p.x + lat.x * halfW, 15.95, p.z + lat.z * halfW));
      right.push(new THREE.Vector3(p.x - lat.x * halfW, 15.95, p.z - lat.z * halfW));
    }
    // Deck top. Left is +lateral (up x tangent); winding chosen for +Y normals.
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      // verts: 2i = left_i, 2i+1 = right_i
      positions.push(left[i].x, left[i].y, left[i].z, right[i].x, right[i].y, right[i].z);
    }
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      const a = 2 * i, b = 2 * i + 1, c = 2 * j + 1, d = 2 * j;
      indices.push(a, b, c, a, c, d);
    }
    const deckGeo = new THREE.BufferGeometry();
    deckGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    deckGeo.setIndex(indices);
    deckGeo.computeVertexNormals();
    const deckMat = new THREE.MeshStandardMaterial({
      color: 0x8d9299, roughness: 0.95, metalness: 0, side: THREE.DoubleSide,
    });
    const deck = new THREE.Mesh(deckGeo, deckMat);
    deck.receiveShadow = true;
    trackGroup.add(deck);

    // Fascia: vertical strips at both edges.
    const fPos = [], fIdx = [];
    let base = 0;
    for (const sidePts of [left, right]) {
      for (let i = 0; i < N; i++) {
        const pt = sidePts[i];
        fPos.push(pt.x, 15.95, pt.z, pt.x, 15.3, pt.z);
      }
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N;
        const a = base + 2 * i, b = base + 2 * i + 1, c = base + 2 * j + 1, d = base + 2 * j;
        fIdx.push(a, b, c, a, c, d);
      }
      base += 2 * N;
    }
    const fGeo = new THREE.BufferGeometry();
    fGeo.setAttribute('position', new THREE.Float32BufferAttribute(fPos, 3));
    fGeo.setIndex(fIdx);
    fGeo.computeVertexNormals();
    const fasciaMat = new THREE.MeshStandardMaterial({
      color: 0x5d646c, roughness: 0.95, metalness: 0, side: THREE.DoubleSide,
    });
    const fascia = new THREE.Mesh(fGeo, fasciaMat);
    fascia.receiveShadow = true;
    trackGroup.add(fascia);
  }

  // Rails: offset curves +/-0.95, CatmullRom closed, tubes r0.09, centre y16.34.
  {
    const railMat = stdMat(0x9aa0a6, { rough: 0.35, metal: 0.8 });
    for (const sign of [1, -1]) {
      const pts = [];
      const p = new THREE.Vector3(), t = new THREE.Vector3(), lat = new THREE.Vector3();
      for (let i = 0; i < 320; i++) {
        const s = (i / 320) * pathLength;
        pointAtArc(s, p);
        tangentAtArc(s, t); t.y = 0; t.normalize();
        lat.crossVectors(UP, t).normalize();
        pts.push(new THREE.Vector3(p.x + lat.x * 0.95 * sign, 16.34, p.z + lat.z * 0.95 * sign));
      }
      const curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5);
      const geo = new THREE.TubeGeometry(curve, 360, 0.09, 6, true);
      const rail = new THREE.Mesh(geo, railMat);
      rail.castShadow = false;
      rail.receiveShadow = true;
      trackGroup.add(rail);
    }
  }

  // Pillars: stepped taper piers every ~9u (skip the north tunnel straight),
  // from deck underside (y15.3) down to ground y0. Collected in a VoxelBatch.
  {
    const batch = new VoxelBatch(new THREE.MeshStandardMaterial({
      color: 0xffffff, roughness: 0.9, metalness: 0,
    }));
    const p = new THREE.Vector3(), t = new THREE.Vector3();
    // [centreY, height, sx(across), sz(along), color]
    const segs = [
      [3.0, 5.0, 2.0, 1.6, 0x9aa0a6],
      [7.5, 4.0, 1.7, 1.35, 0x9399a1],
      [11.0, 3.0, 1.5, 1.18, 0x9aa0a6],
      [13.6, 2.2, 1.36, 1.05, 0x8b9199],
    ];
    for (let s = 4.5; s < pathLength; s += 9) {
      pointAtArc(s, p);
      // Skip pillars in the tunnel stretch of the north straight.
      if (p.z < -39 && p.x >= -17 && p.x <= 17) continue;
      tangentAtArc(s, t);
      const ry = yawOf(t);
      // Footing pad.
      batch.add(p.x, 0.25, p.z, 2.4, 0.5, 2.4, 0x7d838b, ry);
      for (const [cy, h, sx, sz, col] of segs) {
        batch.add(p.x, cy, p.z, sx, h, sz, col, ry);
      }
      // Cross-head beam under the deck (top ~15.3).
      batch.add(p.x, 15.0, p.z, 3.8, 0.6, 1.3, 0x848b94, ry);
    }
    trackGroup.add(batch.build());
  }

  // ---------------------------------------------------------------- station
  const stationHalfEnd = 20;
  const stationGroup = new THREE.Group();
  stationGroup.name = 'station';
  group.add(stationGroup);
  const lampSpriteMats = [];

  // Sky-facing canvas textures -------------------------------------------------
  function signTexture(main, sub) {
    return canvasTexture(1024, 192, (ctx, c) => {
      ctx.fillStyle = '#123b4a'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = '#ff8c42'; ctx.fillRect(0, c.height - 18, c.width, 18);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = 'bold 84px system-ui, sans-serif';
      ctx.fillText(main, c.width / 2, sub ? c.height / 2 - 22 : c.height / 2);
      if (sub) {
        ctx.font = '44px system-ui, sans-serif';
        ctx.fillStyle = '#bfe9f2';
        ctx.fillText(sub, c.width / 2, c.height / 2 + 52);
      }
    });
  }

  // Platform slab: x[-20,20] z[35.6,38.2], top y16.9. ------------------------------------------------------------------
  {
    const slab = box(40, 1.0, 2.6, 0x9aa0a6, { x: 0, y: 16.4, z: 36.9, rough: 0.95 });
    stationGroup.add(slab);
    // Yellow edge strip near the track edge.
    const strip = box(40, 0.06, 0.35, 0xf2c230, { x: 0, y: 16.93, z: 38.0, rough: 0.7, cast: false });
    stationGroup.add(strip);
    // Slim supports down to the island ground.
    for (const x of [-16, -8, 0, 8, 16]) {
      stationGroup.add(box(0.7, 15.9, 0.7, 0x848b94, { x, y: 7.95, z: 36.9, rough: 0.95 }));
    }
  }

  // Canopy over the platform only: x[-20,20], roof y~19.8, z[35.2,38.4], columns at z36.0 every ~6.6.
  {
    const roof = box(40, 0.35, 3.2, 0xd7dde2, { x: 0, y: 19.8, z: 36.8, rough: 0.7 });
    stationGroup.add(roof);
    // Fascia accent stripe along the south (track) edge.
    stationGroup.add(box(40, 0.5, 0.12, 0xff8c42, { x: 0, y: 19.62, z: 38.36, cast: false }));
    // Fascia on the north edge too.
    stationGroup.add(box(40, 0.5, 0.12, 0x128a94, { x: 0, y: 19.62, z: 35.24, cast: false }));
    // Columns every ~6.6 across the lengthened canopy x[-20, 20].
    for (const x of [-19.8, -13.2, -6.6, 0, 6.6, 13.2, 19.8]) {
      stationGroup.add(box(0.32, 2.73, 0.32, 0x3d4a54, { x, y: 18.27, z: 36.0, rough: 0.6, metal: 0.4 }));
    }
  }

  // Back wall at z35.4 with warm glowing window grids, main sign mounted above/over them.
  const stationWindowMat = new THREE.MeshBasicMaterial({ color: 0xffd9a0 });
  {
    stationGroup.add(box(40, 2.73, 0.25, 0xb9bfc6, { x: 0, y: 18.27, z: 35.4, rough: 0.9 }));
    // Per bay: a 2 cols x 2 rows grid of smaller warm panes (~1.3 wide x 1.1 high)
    // with dark mullion boxes in the gaps between panes.
    const mullionMat = stdMat(0x22303a, { rough: 0.6, metal: 0.3 });
    for (let i = 0; i < 8; i++) {
      const bayX = -16.1 + i * 4.6;
      for (const dx of [-0.75, 0.75]) {
        for (const dy of [-0.65, 0.65]) {
          stationGroup.add(box(1.3, 1.1, 0.08, 0xffd9a0, {
            x: bayX + dx, y: 18.27 + dy, z: 35.57, mat: stationWindowMat, cast: false,
          }));
        }
      }
      stationGroup.add(box(0.2, 2.4, 0.1, 0x22303a, { x: bayX, y: 18.27, z: 35.58, mat: mullionMat, cast: false }));
      stationGroup.add(box(2.8, 0.2, 0.1, 0x22303a, { x: bayX, y: 18.27, z: 35.58, mat: mullionMat, cast: false }));
    }
    const mainTex = signTexture('SKY CENTRAL', 'PLATFORM 1 · CLOUD LINE');
    const mainSign = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 0.9),
      new THREE.MeshBasicMaterial({ map: mainTex }),
    );
    // Mounted just in front of the window grid so the sign stays legible over the upper panes.
    mainSign.position.set(0, 19.18, 35.67);
    stationGroup.add(mainSign);
  }

  // Hanging sign under the canopy, double-sided.
  {
    const hangTex = signTexture('SKY CENTRAL', null);
    const hangMat = new THREE.MeshBasicMaterial({ map: hangTex, side: THREE.DoubleSide });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.8), hangMat);
    // Centre raised to 19.15: bottom edge ~18.75 clears pedestrian heads (~18.38) on lane z~37.
    sign.position.set(-8, 19.15, 37.04);
    stationGroup.add(sign);
    const frame = box(3.55, 0.95, 0.07, 0x22303a, { x: -8, y: 19.15, z: 36.96, cast: false });
    frame.material = stdMat(0x22303a, { rough: 0.6 });
    stationGroup.add(frame);
    // Shortened drop rods (0.5) from the sign top up into the canopy underside (~19.8).
    for (const dx of [-1.3, 1.3]) {
      stationGroup.add(cyl(0.03, 0.03, 0.5, 0x22303a, {
        x: -8 + dx, y: 19.8, z: 37.0, seg: 6, cast: false,
      }));
    }
  }

  // Benches (3), lamp posts (4), ticket gates (2).
  {
    const wood = 0x8a5a33;
    // Centre bench sits in the bay east of the new x=0 canopy column.
    for (const x of [-11, 3.3, 11]) {
      const bench = new THREE.Group();
      bench.position.set(x, 16.9, 36.35);
      const seat = box(2.2, 0.12, 0.55, wood, { y: 0.45, rough: 0.8 });
      bench.add(seat);
      const back = box(2.2, 0.5, 0.1, wood, { y: 0.85, z: -0.28, rx: -0.18, rough: 0.8 });
      bench.add(back);
      for (const dx of [-0.9, 0.9]) {
        bench.add(box(0.12, 0.45, 0.45, 0x3d4a54, { x: dx, y: 0.22, rough: 0.6, metal: 0.4 }));
      }
      stationGroup.add(bench);
    }

    const lampHeadMat = new THREE.MeshBasicMaterial({ color: 0xffe2ae });
    for (const x of [-15, -5, 5, 15]) {
      const lamp = new THREE.Group();
      lamp.position.set(x, 16.9, 37.6);
      lamp.add(cyl(0.06, 0.09, 2.6, 0x2e3a44, { y: 1.3, seg: 8, rough: 0.5, metal: 0.5 }));
      lamp.add(box(0.34, 0.16, 0.34, 0xffe2ae, { y: 2.66, mat: lampHeadMat, cast: false }));
      const glow = glowSprite(0xffd9a0, 1.7, 0.5);
      glow.position.set(0, 2.66, 0);
      lampSpriteMats.push(glow.material);
      lamp.add(glow);
      stationGroup.add(lamp);
    }

    const gateScreenMat = new THREE.MeshBasicMaterial({ color: 0x2ee06f });
    for (const [x, z] of [[16.1, 36.25], [16.1, 37.35]]) {
      const gate = new THREE.Group();
      gate.position.set(x, 16.9, z);
      gate.add(box(1.5, 1.0, 0.55, 0x9fb4c0, { y: 0.5, rough: 0.5, metal: 0.3 }));
      gate.add(box(0.9, 0.07, 0.38, 0x2ee06f, { y: 1.08, rx: -0.35, mat: gateScreenMat, cast: false }));
      stationGroup.add(gate);
    }
  }

  // Elevator shaft tower at the west end: x-21.5, z37, ground to canopy roof.
  // (Moved west so it stays off the lengthened x[-20, 20] platform.)
  {
    const tower = new THREE.Group();
    tower.position.set(-21.5, 0, 37);
    tower.add(box(2.6, 19.8, 2.6, 0xb4bbc2, { y: 9.9, rough: 0.9 }));
    tower.add(box(3.0, 0.4, 3.0, 0x128a94, { y: 20.0, rough: 0.6 }));
    // Vertical glass strip on the east face with a lit cabin hint at platform level.
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x6fa8bb, roughness: 0.2, metalness: 0.2 });
    tower.add(box(0.16, 17.5, 1.3, 0x6fa8bb, { x: 1.34, y: 9.6, z: 0, mat: glassMat, cast: false }));
    tower.add(box(0.5, 2.3, 1.9, 0xffd9a0, { x: 1.45, y: 18.0, z: 0, mat: stationWindowMat, cast: false }));
    tower.add(box(0.3, 0.3, 2.3, 0x3d4a54, { x: 1.5, y: 19.25, z: 0, cast: false }));
    stationGroup.add(tower);
    // Threshold slab joining tower to the platform west end.
    stationGroup.add(box(1.4, 0.3, 2.4, 0x9aa0a6, { x: -20.1, y: 16.75, z: 37, rough: 0.95 }));
  }

  // Clock on the canopy front (south face), hands animated from env.hour.
  const clockHands = {};
  {
    const faceTex = canvasTexture(256, 256, (ctx, c) => {
      ctx.fillStyle = '#f7f3e8'; ctx.beginPath(); ctx.arc(128, 128, 124, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#22303a'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(128, 128, 118, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#22303a';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const r1 = i % 3 === 0 ? 88 : 98;
        ctx.save();
        ctx.translate(128, 128); ctx.rotate(a);
        ctx.fillRect(-4, -r1 - 12, 8, i % 3 === 0 ? 24 : 14);
        ctx.restore();
      }
      ctx.font = 'bold 40px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('12', 128, 44); ctx.fillText('3', 212, 128);
      ctx.fillText('6', 128, 212); ctx.fillText('9', 44, 128);
    });
    const faceMat = new THREE.MeshBasicMaterial({ map: faceTex });
    const rimMat = stdMat(0x22303a, { rough: 0.5, metal: 0.4 });
    const clockMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.72, 0.72, 0.16, 28),
      [rimMat, faceMat, rimMat],
    );
    clockMesh.rotation.x = Math.PI / 2; // top cap faces +z (south, toward viewers)
    clockMesh.position.set(0, 19.35, 38.38); // stays clear of the car face at z38.55
    stationGroup.add(clockMesh);
    // Bracket up to the canopy fascia.
    stationGroup.add(box(0.14, 0.5, 0.14, 0x22303a, { x: 0, y: 19.95, z: 38.42, cast: false }));

    const hourHand = new THREE.Group();
    hourHand.position.set(0, 19.35, 38.48);
    hourHand.add(box(0.09, 0.42, 0.03, 0x22303a, { y: 0.14, mat: rimMat, cast: false }));
    const minuteHand = new THREE.Group();
    minuteHand.position.set(0, 19.35, 38.51);
    minuteHand.add(box(0.06, 0.62, 0.03, 0x22303a, { y: 0.22, mat: rimMat, cast: false }));
    stationGroup.add(hourHand, minuteHand);
    clockHands.hour = hourHand;
    clockHands.minute = minuteHand;
  }

  // ---------------------------------------------------------------- train
  // Side-window interior texture: one repeating tile (warm-lit cabin, seat
  // backs, passengers, hanging straps) shown on a single strip per car side.
  // Seeded RNG keeps the tile identical on every load / both consists.
  const interiorTex = canvasTexture(512, 128, (ctx, w, h) => {
    let rngState = 0x9e3779b9;
    const rng = () => {
      rngState = (rngState + 0x6d2b79f5) | 0;
      let t = Math.imul(rngState ^ (rngState >>> 15), 1 | rngState);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    // Warm gradient interior.
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#f9e3b8');
    grad.addColorStop(0.45, '#f3c98c');
    grad.addColorStop(1, '#d99a5b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    // Ceiling band and the horizontal handrail the straps hang from.
    ctx.fillStyle = 'rgba(255,248,220,0.55)';
    ctx.fillRect(0, 10, w, 18);
    ctx.fillStyle = 'rgba(122,82,48,0.85)';
    ctx.fillRect(0, 24, w, 3);
    // A few hanging straps (line + loop).
    ctx.strokeStyle = '#3a2c22';
    ctx.lineWidth = 3;
    for (const sx of [48, 150, 262, 398, 470]) {
      ctx.beginPath(); ctx.moveTo(sx, 26); ctx.lineTo(sx, 44); ctx.stroke();
      ctx.beginPath(); ctx.arc(sx, 54, 9, 0, Math.PI * 2); ctx.stroke();
    }
    // Row of seat backs along the bottom.
    const seatCols = ['#7a4a52', '#546a72', '#6b5a44', '#4d5f7a'];
    for (let x = 6; x < w; x += 32) {
      ctx.fillStyle = seatCols[Math.floor(rng() * seatCols.length)];
      ctx.fillRect(x, h - 42, 26, 42);
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(x, h - 42, 26, 6);
    }
    // Passenger silhouettes (head + shoulders), varied per pane, some empty.
    const people = ['#2e2630', '#3a2f3f', '#26324a', '#4a2f28', '#33261d'];
    for (let pane = 0; pane < w / 64; pane++) {
      if (rng() < 0.28) continue;
      const cx = pane * 64 + 16 + rng() * 32;
      const headR = 9 + rng() * 4;
      const headY = h - 56 - rng() * 10;
      const shoulderR = 17 + rng() * 5;
      ctx.fillStyle = people[Math.floor(rng() * people.length)];
      ctx.beginPath(); ctx.arc(cx, h - 30, shoulderR, Math.PI, 0); ctx.fill();
      ctx.fillRect(cx - shoulderR, h - 30, shoulderR * 2, 30);
      ctx.beginPath(); ctx.arc(cx, headY, headR, 0, Math.PI * 2); ctx.fill();
      if (rng() < 0.35) ctx.fillRect(cx - headR - 2, headY - headR - 2, (headR + 2) * 2, 5);
    }
    // Dark vertical mullions every ~64px, plus top/bottom frame bars.
    ctx.fillStyle = '#22303a';
    for (let x = 0; x <= w; x += 64) ctx.fillRect(x - 3, 0, 7, h);
    ctx.fillRect(0, 0, w, 6);
    ctx.fillRect(0, h - 6, w, 6);
  });
  interiorTex.wrapS = THREE.RepeatWrapping;
  interiorTex.repeat.set(3, 1);
  const windowMatTrain = new THREE.MeshStandardMaterial({
    map: interiorTex, emissive: 0xffffff, emissiveMap: interiorTex,
    emissiveIntensity: 0, roughness: 0.35, metalness: 0.1, color: 0x66788a,
  });
  const dayCol = new THREE.Color(0x66788a);
  const nightCol = new THREE.Color(0x9a7a58);
  const doorGreenMat = new THREE.MeshBasicMaterial({ color: 0x2bff6a });
  const doorRedMat = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
  const headlightGlowMat = new THREE.SpriteMaterial({
    map: getGlowTexture(), color: 0xffdf9e, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfff2c0 });
  const doorMat = stdMat(0xc8d2d8, { rough: 0.45, metal: 0.2 });
  // Per-consist door/indicator/wheel lists live on the consist record built
  // by buildConsist() below (train 1 and train 2 each slide/spin their own).

  function numberedCarTexture(num, circleCol = '#128a94') {
    return canvasTexture(160, 128, (ctx, c) => {
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.fillStyle = circleCol;
      ctx.beginPath(); ctx.arc(80, 64, 56, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 64px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(num, 80, 68);
    });
  }

  function buildBogie(wheelSpins) {
    const g = new THREE.Group();
    const dark = 0x24282c;
    g.add(box(2.2, 0.32, 2.4, dark, { y: 0.58, rough: 0.6, metal: 0.4 }));
    for (const sx of [-0.98, 0.98]) {
      g.add(box(0.16, 0.42, 2.3, dark, { x: sx, y: 0.44, rough: 0.6, metal: 0.4 }));
    }
    const spins = [];
    for (const az of [-0.8, 0.8]) {
      const axle = cyl(0.09, 0.09, 1.9, 0x3a4046, { y: 0.42, z: az, rz: Math.PI / 2, seg: 8, rough: 0.4, metal: 0.6 });
      g.add(axle);
      for (const wx of [-0.95, 0.95]) {
        const spin = new THREE.Group();
        spin.position.set(wx, 0.42, az);
        const wheel = cyl(0.42, 0.42, 0.18, 0x15181b, {
          rz: Math.PI / 2, seg: 14, rough: 0.35, metal: 0.7, cast: false,
        });
        spin.add(wheel);
        g.add(spin);
        spins.push(spin);
        wheelSpins.push(spin);
      }
    }
    return { group: g, spins };
  }

  // Build one car along local +Z (nose +Z). Origin at rail-top height.
  // cfg (from buildConsist) parameterises livery/numbering and loco extras:
  // stripeCol = loco accent + number-circle colour, numberStart = first car
  // number, withSpotlight/withSpark = train-1-only spotlight, beam and spark.
  function buildCar(index, length, isLoco, consist, cfg) {
    const car = new THREE.Group();
    const bodyCol = isLoco ? 0xe8e2d4 : 0xdfe6ea;
    const accentCol = isLoco ? cfg.stripeCol : 0xff8c42;
    const floorLocal = 0.55;

    // Underframe.
    car.add(box(2.4, 0.5, length - 0.8, 0x2c3136, { y: 0.32, rough: 0.8 }));
    // Main body + lower accent band (proud of the body faces to avoid z-fighting).
    car.add(box(CAR_W, 2.5, length, bodyCol, { y: floorLocal + 1.25, rough: 0.4, metal: 0.15 }));
    car.add(box(CAR_W + 0.06, 0.55, length - 0.15, accentCol, { y: floorLocal + 0.52, rough: 0.45, metal: 0.15 }));
    // Roof + equipment boxes.
    car.add(box(2.2, 0.32, length - 1.2, 0xb9c2c9, { y: floorLocal + 2.66, rough: 0.6 }));
    for (const ez of [-length / 4, length / 4]) {
      if (isLoco && ez > 0) continue; // pantograph occupies the loco front roof
      car.add(box(1.2, 0.24, 2.0, 0x8b959e, { y: floorLocal + 2.94, z: ez, rough: 0.7 }));
    }
    // Bellows at the trailing (-Z) end.
    car.add(box(2.2, 2.0, 0.4, 0x1b1e22, { y: floorLocal + 1.3, z: -length / 2 - 0.12, rough: 0.95 }));

    // Side windows: ONE long thin interior strip per side, sharing
    // windowMatTrain. Doors (below) overlay the strip; when a door slides
    // open the strip behind it correctly reads as the car interior.
    const stripLen = length * 0.82;
    for (const sign of [1, -1]) {
      car.add(box(0.06, 0.85, stripLen, 0x66788a, {
        x: sign * (CAR_W / 2 + 0.015), y: floorLocal + 1.62, z: 0,
        mat: windowMatTrain, cast: false,
      }));
    }

    // Doors: 2 per side on coaches, 1 per side on the loco. Each slides along
    // local Z (toward the car centre) as doorOpen goes 0 -> 1.
    const doorZs = isLoco ? [-3.9] : [-3.3, 3.3];
    for (const sign of [1, -1]) {
      for (const dz of doorZs) {
        const door = box(0.09, 1.92, 1.3, 0xc8d2d8, {
          x: sign * (CAR_W / 2 + 0.03), y: floorLocal + 0.98, z: dz, mat: doorMat, cast: false,
        });
        // Door window rides with the door panel.
        door.add(box(0.05, 0.62, 0.85, 0x7d94a8, {
          x: sign * 0.06, y: 0.38, mat: windowMatTrain, cast: false,
        }));
        car.add(door);
        consist.doors.push({ mesh: door, closedZ: dz, dir: dz > 0 ? -1 : 1 });
        const ind = box(0.08, 0.13, 0.55, 0xff3b30, {
          x: sign * (CAR_W / 2 + 0.04), y: floorLocal + 2.08, z: dz, mat: doorRedMat, cast: false,
        });
        car.add(ind);
        consist.indicators.push(ind);
      }
    }

    // Number decals on both sides.
    const numTex = numberedCarTexture(String(cfg.numberStart + index).padStart(2, '0'), cfg.numberCol);
    const numMat = new THREE.MeshBasicMaterial({ map: numTex, transparent: true });
    for (const sign of [1, -1]) {
      const decal = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.85), numMat);
      decal.position.set(sign * (CAR_W / 2 + 0.05), floorLocal + 0.55, isLoco ? -1.2 : 0);
      decal.rotation.y = sign > 0 ? Math.PI / 2 : -Math.PI / 2;
      car.add(decal);
    }

    let headlightTarget = null;
    let beamCone = null;
    let spark = null;

    if (isLoco) {
      // Stepped nose snout + windshield + destination box.
      car.add(box(2.5, 1.15, 0.9, 0xe8e2d4, { y: 1.35, z: length / 2 + 0.28, rough: 0.4, metal: 0.15 }));
      const shieldMat = new THREE.MeshStandardMaterial({ color: 0x14202a, roughness: 0.12, metalness: 0.4 });
      car.add(box(2.2, 0.85, 0.1, 0x14202a, {
        y: 2.5, z: length / 2 + 0.05, rx: -0.16, mat: shieldMat, cast: false,
      }));
      const destTex = canvasTexture(512, 110, (ctx, c) => {
        ctx.fillStyle = '#101418'; ctx.fillRect(0, 0, c.width, c.height);
        ctx.fillStyle = '#ffb84d';
        ctx.font = 'bold 62px system-ui, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('CLOUD CENTRAL', c.width / 2, c.height / 2 + 3);
      });
      const dest = new THREE.Mesh(
        new THREE.PlaneGeometry(2.0, 0.43),
        new THREE.MeshBasicMaterial({ map: destTex }),
      );
      dest.position.set(0, 2.92, length / 2 + 0.04);
      car.add(dest);

      // Headlights + shared glow sprites on the nose.
      for (const hx of [-0.85, 0.85]) {
        car.add(box(0.42, 0.3, 0.12, 0xfff2c0, {
          x: hx, y: 1.55, z: length / 2 + 0.74, mat: headlightMat, cast: false,
        }));
        const glow = new THREE.Sprite(cfg.headlightGlowMat);
        glow.scale.set(1.25, 1.25, 1);
        glow.position.set(hx, 1.55, length / 2 + 0.85);
        car.add(glow);
      }

      if (cfg.withSpotlight) {
      // Headlight SpotLight with its target riding on the loco (train 1 only;
      // train 2 gets emissive lamps + glow sprites above, no light/beam).
      const spot = new THREE.SpotLight(0xffe2ae, 0, 85, 0.32, 0.5, 1.3);
      spot.position.set(0, 1.9, length / 2 + 0.4);
      headlightTarget = new THREE.Object3D();
      headlightTarget.position.set(0, -0.5, 25);
      car.add(headlightTarget);
      spot.target = headlightTarget;
      car.add(spot);
      car.userData.spot = spot;

      // Beam cone: apex at the nose, opening forward (+Z).
      const coneGeo = new THREE.ConeGeometry(2.2, 15, 20, 1, true);
      coneGeo.rotateX(-Math.PI / 2); // apex -> -Z end, base -> +Z end
      coneGeo.translate(0, 0, 7.5); // apex now at local origin
      const coneMat = new THREE.MeshBasicMaterial({
        color: 0xffdf9e, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
      });
      beamCone = new THREE.Mesh(coneGeo, coneMat);
      beamCone.position.set(0, 1.55, length / 2 + 0.8);
      beamCone.castShadow = false;
      beamCone.receiveShadow = false;
      car.add(beamCone);
      }

      // Pantograph: 4 thin cylinders in a diamond + contact shoe.
      const pantoMat = stdMat(0x2c3136, { rough: 0.45, metal: 0.6 });
      const pg = new THREE.Group();
      pg.position.set(0, floorLocal + 2.82, 0.8);
      pg.add(box(1.05, 0.1, 1.25, 0x2c3136, { y: 0.05, mat: pantoMat, cast: false }));
      const bottom = V(0, 0.12, 0);
      const sideA = V(0, 0.45, 0.95);
      const sideB = V(0, 0.45, -0.95);
      const top = V(0, 0.78, 0);
      const armRadius = 0.07 / 2; // thinner arms: 0.07 diameter
      pg.add(linkBetween(bottom, sideA, armRadius, pantoMat));
      pg.add(linkBetween(bottom, sideB, armRadius, pantoMat));
      pg.add(linkBetween(sideA, top, armRadius, pantoMat));
      pg.add(linkBetween(sideB, top, armRadius, pantoMat));
      pg.add(box(1.4, 0.08, 0.35, 0x3a4046, { y: 0.86, mat: pantoMat, cast: false }));
      car.add(pg);

      if (cfg.withSpark) { // pantograph spark on train 1 only
        spark = new THREE.Sprite(new THREE.SpriteMaterial({
          map: getGlowTexture(), color: 0xffc266, transparent: true, opacity: 0.95,
          blending: THREE.AdditiveBlending, depthWrite: false,
        }));
        spark.scale.set(1.1, 1.1, 1);
        spark.position.set(0, floorLocal + 2.82 + 0.9, 0.8);
        spark.visible = false;
        car.add(spark);
      }
    }

    // Taillight on the last car (added by caller via userData hook below).
    car.userData.isLoco = isLoco;
    car.userData.beamCone = beamCone;
    car.userData.spark = spark;
    car.userData.spot = car.userData.spot || null;

    consist.group.add(car);
    const bogieF = buildBogie(consist.wheelSpins);
    const bogieR = buildBogie(consist.wheelSpins);
    consist.group.add(bogieF.group, bogieR.group);
    return { group: car, bogieF, bogieR, length };
  }

  // Consist factory: builds a loco + N coaches through the same buildCar
  // geometry path, with per-consist livery, numbering and loco extras.
  function buildConsist(cfg) {
    const consistGroup = new THREE.Group();
    consistGroup.name = cfg.name;
    group.add(consistGroup);
    const consist = {
      group: consistGroup, doors: [], indicators: [], wheelSpins: [], cfg,
    };
    const built = cfg.specs.map((spec, i) => buildCar(i, spec.length, spec.isLoco, consist, cfg));
    // Centre-arc offsets: loco leads (+Z travel), coaches trail behind by gap 0.9.
    const offsets = [0];
    for (let i = 1; i < built.length; i++) {
      offsets.push(offsets[i - 1] - (cfg.specs[i - 1].length / 2 + 0.9 + cfg.specs[i].length / 2));
    }
    // Red taillight + glow on the trailing face of the last car.
    const last = built[built.length - 1];
    const tailMat = new THREE.MeshBasicMaterial({ color: 0xff4038 });
    last.group.add(box(0.5, 0.28, 0.1, 0xff4038, {
      y: 1.55, z: -last.length / 2 - 0.36, mat: tailMat, cast: false,
    }));
    const tailGlow = glowSprite(0xff5040, 0.95, 0.85);
    tailGlow.position.set(0, 1.55, -last.length / 2 - 0.5);
    last.group.add(tailGlow);
    // Total consist length (loco centre -> front nose, plus centre -> rear).
    // Front overhang: loco half length 5.25 + nose snout protrusion 0.73
    // (snout centre at length/2 + 0.28, half-depth 0.45). Rear overhang: last
    // car centre offset magnitude + its half length. Train 1: 5.98 + 48.85
    // = 54.83 (~54); train 2: 5.98 + 37.95 = 43.93 (~44). Both locos share
    // the same front overhang, so train-1 length also serves as
    // (train-1 rear overhang + train-2 front overhang) in the gapClear math.
    const frontOverhang = cfg.specs[0].length / 2 + 0.73;
    const rearOverhang = -offsets[offsets.length - 1] + cfg.specs[cfg.specs.length - 1].length / 2;
    return {
      ...consist, cars: built, carOffsets: offsets,
      length: frontOverhang + rearOverhang,
      frontOverhang, rearOverhang, loco: built[0].group,
    };
  }

  // Train 1: loco + 4 coaches, teal/engine numbers 01-05 (unchanged), with
  // spotlight, beam cone and pantograph spark. Its group keeps name 'train'.
  const train1Consist = buildConsist({
    name: 'train',
    specs: [
      { length: 10.5, isLoco: true },
      { length: 10, isLoco: false },
      { length: 10, isLoco: false },
      { length: 10, isLoco: false },
      { length: 10, isLoco: false },
    ],
    stripeCol: 0x128a94, numberStart: 1, numberCol: '#128a94',
    headlightGlowMat: headlightGlowMat, withSpotlight: true, withSpark: true,
  });
  // Train 2: loco + 3 coaches, deep-blue stripe instead of teal, numbers
  // 06-09; emissive headlamps + glow sprites only (own glow material).
  const headlightGlowMat2 = new THREE.SpriteMaterial({
    map: getGlowTexture(), color: 0xffdf9e, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const train2Consist = buildConsist({
    name: 'train2',
    specs: [
      { length: 10.5, isLoco: true },
      { length: 10, isLoco: false },
      { length: 10, isLoco: false },
      { length: 10, isLoco: false },
    ],
    stripeCol: 0x1d4e9e, numberStart: 6, numberCol: '#1d4e9e',
    headlightGlowMat: headlightGlowMat2, withSpotlight: false, withSpark: false,
  });
  const TRAIN1_LEN = train1Consist.length; // ~54.83, see buildConsist derivation
  const TRAIN2_LEN = train2Consist.length; // ~43.93
  const FRONT1 = train1Consist.frontOverhang; // loco centre -> nose (~5.98)
  const REAR1 = train1Consist.rearOverhang; // loco centre -> rear (~48.85)
  const FRONT2 = train2Consist.frontOverhang;
  // Clear arc gap between train2 nose and train1 rear is centre distance
  // minus (train1 rear overhang + train2 front overhang). This equals
  // TRAIN1_LEN only while both locos share the same front overhang.
  const GAP_REAR1_FRONT2 = REAR1 + FRONT2;

  const loco = train1Consist.loco;
  const locoSpot = loco.userData.spot;
  const beamCone = loco.userData.beamCone;
  const spark = loco.userData.spark;

  // ---------------------------------------------------------------- motion
  let s = wrapArc(stopArc - 280);
  let v = 12;
  let dwell = 0; // remaining dwell seconds (>0 while stopped at the platform)
  let doorOpen = 0;
  let wheelSpin = 0;
  let sparkTimer = 0;
  let departing = false; // just left the stop point: suppress re-arrival until clear of it
  const DWELL_TIME = 6;
  // Train 2 state: loco-centre arc, speed, dwell/doors, station-skip latch.
  let s2 = wrapArc(s - 165);
  let v2 = 10;
  let dwell2 = 0;
  let doors2Open = 0;
  let wheelSpin2 = 0;
  let skipStation = false;
  let departing2 = false;

  const _pA = new THREE.Vector3(), _pB = new THREE.Vector3();
  const _tA = new THREE.Vector3(), _tB = new THREE.Vector3();
  const _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3();
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _qr = new THREE.Quaternion();
  const _bp = new THREE.Vector3();

  function placeBogie(bogie, arc) {
    pointAtArc(arc, _bp);
    _bp.y = RAIL_TOP_Y;
    bogie.group.position.copy(_bp);
    bogie.group.quaternion.copy(basisAt(arc, _q));
  }

  // Articulated placement for one consist at loco-centre arc sPos: each car
  // chords between its two bogie arcs, with speed-scaled banking roll.
  function placeConsist(consist, sPos, speed, cruise) {
    const { cars, carOffsets } = consist;
    for (let i = 0; i < cars.length; i++) {
      const centre = sPos + carOffsets[i];
      const arcA = centre + 3.2;
      const arcB = centre - 3.2;
      pointAtArc(arcA, _pA); _pA.y = RAIL_TOP_Y;
      pointAtArc(arcB, _pB); _pB.y = RAIL_TOP_Y;
      const car = cars[i].group;
      car.position.copy(_pA).add(_pB).multiplyScalar(0.5);
      _z.subVectors(_pA, _pB); _z.y = 0; _z.normalize();
      _x.crossVectors(UP, _z).normalize();
      _y.crossVectors(_z, _x).normalize();
      _m.makeBasis(_x, _y, _z);
      _q.setFromRotationMatrix(_m);
      // Banking roll from the yaw change between the bogies, scaled by speed.
      tangentAtArc(arcA, _tA); tangentAtArc(arcB, _tB);
      const dyaw = angleDelta(yawOf(_tA), yawOf(_tB));
      const roll = clamp(dyaw * 0.35, -0.05, 0.05) * (cruise > 0 ? speed / cruise : 0);
      _qr.setFromAxisAngle(new THREE.Vector3(0, 0, 1), roll);
      car.quaternion.copy(_q).multiply(_qr);
      placeBogie(cars[i].bogieF, arcA);
      placeBogie(cars[i].bogieR, arcB);
    }
  }

  function placeCars() {
    placeConsist(train1Consist, s, v, CRUISE);
    placeConsist(train2Consist, s2, v2, CRUISE2);
  }

  function applyDoorsFor(consist, openAmount) {
    for (const d of consist.doors) {
      d.mesh.position.z = d.closedZ + d.dir * 1.05 * openAmount;
    }
    const mat = openAmount > 0.5 ? doorGreenMat : doorRedMat;
    for (const ind of consist.indicators) ind.material = mat;
  }

  function applyDoors() {
    applyDoorsFor(train1Consist, doorOpen);
    applyDoorsFor(train2Consist, doors2Open);
  }

  function substepTrain1(step) {
    if (dwell > 0) {
      dwell -= step;
      if (dwell <= 0) {
        dwell = 0;
        doorOpen = 0;
        departing = true;
      } else {
        const tIn = DWELL_TIME - dwell; // elapsed dwell
        doorOpen = smoothstep(0, 0.7, tIn) * (1 - smoothstep(5.1, 6.0, tIn));
        if (tIn <= 0) doorOpen = 0;
        if (tIn >= DWELL_TIME) doorOpen = 0;
      }
      return;
    }
    doorOpen = 0;
    // Departure fix: at s == stopArc the arrival test/braking below would
    // fire again immediately and re-dwell forever, so suppress station
    // braking/arrival until the train has cleared the stop point by >3.
    if (departing && wrapDelta(s - stopArc) > 3) departing = false;
    const dist = wrapDelta(stopArc - s);
    let targetV = CRUISE;
    if (!departing && dist < 75) targetV = Math.min(CRUISE, Math.sqrt(2 * 2.0 * Math.max(dist, 0)));
    if (v < targetV) v = Math.min(targetV, v + 2.6 * step);
    else v = Math.max(targetV, v - 3.2 * step);
    s = wrapArc(s + v * step);
    wheelSpin += (v * step) / 0.42;
    const distAfter = wrapDelta(stopArc - s);
    const crossed = distAfter > pathLength - 0.25; // tiny overshoot past the stop point
    if (!departing && (distAfter < 0.15 || crossed) && v < 1.2) {
      s = stopArc;
      v = 0;
      dwell = DWELL_TIME;
      doorOpen = 0;
    }
  }

  // Does train 1's consist interval [s-TRAIN1_LEN, s] overlap the station
  // zone [STOP_ARC-50, STOP_ARC+18] on the circle? Shift train 1's interval
  // end into [zoneStart, zoneStart+pathLength) and test against the zone end.
  // (Loco-centre accounting: the zone already extends 12u past the physical
  // platform ends and absorbs the 5.98u nose overhang, so this matches the
  // usable-platform test better than a nose-based interval.)
  function stationOccupiedByTrain1() {
    const zoneStart = stopArc - 50;
    const end = zoneStart + wrapDelta(s - zoneStart);
    return end - TRAIN1_LEN <= stopArc + 18;
  }

  function substepTrain2(step) {
    if (dwell2 > 0) {
      dwell2 -= step;
      if (dwell2 <= 0) {
        dwell2 = 0;
        doors2Open = 0;
        departing2 = true; // same anti-re-dwell departure guard as train 1
      } else {
        const tIn = DWELL2_TIME - dwell2;
        doors2Open = smoothstep(0, 0.7, tIn) * (1 - smoothstep(4.1, 5.0, tIn));
      }
      return;
    }
    doors2Open = 0;
    if (departing2 && wrapDelta(s2 - stopArc) > 3) departing2 = false;
    const gapClear = wrapDelta(s - s2) - GAP_REAR1_FRONT2; // train2 nose -> train1 rear
    const distStop2 = wrapDelta(stopArc - s2);
    if (distStop2 > 200) skipStation = false; // reset latch well past the station zone
    if (!departing2 && distStop2 < 90 && stationOccupiedByTrain1()) skipStation = true;
    let vTarget = CRUISE2;
    if (!departing2 && !skipStation && distStop2 < 85) {
      vTarget = Math.min(vTarget, Math.sqrt(2 * 2.0 * Math.max(distStop2, 0)));
    }
    if (gapClear < 38) vTarget = Math.min(vTarget, Math.max(0, v + (gapClear - 24) * 0.45));
    if (gapClear < 14) vTarget = 0;
    if (v2 < vTarget) v2 = Math.min(vTarget, v2 + 2.4 * step);
    else v2 = Math.max(vTarget, v2 - 3.4 * step);
    s2 = wrapArc(s2 + v2 * step);
    wheelSpin2 += (v2 * step) / 0.42;
    // Hard safety clamp (should not trigger with the controller above):
    // never let the clear gap to train 1's rear drop below 10.
    if (wrapDelta(s - s2) - GAP_REAR1_FRONT2 < 10) {
      s2 = wrapArc(s - GAP_REAR1_FRONT2 - 10);
      v2 = Math.min(v2, v);
    }
    const distAfter2 = wrapDelta(stopArc - s2);
    if (!departing2 && !skipStation && distAfter2 < 0.18 && v2 < 1.2) {
      s2 = stopArc;
      v2 = 0;
      dwell2 = DWELL2_TIME;
      doors2Open = 0;
    }
  }

  function update(dt, env = {}) {
    const stepDt = Number.isFinite(dt) ? Math.min(Math.max(0, dt), 0.5) : 0;
    const darkness = clamp(env.darkness ?? 0, 0, 1);
    const hour = env.hour ?? 12;

    // Integrate motion in small substeps so braking/arrival can't tunnel.
    let remaining = stepDt;
    while (remaining > 0) {
      const h = Math.min(remaining, 0.05);
      substepTrain1(h); // train 1 moves first; train 2 follows/yields to it
      substepTrain2(h);
      remaining -= h;
    }
    if (stepDt === 0) {
      // Still refresh dwell-derived door state on the very first frames.
      if (dwell > 0) {
        const tIn = DWELL_TIME - dwell;
        doorOpen = smoothstep(0, 0.7, tIn) * (1 - smoothstep(5.1, 6.0, tIn));
      }
      if (dwell2 > 0) {
        const tIn2 = DWELL2_TIME - dwell2;
        doors2Open = smoothstep(0, 0.7, tIn2) * (1 - smoothstep(4.1, 5.0, tIn2));
      }
    }

    placeCars();
    for (const spin of train1Consist.wheelSpins) spin.rotation.x = wheelSpin;
    for (const spin of train2Consist.wheelSpins) spin.rotation.x = wheelSpin2;
    applyDoors();

    // Lighting / materials by darkness.
    windowMatTrain.emissiveIntensity = 1.25 * darkness;
    windowMatTrain.color.lerpColors(dayCol, nightCol, darkness);
    if (locoSpot) locoSpot.intensity = 380 * darkness;
    if (beamCone) beamCone.material.opacity = 0.20 * Math.pow(darkness, 1.3);
    headlightGlowMat.opacity = darkness;
    headlightGlowMat2.opacity = darkness;
    for (const m of lampSpriteMats) m.opacity = 0.25 + 0.65 * darkness;

    // Pantograph spark while moving.
    if (spark) {
      if (sparkTimer > 0) {
        sparkTimer -= stepDt;
        if (sparkTimer <= 0) spark.visible = false;
      }
      if (v > 3 && Math.random() < stepDt * 0.22) {
        sparkTimer = 0.1;
        spark.visible = true;
        const sc = 0.8 + Math.random() * 0.9;
        spark.scale.set(sc, sc, 1);
      }
    }

    // Station clock from env.hour (hours, fractional allowed).
    const hourAngle = ((hour % 12) / 12) * Math.PI * 2;
    const minuteAngle = (((hour * 60) % 60) / 60) * Math.PI * 2;
    clockHands.hour.rotation.z = -hourAngle;
    clockHands.minute.rotation.z = -minuteAngle;
  }

  function getState() {
    const dist = wrapDelta(stopArc - s);
    const pos = new THREE.Vector3();
    loco.getWorldPosition(pos);
    const t = tangentAtArc(s, new THREE.Vector3());
    return {
      speedKmh: Math.round(v * 3.6),
      stopped: dwell > 0,
      doorsOpen: doorOpen > 0.5,
      distanceToStop: dist,
      trainPos: pos,
      heading: yawOf(t),
    };
  }

  function getChase() {
    const pos = new THREE.Vector3();
    loco.getWorldPosition(pos);
    const fwd = tangentAtArc(s, new THREE.Vector3());
    fwd.y = 0; fwd.normalize();
    return { position: pos, forward: fwd, speed: v };
  }

  function trainInfo(sPos, speed, dwellVal, doorsVal, consistLength, locoGroup) {
    const pos = new THREE.Vector3();
    locoGroup.getWorldPosition(pos);
    const t = tangentAtArc(sPos, new THREE.Vector3());
    return {
      s: sPos,
      speedKmh: Math.round(speed * 3.6),
      speed,
      stopped: dwellVal > 0,
      doorsOpen: doorsVal > 0.5,
      distanceToStop: wrapDelta(stopArc - sPos),
      consistLength,
      pos: { x: pos.x, y: pos.y, z: pos.z },
      heading: yawOf(t),
    };
  }

  function getTrains() {
    return [
      trainInfo(s, v, dwell, doorOpen, TRAIN1_LEN, loco),
      trainInfo(s2, v2, dwell2, doors2Open, TRAIN2_LEN, train2Consist.loco),
    ];
  }

  // Initial placement so the train is posed before the first update.
  placeCars();
  applyDoors();

  return {
    group,
    update,
    getState,
    getTrains,
    getChase,
    windowMatTrain,
    pathLength,
    stopArc,
    clockHands,
    mats: { headlightGlow: headlightGlowMat },
  };
}
