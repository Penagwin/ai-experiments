import * as THREE from 'three';

/**
 * Airship model builder.
 *
 * mergeColoredBoxes() fuses a list of colored boxes into ONE indexed
 * BufferGeometry with per-vertex colors, so each airship's static hull
 * (envelope + stripes + gondola + fins + pods) costs a single draw call.
 * Propellers stay separate meshes so they can spin.
 */

/**
 * @param {Array<{x:number,y:number,z:number,sx:number,sy:number,sz:number,color:number,rotZ?:number}>} boxes
 * @returns {THREE.BufferGeometry} merged geometry with position/normal/color attributes
 */
export function mergeColoredBoxes(boxes) {
  const pos = [], nor = [], col = [], idx = [];
  const c = new THREE.Color();
  const m = new THREE.Matrix4();
  let vOff = 0;
  for (const b of boxes) {
    const g = new THREE.BoxGeometry(b.sx, b.sy, b.sz);
    if (b.rotZ) { m.makeRotationZ(b.rotZ); g.applyMatrix4(m); }
    g.translate(b.x, b.y, b.z);
    const p = g.attributes.position, n = g.attributes.normal;
    c.set(b.color);
    for (let i = 0; i < p.count; i++) {
      pos.push(p.getX(i), p.getY(i), p.getZ(i));
      nor.push(n.getX(i), n.getY(i), n.getZ(i));
      col.push(c.r, c.g, c.b);
    }
    const gi = g.index.array;
    for (let i = 0; i < gi.length; i++) idx.push(gi[i] + vOff);
    vOff += p.count;
    g.dispose();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeBoundingSphere();
  return geo;
}

// shared design constants (model space: forward = +Z, up = +Y, origin at envelope center)
export const AIRSHIP_DIMS = {
  length: 16,          // envelope length along Z
  gondolaY: -3.6,      // gondola center
  propOffsets: [[-2.05, -3.4, -4.15], [2.05, -3.4, -4.15]], // pusher props behind the side pods
  navLight: [0, -1.0, 3.2], // top of the little mooring mast on the gondola roof
};

function envelopeProfile(z, L) {
  const u = z / (L / 2);
  const f = Math.sqrt(Math.max(0.05, 1 - u * u));
  return {
    hw: Math.round((1.0 + 2.4 * f) * 4) / 4, // half width (quantized for voxel feel)
    hh: 0.9 + 2.0 * f,                        // half height
  };
}

/**
 * Build the airship geometries for one palette.
 * @param {object} p {envelope, stripe, dorsal, wood, trim, iron}
 * @returns {{hullGeo:THREE.BufferGeometry, windowGeo:THREE.BufferGeometry, propGeo:THREE.BufferGeometry}}
 */
export function buildAirshipVisuals(p) {
  const L = AIRSHIP_DIMS.length;
  const SEG = 16;
  const gy = AIRSHIP_DIMS.gondolaY;
  const darkIron = 0x2e2a26;
  const hull = [];

  // ---- envelope: stacked voxel segments with color stripes ----
  const stripeSegs = new Set([3, 4, 11, 12]);
  for (let i = 0; i < SEG; i++) {
    const zc = -L / 2 + i + 0.5;
    const { hw, hh } = envelopeProfile(zc, L);
    const bodyCol = stripeSegs.has(i) ? p.stripe : p.envelope;
    hull.push({ x: 0, y: 0, z: zc, sx: hw * 2, sy: hh * 2, sz: 1.04, color: bodyCol });
    // dorsal stripe running along the top
    hull.push({ x: 0, y: hh - 0.16, z: zc, sx: hw * 0.6, sy: 0.5, sz: 1.04, color: p.dorsal });
  }
  // nose + tail caps
  hull.push({ x: 0, y: 0, z: L / 2 + 0.4, sx: 2.6, sy: 2.2, sz: 1.4, color: p.envelope });
  hull.push({ x: 0, y: 0, z: L / 2 + 1.1, sx: 1.4, sy: 1.2, sz: 0.8, color: p.trim });
  hull.push({ x: 0, y: 0, z: -L / 2 - 0.4, sx: 2.2, sy: 1.8, sz: 1.4, color: p.envelope });

  // ---- tail fins ----
  const finBase = envelopeProfile(-7, L).hh;
  hull.push({ x: 0, y: finBase + 1.0, z: -7.0, sx: 0.28, sy: 3.0, sz: 2.6, color: p.stripe });
  hull.push({ x: 0, y: finBase + 2.4, z: -7.0, sx: 0.34, sy: 0.5, sz: 2.7, color: p.trim }); // fin tip cap
  hull.push({ x: 0, y: 0.4, z: -7.2, sx: 5.4, sy: 0.26, sz: 2.2, color: p.stripe });
  hull.push({ x: 0, y: 0.4, z: -8.2, sx: 5.5, sy: 0.3, sz: 0.4, color: p.trim });

  // ---- gondola ----
  hull.push({ x: 0, y: gy, z: 0.8, sx: 2.1, sy: 1.5, sz: 6.4, color: p.wood });
  hull.push({ x: 0, y: gy + 0.85, z: 0.8, sx: 2.35, sy: 0.3, sz: 6.7, color: p.trim }); // brass roof
  hull.push({ x: 0, y: gy - 0.95, z: 0.4, sx: 0.3, sy: 0.9, sz: 2.4, color: darkIron }); // keel
  // smokestack (smoke source for the cruise puffs)
  hull.push({ x: 0, y: gy + 1.5, z: -1.6, sx: 0.5, sy: 1.2, sz: 0.5, color: darkIron });
  hull.push({ x: 0, y: gy + 2.15, z: -1.6, sx: 0.68, sy: 0.26, sz: 0.68, color: p.trim });
  // mooring mast (nav/mooring light sits on top of it)
  hull.push({ x: 0, y: gy + 1.7, z: 3.2, sx: 0.16, sy: 1.7, sz: 0.16, color: darkIron });

  // ---- engine pods (props spin behind them) ----
  for (const sx of [-1, 1]) {
    hull.push({ x: sx * 2.05, y: gy + 0.2, z: -2.4, sx: 1.1, sy: 1.0, sz: 2.8, color: 0x4a4440 });
    hull.push({ x: sx * 2.05, y: gy + 0.2, z: -3.85, sx: 1.25, sy: 1.15, sz: 0.35, color: p.trim });
    hull.push({ x: sx * 2.05, y: gy + 0.2, z: -4.1, sx: 0.2, sy: 0.2, sz: 0.5, color: darkIron });
  }

  // ---- lit windows (separate glow geometry, one extra draw call) ----
  const win = [];
  const winCol = 0xffc86e;
  for (const sx of [-1, 1]) {
    for (const wz of [-1.4, 0.4, 2.2]) {
      win.push({ x: sx * 1.12, y: gy + 0.15, z: wz, sx: 0.14, sy: 0.55, sz: 0.95, color: winCol });
    }
  }
  win.push({ x: 0, y: gy + 0.25, z: 4.05, sx: 1.3, sy: 0.6, sz: 0.14, color: winCol });

  const hullGeo = mergeColoredBoxes(hull);
  const windowGeo = mergeColoredBoxes(win);
  return { hullGeo, windowGeo };
}

/** Shared propeller geometry (hub + 4 blades in the XY plane, spins around Z). */
export function buildPropGeometry() {
  const parts = [
    { x: 0, y: 0, z: 0, sx: 0.45, sy: 0.45, sz: 0.55, color: 0xb08d4a },
  ];
  for (let k = 0; k < 4; k++) {
    parts.push({ x: 0, y: 0, z: 0, sx: 0.16, sy: 2.7, sz: 0.09, color: 0x5a4632, rotZ: Math.PI / 4 + k * Math.PI / 2 });
  }
  return mergeColoredBoxes(parts);
}