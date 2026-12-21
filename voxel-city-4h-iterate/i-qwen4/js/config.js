// Shared configuration for the Nimbus Prime voxel city scene.
// All world modules read from this file; only the integrator (main.js)
// should change values here, and only with a good reason.

export const CONFIG = {
  seed: 20261221,

  // --- world scale -------------------------------------------------------
  islandRadius: 88,        // main floating island radius (voxel units)
  cityRadius: 74,          // buildings are kept inside this radius
  islandTopY: 0,           // top surface of the main island (walkable plane)
  islandDepth: 46,         // max depth of the rocky underside below islandTopY

  // --- day / night -------------------------------------------------------
  dayLength: 150,          // seconds for one full day-night cycle at 1x speed
  startTime: 0.30,         // initial time of day, 0..1 (0.25=sunrise-ish, 0.75=sunset-ish)

  // --- camera ------------------------------------------------------------
  orbit: {
    minDistance: 40,
    maxDistance: 340,
    autoRotateDelay: 10,   // seconds of idle before auto-rotate kicks in
    autoRotateSpeed: 0.4,
  },

  // --- railway -----------------------------------------------------------
  track: {
    // Closed Catmull-Rom loop. Points are (x, y, z) in world units.
    // The loop threads through the city; buildings keep clear of it.
    points: [
      [ 64,  9.5,   6],
      [ 52, 10.5,  40],
      [ 18, 11.5,  58],
      [-22, 10.5,  54],
      [-52,  9.5,  30],
      [-64,  8.5,  -6],
      [-46,  8.0, -40],
      [ -8,  9.0, -58],
      [ 32, 10.0, -48],
      [ 58, 10.0, -22],
    ],
    closed: true,
    tension: 0.5,          // catmull-rom tension
    samples: 600,          // arc-length samples used for curve tables

    railGauge: 1.6,        // distance between the two running rails
    trackYOffset: 0,       // extra height added to curve y for rail top

    stations: [
      { t: 0.08, name: 'CENTRAL', side: 1 },
      { t: 0.56, name: 'HARBORVIEW', side: -1 },
    ],

    cruiseSpeed: 15,       // units / second
    minGap: 30,            // minimum headway between the two trains (track distance)
    dwellTime: 4.5,        // seconds stopped at a station

    trains: [
      { id: 'A', colorA: 0xd8433a, colorB: 0xf2f0e6, startT: 0.02, cars: 3 },
      { id: 'B', colorA: 0x2e7fb8, colorB: 0xf2f0e6, startT: 0.52, cars: 3 },
    ],
  },

  // --- city layout -------------------------------------------------------
  city: {
    corridor: 8,           // buildings must be at least this far from the track centerline
    plazaRadius: 15,       // empty plaza around the central landmark tower
    block: 12,             // street grid pitch
    streetWidth: 4,        // road width within a block pitch
    treeCount: 240,
    lampSpacing: 11,
  },
};