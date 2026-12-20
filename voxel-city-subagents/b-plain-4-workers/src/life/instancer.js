// Instanced voxel-part helper. Each part is one unit-box instance owned by a dynamic
// Matrix4; the owning system writes its owner matrices each frame and calls update().
// Lit parts and HDR glow parts are collected into two InstancedMeshes (2 draw calls).

import * as THREE from 'three';
import { resolveRGB, glow } from '../core/voxel.js';

const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
const _matrix = new THREE.Matrix4();

export class InstancedVoxels {
  constructor(name = 'voxel-instances') {
    this.name = name;
    this.owners = [];
    this.parts = [];
    this.lit = null;
    this.glow = null;
    this.group = new THREE.Group();
    this.group.name = name;
  }

  /** Create a movable owner frame and return its index. */
  addOwner() {
    this.owners.push(new THREE.Matrix4());
    return this.owners.length - 1;
  }

  owner(index) {
    return this.owners[index];
  }

  _local(center, size) {
    const local = new THREE.Matrix4();
    local.makeScale(size[0], size[1], size[2]);
    local.setPosition(center[0], center[1], center[2]);
    return local;
  }

  _push(owner, basic, center, size, rgb) {
    this.parts.push({
      owner,
      basic,
      local: this._local(center, size),
      color: [rgb[0], rgb[1], rgb[2]],
      mesh: null,
      index: -1,
    });
  }

  /** Lit box; yBottom follows the VoxelBatch convention (y is the bottom face). */
  addBox(owner, x, yBottom, z, w, h, d, color) {
    this._push(owner, false, [x, yBottom + h / 2, z], [w, h, d], resolveRGB(color));
  }

  /** Lit box centred on its coordinates. */
  addCenterBox(owner, x, y, z, w, h, d, color) {
    this._push(owner, false, [x, y, z], [w, h, d], resolveRGB(color));
  }

  /** HDR emissive box, bottom-y convention. */
  addGlowBox(owner, x, yBottom, z, w, h, d, hex, intensity = 1) {
    this._push(owner, true, [x, yBottom + h / 2, z], [w, h, d], glow(hex, intensity));
  }

  /** HDR emissive box centred on its coordinates. */
  addCenterGlowBox(owner, x, y, z, w, h, d, hex, intensity = 1) {
    this._push(owner, true, [x, y, z], [w, h, d], glow(hex, intensity));
  }

  build(options = {}) {
    const litParts = [];
    const glowParts = [];
    for (let i = 0; i < this.parts.length; i++) {
      const part = this.parts[i];
      if (part.basic) {
        part.index = glowParts.length;
        glowParts.push(part);
      } else {
        part.index = litParts.length;
        litParts.push(part);
      }
    }

    const makeMesh = (parts, basic) => {
      if (parts.length === 0) return null;
      const material = basic
        ? new THREE.MeshBasicMaterial({ toneMapped: false, fog: true })
        : new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: options.roughness ?? 0.7,
            metalness: options.metalness ?? 0.08,
          });
      const mesh = new THREE.InstancedMesh(UNIT_BOX, material, parts.length);
      mesh.name = `${this.name}-${basic ? 'glow' : 'lit'}`;
      mesh.frustumCulled = false;
      mesh.castShadow = basic ? false : options.castShadow ?? true;
      mesh.receiveShadow = basic ? false : options.receiveShadow ?? false;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      const color = new THREE.Color();
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        part.mesh = mesh;
        color.setRGB(part.color[0], part.color[1], part.color[2]);
        mesh.setColorAt(i, color);
      }
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      return mesh;
    };

    this.lit = makeMesh(litParts, false);
    this.glow = makeMesh(glowParts, true);
    if (this.lit) this.group.add(this.lit);
    if (this.glow) this.group.add(this.glow);
    this.update();
    return this;
  }

  /** Refresh instance matrices from the current owner transforms. */
  update() {
    const parts = this.parts;
    const owners = this.owners;
    if (!this.lit && !this.glow) return;
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      _matrix.multiplyMatrices(owners[part.owner], part.local);
      part.mesh.setMatrixAt(part.index, _matrix);
    }
    if (this.lit) this.lit.instanceMatrix.needsUpdate = true;
    if (this.glow) this.glow.instanceMatrix.needsUpdate = true;
  }
}
