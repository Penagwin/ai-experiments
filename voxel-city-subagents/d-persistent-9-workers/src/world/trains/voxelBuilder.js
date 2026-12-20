// Minimal merged-geometry builder for the voxel rail infrastructure and the
// car models. Every primitive writes flat-shaded triangles; one MeshBuilder
// becomes one BufferGeometry (one draw call).

import * as THREE from 'three';

const colorCache = new Map();
export function linColor(hex) {
  let c = colorCache.get(hex);
  if (!c) {
    const col = new THREE.Color(hex);
    c = { r: col.r, g: col.g, b: col.b };
    colorCache.set(hex, c);
  }
  return c;
}

const IDENTITY = {
  right: [1, 0, 0],
  up: [0, 1, 0],
  fwd: [0, 0, 1],
};

export function frameBasis(f) {
  return {
    right: [f.sx, 0, f.sz],
    up: [0, 1, 0],
    fwd: [f.tx, 0, f.tz],
  };
}

export function basisAtY(angle) {
  const s = Math.sin(angle);
  const c = Math.cos(angle);
  return {
    right: [c, 0, -s],
    up: [0, 1, 0],
    fwd: [s, 0, c],
  };
}

export class MeshBuilder {
  constructor(useUV = false) {
    this.positions = [];
    this.normals = [];
    this.colors = [];
    this.uvs = useUV ? [] : null;
    this.indices = [];
    this.count = 0;
    this.useUV = useUV;
  }

  vertex(x, y, z, nx, ny, nz, color, u = 0, v = 0) {
    this.positions.push(x, y, z);
    this.normals.push(nx, ny, nz);
    const c = linColor(color);
    this.colors.push(c.r, c.g, c.b);
    if (this.useUV) this.uvs.push(u, v);
    return this.count++;
  }

  addTri(a, b, c, color, ua, ub, uc) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    const ia = this.vertex(a[0], a[1], a[2], nx, ny, nz, color, ua ? ua[0] : 0, ua ? ua[1] : 0);
    const ib = this.vertex(b[0], b[1], b[2], nx, ny, nz, color, ub ? ub[0] : 0, ub ? ub[1] : 0);
    const ic = this.vertex(c[0], c[1], c[2], nx, ny, nz, color, uc ? uc[0] : 0, uc ? uc[1] : 0);
    this.indices.push(ia, ib, ic);
  }

  /** Quad (a,b,c,d) counter-clockwise seen from outside. */
  addQuad(a, b, c, d, color, uvs = null) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz);
    if (nl < 1e-10) return;
    nx /= nl; ny /= nl; nz /= nl;
    const u0 = uvs ? uvs[0] : null;
    const u1 = uvs ? uvs[1] : null;
    const u2 = uvs ? uvs[2] : null;
    const u3 = uvs ? uvs[3] : null;
    const ia = this.vertex(a[0], a[1], a[2], nx, ny, nz, color, u0 ? u0[0] : 0, u0 ? u0[1] : 0);
    const ib = this.vertex(b[0], b[1], b[2], nx, ny, nz, color, u1 ? u1[0] : 0, u1 ? u1[1] : 0);
    const ic = this.vertex(c[0], c[1], c[2], nx, ny, nz, color, u2 ? u2[0] : 0, u2 ? u2[1] : 0);
    const id = this.vertex(d[0], d[1], d[2], nx, ny, nz, color, u3 ? u3[0] : 0, u3 ? u3[1] : 0);
    this.indices.push(ia, ib, ic, ia, ic, id);
  }

  /** Quad with automatic winding so its normal agrees with desiredNormal. */
  addQuadFacing(a, b, c, d, color, desiredNormal, uvs = null) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    const dot = nx * desiredNormal[0] + ny * desiredNormal[1] + nz * desiredNormal[2];
    if (dot < 0) this.addQuad(a, d, c, b, color, uvs ? [uvs[0], uvs[3], uvs[2], uvs[1]] : null);
    else this.addQuad(a, b, c, d, color, uvs);
  }

  /**
   * Axis-oriented box. center [x,y,z], size [lateral, vertical, forward].
   * opts.basis = {right, up, fwd}; opts.faceColors = {right,left,top,bottom,front,back}.
   */
  addBox(center, size, color, opts = {}) {
    const basis = opts.basis || IDENTITY;
    const R = basis.right, U = basis.up, F = basis.fwd;
    const hx = size[0] / 2, hy = size[1] / 2, hz = size[2] / 2;
    const [cx, cy, cz] = center;
    const fc = opts.faceColors || {};
    const p = (sr, su, sf) => [
      cx + R[0] * hx * sr + U[0] * hy * su + F[0] * hz * sf,
      cy + R[1] * hx * sr + U[1] * hy * su + F[1] * hz * sf,
      cz + R[2] * hx * sr + U[2] * hy * su + F[2] * hz * sf,
    ];
    const cRight = fc.right ?? color;
    const cLeft = fc.left ?? color;
    const cTop = fc.top ?? color;
    const cBottom = fc.bottom ?? color;
    const cFront = fc.front ?? color;
    const cBack = fc.back ?? color;

    // +right (normal = up x fwd = right)
    this.addQuad(p(1, -1, -1), p(1, 1, -1), p(1, 1, 1), p(1, -1, 1), cRight);
    // -right
    this.addQuad(p(-1, -1, 1), p(-1, 1, 1), p(-1, 1, -1), p(-1, -1, -1), cLeft);
    // +up (normal = fwd x right)
    this.addQuad(p(-1, 1, -1), p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), cTop);
    // -up
    this.addQuad(p(-1, -1, 1), p(-1, -1, -1), p(1, -1, -1), p(1, -1, 1), cBottom);
    // +fwd (normal = right x up)
    this.addQuad(p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1), p(-1, -1, 1), cFront);
    // -fwd
    this.addQuad(p(-1, -1, -1), p(-1, 1, -1), p(1, 1, -1), p(1, -1, -1), cBack);
  }

  /** Box beam between two world points. */
  addBeam(p0, p1, width, height, color, opts = {}) {
    let fx = p1[0] - p0[0], fy = p1[1] - p0[1], fz = p1[2] - p0[2];
    const len = Math.hypot(fx, fy, fz);
    if (len < 1e-6) return;
    fx /= len; fy /= len; fz /= len;
    let ux = opts.up ? opts.up[0] : 0;
    let uy = opts.up ? opts.up[1] : 1;
    let uz = opts.up ? opts.up[2] : 0;
    const dot = ux * fx + uy * fy + uz * fz;
    if (Math.abs(dot) > 0.97) { ux = 0; uy = 0; uz = 1; }
    // right = normalize(upHint x fwd)
    let rx = uy * fz - uz * fy;
    let ry = uz * fx - ux * fz;
    let rz = ux * fy - uy * fx;
    const rl = Math.hypot(rx, ry, rz) || 1;
    rx /= rl; ry /= rl; rz /= rl;
    // up = fwd x right
    const nx = fy * rz - fz * ry;
    const ny = fz * rx - fx * rz;
    const nz = fx * ry - fy * rx;
    const center = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2];
    this.addBox(center, [width, height, len], color, {
      basis: { right: [rx, ry, rz], up: [nx, ny, nz], fwd: [fx, fy, fz] },
      faceColors: opts.faceColors,
    });
  }

  buildGeometry() {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(this.normals, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
    if (this.useUV) geo.setAttribute('uv', new THREE.Float32BufferAttribute(this.uvs, 2));
    geo.setIndex(this.indices);
    geo.computeBoundingSphere();
    geo.computeBoundingBox();
    return geo;
  }

  get triangleCount() {
    return this.indices.length / 3;
  }
}
