// Ring road surface, kerbs, lane markings and inlaid guide strips.
// Surface top sits at exactly CENTRAL.ringRoad.surfaceY (0.14); every decal stays <= 0.168
// so only vehicles rise above the road plane.

import * as THREE from 'three';
import { VoxelBatch, buildGlowMesh, buildLitMesh } from '../core/voxel.js';
import { CENTRAL } from '../core/layout.js';
import { TAU } from '../core/utils.js';

const Y_AXIS = new THREE.Vector3(0, 1, 0);
const _q = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();

function tangentBox(batch, radius, theta, yBottom, height, radialWidth, tangentialLength, color, opts) {
  const cx = radius * Math.cos(theta);
  const cz = radius * Math.sin(theta);
  _q.setFromAxisAngle(Y_AXIS, -theta);
  batch.addOrientedBox([cx, yBottom + height / 2, cz], [radialWidth, height, tangentialLength], color, _q, opts);
}

function addRingStrip(batch, radius, segments, radialWidth, height, yBottom, color, opts) {
  const chord = 2 * radius * Math.sin(Math.PI / segments);
  const len = chord * 1.045;
  for (let i = 0; i < segments; i++) {
    const theta = (i / segments) * TAU;
    tangentBox(batch, radius, theta, yBottom, height, radialWidth, len, color, opts);
  }
}

function addArrow(batch, radius, theta, dir, yBottom, color) {
  const cx = radius * Math.cos(theta);
  const cz = radius * Math.sin(theta);
  const yaw = dir === 1 ? -theta : Math.PI - theta;
  const cosYaw = Math.cos(yaw);
  const sinYaw = Math.sin(yaw);
  const place = (lx, lz) => [cx + lx * cosYaw + lz * sinYaw, cz - lx * sinYaw + lz * cosYaw];
  const opts = { shade: false };

  // Shaft.
  const shaft = place(0, -0.08);
  _q.setFromAxisAngle(Y_AXIS, yaw);
  batch.addOrientedBox([shaft[0], yBottom + 0.003, shaft[1]], [0.11, 0.006, 0.95], color, _q, opts);

  // Chevron head bars.
  for (let side = -1; side <= 1; side += 2) {
    const center = place(side * 0.125, 0.35);
    _q2.setFromAxisAngle(Y_AXIS, side * 0.56);
    _q.setFromAxisAngle(Y_AXIS, yaw).multiply(_q2);
    batch.addOrientedBox([center[0], yBottom + 0.003, center[1]], [0.11, 0.006, 0.52], color, _q, opts);
  }
}

export function buildRoad() {
  const road = CENTRAL.ringRoad;
  const group = new THREE.Group();
  group.name = 'ring-road';

  // --- Road slab: lathe profile gives top (y=0.14) plus inner/outer kerb walls in one mesh.
  const profile = [
    new THREE.Vector2(road.innerR, 0),
    new THREE.Vector2(road.innerR, road.surfaceY),
    new THREE.Vector2(road.outerR, road.surfaceY),
    new THREE.Vector2(road.outerR, 0),
  ];
  const slabGeo = new THREE.LatheGeometry(profile, 128);
  const slabMat = new THREE.MeshStandardMaterial({
    color: '#25273a',
    roughness: 0.95,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });
  const slab = new THREE.Mesh(slabGeo, slabMat);
  slab.name = 'life-road-slab';
  slab.receiveShadow = true;
  slab.castShadow = false;
  group.add(slab);

  // --- Kerbs (lit, alternating ivory / terracotta blocks, top at 0.166).
  const kerbBatch = new VoxelBatch({ seed: 0x51ab });
  const kerbSegments = 96;
  for (let side = 0; side < 2; side++) {
    const radius = side === 0 ? road.innerR + 0.1 : road.outerR - 0.112;
    const chord = 2 * radius * Math.sin(Math.PI / kerbSegments);
    const len = chord * 1.035;
    for (let i = 0; i < kerbSegments; i++) {
      const theta = (i / kerbSegments) * TAU;
      const color = i % 2 === 0 ? '#e7d4b7' : '#c87b64';
      tangentBox(kerbBatch, radius, theta, road.surfaceY, 0.026, 0.18, len, color, {
        jitter: 0.04,
        shade: 0.55,
        seed: i + side * kerbSegments,
      });
    }
  }
  const kerbs = buildLitMesh(kerbBatch, 'life-road-kerbs', {
    roughness: 0.86,
    metalness: 0.02,
    castShadow: false,
    receiveShadow: true,
  });
  group.add(kerbs);

  // --- Markings, arrows, studs (unlit decals, all <= 0.164).
  const markBatch = new VoxelBatch({ faceShade: false });

  // Dashed centre line at radius 34.8 (between the two lanes).
  const dashCount = 72;
  const dashRadius = road.centerRadius;
  const dashChord = 2 * dashRadius * Math.sin(Math.PI / dashCount);
  for (let i = 0; i < dashCount; i++) {
    const theta = ((i + 0.5) / dashCount) * TAU;
    tangentBox(markBatch, dashRadius, theta, 0.155, 0.006, 0.14, dashChord * 0.55, '#f4e2b8', { shade: false });
  }

  // Continuous edge lines.
  addRingStrip(markBatch, 32.98, 96, 0.1, 0.005, 0.155, '#f4dcae', { shade: false });
  addRingStrip(markBatch, 36.66, 96, 0.1, 0.005, 0.155, '#ffd08a', { shade: false });

  // Dim inlaid guide strips (subtle amber/cyan HDR, still below bloom strength).
  addRingStrip(markBatch, 33.3, 64, 0.065, 0.004, 0.153, [0.82, 0.44, 0.14], { shade: false });
  addRingStrip(markBatch, 36.3, 64, 0.065, 0.004, 0.153, [0.2, 0.62, 0.8], { shade: false });

  // Lane arrows.
  const laneDefs = [
    { radius: road.innerLaneR, dir: -1, offset: 0.18 },
    { radius: road.outerLaneR, dir: 1, offset: 0.52 },
  ];
  for (let l = 0; l < laneDefs.length; l++) {
    const lane = laneDefs[l];
    for (let k = 0; k < 8; k++) {
      const theta = (k / 8) * TAU + lane.offset;
      addArrow(markBatch, lane.radius, theta, lane.dir, 0.154, '#ecd3a2');
    }
  }

  // Small amber road studs along the outer edge.
  const studCount = 32;
  for (let i = 0; i < studCount; i++) {
    const theta = (i / studCount) * TAU;
    tangentBox(markBatch, 36.74, theta, 0.152, 0.012, 0.14, 0.24, [1.3, 0.7, 0.28], { shade: false });
  }

  const markings = buildGlowMesh(markBatch, 'life-road-markings');
  markings.castShadow = false;
  markings.receiveShadow = false;
  group.add(markings);

  return {
    group,
    meshes: { slab, kerbs, markings },
    topY: road.surfaceY,
  };
}
