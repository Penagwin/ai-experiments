import { mulberry32 } from '../core/math.js';
import { T_OPAQUE, T_GLOW } from '../core/voxelworld.js';

/**
 * Farlands: a horizon band of distant islets and floating sky rocks at
 * radius ~260-680. Every airship lane stays inside radius ~150, so nothing
 * here can ever be crossed by a route. Pure scenery baked into the same
 * merged voxel mesh as the city (no runtime systems touch it); fog turns the
 * far end of the band into soft silhouettes for aerial perspective.
 */
export function buildFarlands(world, seed = 99) {
  const rng = mulberry32(seed * 7919 + 13);
  const rock = [0x6a6258, 0x5d564c, 0x746a5c];
  const grass = [0x4a6b3a, 0x557a42, 0x3f5c33];
  const N = 16;
  for (let i = 0; i < N; i++) {
    const ang = (i / N) * Math.PI * 2 + (rng() - 0.5) * 0.45;
    const dist = 260 + rng() * 420;
    const cx = Math.round(Math.cos(ang) * dist);
    const cz = Math.round(Math.sin(ang) * dist);
    const sky = rng() < 0.3;
    const r = 5 + Math.round(rng() * 7);
    const h = sky ? 4 + Math.round(rng() * 5) : 8 + Math.round(rng() * 12);
    const baseY = sky ? 26 + Math.round(rng() * 38) : -8 - Math.round(rng() * 10);
    islet(world, rng, cx, cz, baseY, r, h, sky, rock, grass);
  }
  // two landmarks so the band has readable shapes at mid distance
  lighthouseIsle(world, rng, 300, -0.55, rock, grass);
  windmillIsle(world, rng, -340, 2.35, rock, grass);
}

function islet(world, rng, cx, cz, baseY, r, h, sky, rock, grass) {
  const rockC = rock[(rng() * rock.length) | 0];
  const grassC = grass[(rng() * grass.length) | 0];
  const layers = 4;
  let y = baseY;
  for (let l = 0; l < layers; l++) {
    const rr = Math.max(2, Math.round(r * (1 - l / (layers + 1))));
    const lh = Math.max(2, Math.round(h / layers));
    world.boxShell(cx - rr, y, cz - rr, cx + rr, y + lh - 1, cz + rr, rockC);
    if (l === layers - 1) {
      // grassy top disc
      world.box(cx - rr + 1, y + lh - 1, cz - rr + 1, cx + rr - 1, y + lh - 1, cz + rr - 1, grassC);
    } else {
      world.boxShell(cx - rr + 1, y + lh - 1, cz - rr + 1, cx + rr - 1, y + lh - 1, cz + rr - 1, rockC);
    }
    y += lh;
  }
  if (sky) {
    // hanging spike under a floating rock
    world.box(cx - 1, baseY - 4, cz - 1, cx + 1, baseY - 1, cz + 1, rockC);
    world.box(cx - 2, baseY - 2, cz - 2, cx + 2, baseY - 1, cz + 2, rockC);
    return;
  }
  const topY = y;
  // a couple of tree blobs on grassy islets
  const trees = 2 + ((rng() * 3) | 0);
  for (let t = 0; t < trees; t++) {
    const tx = cx + ((rng() * (r - 3)) | 0) * (rng() < 0.5 ? -1 : 1);
    const tz = cz + ((rng() * (r - 3)) | 0) * (rng() < 0.5 ? -1 : 1);
    world.box(tx, topY, tz, tx, topY + 1, tz, 0x4a3524);
    world.box(tx - 1, topY + 2, tz - 1, tx + 1, topY + 3, tz + 1, grass[(rng() * grass.length) | 0]);
  }
  // occasional ruin / tower with lit windows
  if (rng() < 0.55) {
    const tx = cx + ((rng() * 3) | 0) - 1;
    const tz = cz + ((rng() * 3) | 0) - 1;
    const th = 4 + ((rng() * 5) | 0);
    world.boxShell(tx - 1, topY, tz - 1, tx + 1, topY + th, tz + 1, 0x8a8074);
    world.box(tx - 1, topY + th, tz - 1, tx + 1, topY + th, tz + 1, 0x6e3226);
    world.box(tx + 1, topY + 2, tz, tx + 1, topY + 2, tz, 0xffd98a, T_GLOW);
  }
}

function lighthouseIsle(world, rng, dist, ang, rock, grass) {
  const cx = Math.round(Math.cos(ang) * dist);
  const cz = Math.round(Math.sin(ang) * dist);
  const rockC = rock[0];
  world.boxShell(cx - 6, -8, cz - 6, cx + 6, -3, cz + 6, rockC);
  world.boxShell(cx - 5, -2, cz - 5, cx + 5, 2, cz + 5, rockC);
  world.box(cx - 4, 3, cz - 4, cx + 4, 3, cz + 4, grass[0]);
  world.cylinder(cx, 4, cz, 2, 12, 0xd8d2c4, T_OPAQUE, true, true);
  world.cylinder(cx, 9, cz, 2.1, 1, 0xa63d2f, T_OPAQUE, true, true);
  world.box(cx - 1, 16, cz - 1, cx + 1, 17, cz + 1, 0xffd98a, T_GLOW);
  world.box(cx - 2, 18, cz - 2, cx + 2, 18, cz + 2, 0x333338);
  void rng;
}

function windmillIsle(world, rng, dist, ang, rock, grass) {
  const cx = Math.round(Math.cos(ang) * dist);
  const cz = Math.round(Math.sin(ang) * dist);
  world.boxShell(cx - 6, -8, cz - 6, cx + 6, -3, cz + 6, rock[1]);
  world.boxShell(cx - 5, -2, cz - 5, cx + 5, 2, cz + 5, rock[1]);
  world.box(cx - 4, 3, cz - 4, cx + 4, 3, cz + 4, grass[1]);
  world.boxShell(cx - 2, 4, cz - 2, cx + 2, 9, cz + 2, 0x8a8074);
  world.box(cx - 2, 10, cz - 2, cx + 2, 10, cz + 2, 0x6e3226);
  // static sails: four blades crossing at a hub on the +z face
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const bx = Math.cos(a), by = Math.sin(a);
    for (let s = 1; s <= 3; s++) {
      world.box(Math.round(bx * s), 7 + Math.round(by * s), cz + 3, Math.round(bx * s), 7 + Math.round(by * s), cz + 3, 0x5f4229);
    }
  }
  void rng;
}