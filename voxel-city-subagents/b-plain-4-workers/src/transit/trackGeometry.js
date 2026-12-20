// Static track geometry for both rail circuits (viaduct ribbon + metro piers).

import { VoxelBatch, glow } from '../core/voxel.js';
import { addPathBox, addPathBoxWorldY } from './buildUtils.js';

const RAIL_CENTER = -0.17;
const RAIL_H = 0.14;
const RAIL_W = 0.14;
const SLEEPER_CENTER = -0.29;
const SLEEPER_H = 0.1;
const DECK_CENTER = -0.46;
const DECK_H = 0.24;
const GIRDER_CENTER = -0.555;
const GIRDER_H = 0.46;

function addTrackCore(line, path, lit, glowBatch) {
  const isSky = line.kind === 'sky';
  const deckW = isSky ? 3.4 : 3.0;
  const deckHalf = deckW / 2;
  const gauge = line.trackGauge;
  const L = path.length;

  const deckColor = isSky ? '#343a58' : '#6e7392';
  const deckTop = isSky ? '#5a6182' : '#9da2c0';
  const girderColor = isSky ? '#2b304c' : '#565c7f';
  const ribColor = isSky ? '#232841' : '#3a3f5e';
  const railBase = isSky ? '#59617c' : '#6d7591';
  const railTop = '#d8deef';
  const sleeperColor = isSky ? '#5b4e54' : '#666c8a';

  const segLenTarget = isSky ? 2.4 : 1.8;
  const segCount = Math.max(8, Math.round(L / segLenTarget));
  const segLen = L / segCount;
  const boxLen = segLen + 0.07;

  for (let i = 0; i < segCount; i++) {
    const s = (i + 0.5) * segLen;
    // deck slab
    addPathBox(lit, path, s, 0, DECK_CENTER, deckW, DECK_H, boxLen, deckColor, {
      topColor: deckTop,
      jitter: 0.03,
      seed: i * 3,
    });
    // twin steel rails
    for (const side of [-1, 1]) {
      addPathBox(
        lit,
        path,
        s,
        side * (gauge / 2),
        RAIL_CENTER,
        RAIL_W,
        RAIL_H,
        boxLen,
        railBase,
        { topColor: railTop, jitter: 0.015, seed: i * 5 + side },
      );
    }
    // side girders with a line-coloured top lip + outer painted stripe
    for (const side of [-1, 1]) {
      addPathBox(
        lit,
        path,
        s,
        side * (deckHalf - 0.11),
        GIRDER_CENTER,
        0.22,
        GIRDER_H,
        boxLen,
        girderColor,
        { topColor: line.color, jitter: 0.025, seed: i * 7 + side },
      );
      addPathBox(
        lit,
        path,
        s,
        side * (deckHalf + 0.028),
        -0.56,
        0.055,
        0.13,
        boxLen,
        line.color,
        { jitter: 0.01, seed: i * 11 + side },
      );
    }
    // under-deck spine
    addPathBox(lit, path, s, 0, -0.66, 0.3, 0.16, boxLen, ribColor, {
      jitter: 0.02,
      seed: i * 13,
    });

    if (isSky) {
      // warm-mauve underglow strips running along both deck edges
      for (const side of [-1, 1]) {
        addPathBox(
          glowBatch,
          path,
          s,
          side * (deckHalf + 0.02),
          -0.84,
          0.065,
          0.07,
          boxLen,
          glow(line.glowColor, 1.95),
        );
      }
    } else {
      // cyan guide strip riding the girder top + dim underglow
      for (const side of [-1, 1]) {
        addPathBox(
          glowBatch,
          path,
          s,
          side * (deckHalf - 0.11),
          -0.295,
          0.1,
          0.07,
          boxLen,
          glow(line.glowColor, 1.95),
        );
        addPathBox(
          glowBatch,
          path,
          s,
          side * (deckHalf - 0.42),
          -0.665,
          0.06,
          0.05,
          boxLen,
          glow(line.color, 1.5),
        );
      }
    }
  }

  // Sleepers / ties
  const sleeperStep = 1.55;
  const sleeperCount = Math.floor(L / sleeperStep);
  const sleeperW = gauge + 0.76;
  for (let k = 0; k < sleeperCount; k++) {
    const s = 0.55 + k * sleeperStep;
    addPathBox(
      lit,
      path,
      s,
      0,
      SLEEPER_CENTER,
      sleeperW,
      SLEEPER_H,
      0.3,
      sleeperColor,
      { topColor: isSky ? '#7c6a70' : '#888eaa', jitter: 0.07, seed: k * 17 },
    );
  }

  // Cross ribs below the deck
  const ribStep = isSky ? 2.8 : 2.6;
  const ribCount = Math.floor(L / ribStep);
  for (let k = 0; k < ribCount; k++) {
    const s = 1.1 + k * ribStep;
    addPathBox(lit, path, s, 0, -0.735, deckW + (isSky ? 0.2 : 0.34), 0.13, 0.22, ribColor, {
      jitter: 0.04,
      seed: k * 19,
    });
  }
}

function addSkyKeels(line, path, lit, glowBatch) {
  const L = path.length;
  const count = Math.max(6, Math.round(L / 11.4));
  const step = L / count;
  const cyan = glow('#8fe8ff', 1.85);
  const warm = glow(line.glowColor, 1.7);
  for (let k = 0; k < count; k++) {
    const s = (k + 0.5) * step;
    // struts from deck to keel pod
    for (const side of [-1, 1]) {
      addPathBox(lit, path, s, side * 0.45, -0.8, 0.34, 0.52, 0.9, '#262b45', {
        jitter: 0.03,
        seed: k * 23 + side,
      });
    }
    // stepped keel pod hanging ~1.3m below the deck underside
    addPathBox(lit, path, s, 0, -1.2, 1.55, 0.55, 2.25, '#2b304c', {
      topColor: '#4a5078',
      jitter: 0.03,
      seed: k * 29,
    });
    addPathBox(lit, path, s, 0, -1.64, 0.9, 0.36, 1.35, '#242944', {
      jitter: 0.03,
      seed: k * 31,
    });
    addPathBox(glowBatch, path, s, 0, -1.855, 0.52, 0.06, 0.9, cyan);
    // inner glow face of the keel
    for (const side of [-1, 1]) {
      addPathBox(glowBatch, path, s, side * 0.79, -1.2, 0.05, 0.34, 1.8, cyan);
      // lateral fins in line colour, kept inside the 1.8m envelope
      addPathBox(lit, path, s, side * 1.44, -1.05, 0.24, 0.36, 1.45, line.color, {
        topColor: line.glowColor,
        jitter: 0.02,
        seed: k * 37 + side,
      });
      // outrigger pods + underside marker
      addPathBox(lit, path, s, side * 1.63, -0.8, 0.3, 0.26, 0.95, '#2a304c', {
        topColor: line.color,
        jitter: 0.02,
        seed: k * 41 + side,
      });
      addPathBox(glowBatch, path, s, side * 1.63, -0.965, 0.24, 0.06, 0.55, warm);
    }
  }
}

function addMetroPiers(line, path, lit, glowBatch) {
  const L = path.length;
  const count = Math.max(8, Math.round(L / 8.0));
  const step = L / count;
  const concrete = '#8f92ac';
  const concreteLight = '#b4b4cb';
  const concreteDark = '#727694';
  const capGlow = glow(line.glowColor, 1.9);

  for (let k = 0; k < count; k++) {
    const s = (k + 0.5) * step;
    // footing 0..0.45
    addPathBoxWorldY(lit, path, s, 0, 0.225, 2.5, 0.45, 2.5, concreteDark, {
      topColor: concrete,
      jitter: 0.04,
      seed: k * 43,
    });
    // base block 0.45..1.25
    addPathBoxWorldY(lit, path, s, 0, 0.85, 1.65, 0.8, 1.65, concrete, {
      topColor: concreteLight,
      jitter: 0.03,
      seed: k * 47,
    });
    // shaft 1.25..8.75
    addPathBoxWorldY(lit, path, s, 0, 5.0, 1.0, 7.5, 1.0, concrete, {
      topColor: concreteLight,
      jitter: 0.04,
      seed: k * 53,
    });
    // pilasters / fluting
    for (const side of [-1, 1]) {
      addPathBoxWorldY(lit, path, s, side * 0.52, 5.0, 0.22, 6.8, 0.52, concreteLight, {
        jitter: 0.03,
        seed: k * 59 + side,
      });
    }
    // cream base collar + cyan accent collar
    addPathBoxWorldY(lit, path, s, 0, 1.42, 1.22, 0.18, 1.22, '#f1e0c8', {
      jitter: 0.02,
      seed: k * 61,
    });
    addPathBoxWorldY(lit, path, s, 0, 5.05, 1.16, 0.24, 1.16, line.color, {
      topColor: line.glowColor,
      jitter: 0.02,
      seed: k * 67,
    });
    // crosshead 8.75..9.35
    addPathBoxWorldY(lit, path, s, 0, 9.05, 2.95, 0.6, 0.9, concrete, {
      topColor: concreteLight,
      jitter: 0.03,
      seed: k * 71,
    });
    // bearing cap 9.35..9.82 (meets deck underside)
    addPathBoxWorldY(lit, path, s, 0, 9.585, 1.7, 0.47, 0.85, '#4c5272', {
      topColor: '#7d84a6',
      jitter: 0.03,
      seed: k * 73,
    });
    // small cyan marker lights on the crosshead tips
    for (const side of [-1, 1]) {
      addPathBoxWorldY(
        glowBatch,
        path,
        s,
        side * 1.22,
        9.4,
        0.17,
        0.09,
        0.26,
        capGlow,
      );
    }
  }
}

export function buildTrack(line, path) {
  const lit = new VoxelBatch();
  const glowBatch = new VoxelBatch({ faceShade: false });

  addTrackCore(line, path, lit, glowBatch);
  if (line.kind === 'sky') addSkyKeels(line, path, lit, glowBatch);
  else addMetroPiers(line, path, lit, glowBatch);

  return {
    lit,
    glow: glowBatch,
    boxes: lit.boxCount + glowBatch.boxCount,
  };
}
