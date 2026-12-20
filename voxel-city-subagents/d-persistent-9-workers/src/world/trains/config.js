// Aurelia rail — shared traffic + visual configuration.
// Pure data (no DOM, no scene): imported by both the traffic controller and the
// visual builders so the simulation and the rendered trains always agree.

import { TRACK_Y, ROUTE_DEFS, CROSSINGS, STATIONS } from '../../layout.js';

export const TRACK = {
  y: TRACK_Y,             // rail top / wheel contact plane
  deckTop: 12.44,         // viaduct deck top surface (sleepers sit on this)
  deckBottom: 11.74,
  girderBottom: 10.95,
  sleeperTop: 12.74,
  railTop: TRACK_Y,
  railBase: 12.74,
  railGaugeHalf: 1.0,     // lateral offset of the two rails from centerline
  deckHalfWidth: 2.7,
  parapetInner: 2.35,
  platformEdge: 1.95,     // inner edge of station platforms (clear of 1.7 envelope)
  platformOuter: 4.95,
  platformTop: 13.9,
  canopyUnder: 21.6,      // roof underside (contract: >= 21.5)
  canopyRoofTop: 22.15,
  canopyLateral: 5.2,
  columnLateral: 3.55,    // >= 3.2 from centerline (inner face 3.26)
  cloudBase: -34,
};

export const TRAIN_SPEC = {
  carCount: 4,
  carLength: 4.3,
  carGap: 0.55,
  // Traffic envelope half-length: geometric half-length (18.85 / 2 = 9.425) plus
  // a margin for curve stretch and bogie-chord sagitta.
  halfLength: 10.2,
  bodyHalfLength: 9.425,
  halfWidth: 1.5,
  bogieHalfSpacing: 1.35,
  floor: 0.95,            // local y above rail top
  roof: 4.0,
  centerY: 15.5,          // world body center height reported in train state
};

export const TRAFFIC = {
  fixedDt: 1 / 60,
  maxFrameDt: 0.25,
  maxSubsteps: 16,
  followGap: 10.5,        // target bumper gap (contract minimum 8)
  minGap: 8.0,
  requestAhead: 20,       // start asking for a junction this far before its hold line
  signalOffset: 0.6,      // signal post sits this far before the nose hold line
  signalLateral: 2.35,
  holdEps: 0.05,
  arriveEps: 0.04,
  roomMargin: 0.75,       // extra distance beyond zone exit required before entering
  routes: {
    orbital: { vmax: 12.5, accel: 2.8, brake: 3.4 },
    meridian: { vmax: 15.0, accel: 2.8, brake: 3.4 },
  },
  dwell: [2.6, 3.0, 3.3],
};

// Initial arc positions: evenly spaced per route, deterministic, clear of all
// junction zones and station stops at t = 0.
export const INITIAL_POSITIONS = {
  orbital: [53.75, 152.85, 251.95],
  meridian: [121.5, 291.6, 461.7],
};

// Route display styling shared by station trim, signals and train liveries.
export const ROUTE_STYLE = {
  orbital: {
    color: ROUTE_DEFS.orbital.color,
    accent: ROUTE_DEFS.orbital.glow,
    glow: ROUTE_DEFS.orbital.glow,
    short: ROUTE_DEFS.orbital.short,
    platformTrim: 0xffc857,
    canopy: 0xf1e3c8,
  },
  meridian: {
    color: ROUTE_DEFS.meridian.color,
    accent: ROUTE_DEFS.meridian.glow,
    glow: ROUTE_DEFS.meridian.glow,
    short: ROUTE_DEFS.meridian.short,
    platformTrim: 0x59dcff,
    canopy: 0xe8eef4,
  },
};

// Train roster. `livery` keys are looked up by the rolling-stock builder.
export const TRAIN_DEFS = [
  {
    id: 'orb-1', name: 'Sunrise', routeId: 'orbital', livery: 'sunrise',
    color: '#ffc857',
  },
  {
    id: 'orb-2', name: 'Gilded', routeId: 'orbital', livery: 'gilded',
    color: '#ffb23e',
  },
  {
    id: 'orb-3', name: 'Copperline', routeId: 'orbital', livery: 'copper',
    color: '#e98562',
  },
  {
    id: 'mer-1', name: 'Zephyr', routeId: 'meridian', livery: 'zephyr',
    color: '#59dcff',
  },
  {
    id: 'mer-2', name: 'Aurora', routeId: 'meridian', livery: 'aurora',
    color: '#7de6ff',
  },
  {
    id: 'mer-3', name: 'Glacier', routeId: 'meridian', livery: 'glacier',
    color: '#3fc8ff',
  },
];

// Livery palettes (hex numbers). body/accent/stripe/roof/skirt/door/glow values
// are baked into per-car vertex colours by buildTrains.js.
export const LIVERIES = {
  sunrise: {
    body: 0xf1e3c8, lower: 0xd2734c, skirt: 0x3a3f52, roof: 0xf7ecd4,
    accent: 0xffc857, stripe: 0xe98562, door: 0x24406b, seat: 0xffd27a,
    nose: 0xffb23e, trim: 0x8a6a3c,
  },
  gilded: {
    body: 0x24406b, lower: 0xffc857, skirt: 0x1d2438, roof: 0x2f3d5e,
    accent: 0xffcf5a, stripe: 0xf1e3c8, door: 0x101a30, seat: 0xffe4a0,
    nose: 0xffcf5a, trim: 0xc79a3a,
  },
  copper: {
    body: 0xd2734c, lower: 0x2a9d9a, skirt: 0x33302e, roof: 0x58a896,
    accent: 0xffd98a, stripe: 0xf1e3c8, door: 0x22403f, seat: 0xffd27a,
    nose: 0xe8c07a, trim: 0x4f8e82,
  },
  zephyr: {
    body: 0xeef4f8, lower: 0x59dcff, skirt: 0x1c2d45, roof: 0xdfeaf2,
    accent: 0x3fc8ff, stripe: 0x24406b, door: 0x1b3557, seat: 0x9fe1ff,
    nose: 0x59dcff, trim: 0x3a7e9a,
  },
  aurora: {
    body: 0x24406b, lower: 0x7de6ff, skirt: 0x131e33, roof: 0x2c4a73,
    accent: 0x9fe1ff, stripe: 0xf2b4b0, door: 0x101a30, seat: 0xbff0ff,
    nose: 0x7de6ff, trim: 0x4a7fae,
  },
  glacier: {
    body: 0x4a5c7a, lower: 0xbfe6ff, skirt: 0x1f2839, roof: 0x6d819c,
    accent: 0x9fe1ff, stripe: 0x59dcff, door: 0x1d2a40, seat: 0xd6f3ff,
    nose: 0x9fe1ff, trim: 0x3a5a7a,
  },
};

// Per-station design kits so all nine stations read as distinct places.
export const STATION_KITS = {
  lumen: {
    routeId: 'orbital', roof: 0xf1e3c8, roofEdge: 0xffc857, ridge: 0xd9a53c,
    fascia: 0xffcf5a, body: 0xe4d3b2, column: 0xf7ecd4, canopyHalf: 9.5,
    roofHalf: 5.2, columns: [-8.2, -2.7, 2.7, 8.2], kiosk: true, clock: true,
    terminal: false,
  },
  solstice: {
    routeId: 'orbital', roof: 0xd2734c, roofEdge: 0xffb347, ridge: 0xf2c14e,
    fascia: 0xe98562, body: 0xf1e3c8, column: 0xe4d3b2, canopyHalf: 9.5,
    roofHalf: 5.2, columns: [-8.2, -2.7, 2.7, 8.2], vault: true, kiosk: false,
    terminal: false,
  },
  market: {
    routeId: 'orbital', roof: 0xf2c14e, roofEdge: 0xd2734c, ridge: 0xb9583f,
    fascia: 0xe98562, body: 0xe4d3b2, column: 0xd8b88a, canopyHalf: 9.3,
    roofHalf: 5.2, columns: [-8.0, -2.7, 2.7, 8.0], striped: true, kiosk: true,
    lanterns: true, terminal: false,
  },
  observatory: {
    routeId: 'orbital', roof: 0x315a8c, roofEdge: 0xffd98a, ridge: 0x58a896,
    fascia: 0x58a896, body: 0xe4d3b2, column: 0xd9cdb8, canopyHalf: 9.3,
    roofHalf: 5.2, columns: [-8.0, -2.7, 2.7, 8.0], dome: true, kiosk: false,
    terminal: false,
  },
  blossom: {
    routeId: 'meridian', roof: 0x315a8c, roofEdge: 0x67e0ff, ridge: 0xf58bb4,
    fascia: 0xf2b4b0, body: 0xf1e3c8, column: 0xffe4ea, canopyHalf: 9.3,
    roofHalf: 5.2, blossoms: true, terminal: true, cantilever: true,
    columns: [-7.6, 0, 7.6],
  },
  clover: {
    routeId: 'meridian', roof: 0x3d7a66, roofEdge: 0x67e0ff, ridge: 0x74b860,
    fascia: 0x58a896, body: 0xe4d3b2, column: 0xf1e3c8, canopyHalf: 8.2,
    roofHalf: 4.7, columns: [-6.6, 0, 6.6], kiosk: true, terminal: false,
  },
  mercat: {
    routeId: 'meridian', roof: 0x2a9d9a, roofEdge: 0x59dcff, ridge: 0x7de6ff,
    fascia: 0x4fc8c0, body: 0xf1e3c8, column: 0xe8eef4, canopyHalf: 9.5,
    roofHalf: 5.2, columns: [-8.2, -2.7, 2.7, 8.2], clerestory: true,
    terminal: false,
  },
  aerie: {
    routeId: 'meridian', roof: 0x24406b, roofEdge: 0x7de6ff, ridge: 0xd2a35a,
    fascia: 0x58a896, body: 0xe4d3b2, column: 0xdce6f2, canopyHalf: 9.4,
    roofHalf: 5.2, wingFins: true, beacon: true, terminal: true, cantilever: true,
    columns: [-7.7, 0, 7.7],
  },
  glassworks: {
    routeId: 'meridian', roof: 0x4a5c7a, roofEdge: 0xf2c14e, ridge: 0xffb45e,
    fascia: 0xd8b88a, body: 0xd9cdb8, column: 0x9c9488, canopyHalf: 9.3,
    roofHalf: 5.0, sawtooth: true, pipes: true, terminal: false,
    columns: [-8.0, -2.7, 2.7, 8.0],
  },
};

export function stationKit(stationId) {
  return STATION_KITS[stationId] || STATION_KITS.lumen;
}

export function junctionZonePad() {
  return CROSSINGS[0]?.zonePad ?? 4.6;
}
