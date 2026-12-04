// Veil Survey — every number that tunes the game lives here, so the rules can be
// read (and re-balanced) in one place. Nothing in here draws or listens; it only
// declares the sector, the ship and the mission clock.

export const SECTOR = {
  width: 2600,
  height: 1800,
  seed: 7,
  // Mission clock: 8 real minutes, shown as mm:ss counting down.
  missionSeconds: 480,
  chartTarget: 80,
  // A world counts as surveyed after this many seconds held close and slow.
  surveySeconds: 2.6,
  surveyRadius: 118,
  surveyMaxSpeed: 46,
  scanRadius: 420,
  scanCost: 2,
  scanCooldown: 2.0,
  beaconRefuelPerSecond: 9,
  beaconDockRadius: 110,
};

export const SHIP = {
  thrust: 240,
  // Gentle drag so drift decays slowly: the ship keeps gliding, it never stops dead.
  drag: 0.12,
  maxSpeed: 340,
  fuelBurnPerSecond: 1.15,
  radius: 14,
  startFuel: 100,
  startHull: 100,
};

// One entry per world. `ring` is distance from the beacon (1 near, 3 far);
// `chart` is the chart points surveying it pays; `kind` picks its look and its
// discovery text in sector.js. Names are original to this game.
export const WORLD_DEFS = [
  { name: 'Tessell', kind: 'ice', ring: 1, chart: 6, angle: 0.6, dist: 330 },
  { name: 'Brine', kind: 'desert', ring: 1, chart: 6, angle: 2.4, dist: 350 },
  { name: 'Cinder', kind: 'lava', ring: 1, chart: 7, angle: 4.1, dist: 320 },
  { name: 'Mote', kind: 'rock', ring: 1, chart: 5, angle: 5.5, dist: 360 },
  { name: 'Vireo', kind: 'jungle', ring: 2, chart: 10, angle: 1.2, dist: 620 },
  { name: 'Halcyon', kind: 'ocean', ring: 2, chart: 10, angle: 2.9, dist: 640 },
  { name: 'Sable', kind: 'ringed', ring: 2, chart: 11, angle: 4.4, dist: 610 },
  { name: 'Aurora', kind: 'storm', ring: 2, chart: 12, angle: 5.8, dist: 650 },
  { name: 'Ondine', kind: 'ice', ring: 3, chart: 16, angle: 0.3, dist: 950 },
  { name: 'Vesper', kind: 'ruin', ring: 3, chart: 18, angle: 1.9, dist: 980 },
  { name: 'Nadir', kind: 'lava', ring: 3, chart: 17, angle: 3.5, dist: 960 },
  { name: 'Choir', kind: 'ringed', ring: 3, chart: 19, angle: 5.1, dist: 990 },
  // The hidden world: it is not on the chart at all until the beacon on Vesper
  // is surveyed. Its chart value is the biggest in the sector.
  { name: 'Erebus Prime', kind: 'hidden', ring: 3, chart: 24, angle: 4.9, dist: 1120, hidden: true },
];

// What each kind of world hides: the discovery that lands in the log and the
// effect it has on the next move. `effect` is one of: fuel, samples, data,
// beacon (reveals the hidden world), storm (hull damage), none.
export const DISCOVERIES = {
  ice: { text: 'Subglacial ocean — liquid water under the ice. Prime colony water source.', effect: 'data', amount: 12 },
  desert: { text: 'Buried fuel cache in the dunes — old prospector stash, still good.', effect: 'fuel', amount: 26 },
  lava: { text: 'Magma vents rich in rare metals. Samples will make the geologists weep.', effect: 'samples', amount: 3 },
  rock: { text: 'Cratered, airless, honest rock. Nothing hiding here — chart it and move on.', effect: 'data', amount: 6 },
  jungle: { text: 'Chlorophyll canopy planet-wide. Breathable air at the equator.', effect: 'data', amount: 14 },
  ocean: { text: 'Shallow warm seas, tidal pools full of microbial mats. Life, of a sort.', effect: 'samples', amount: 4 },
  ringed: { text: 'Ring system of pure water ice — a refuelling stop for the whole fleet.', effect: 'fuel', amount: 30 },
  storm: { text: 'Lightning storms scour the surface — the survey drone took a hit.', effect: 'storm', amount: 14 },
  ruin: { text: 'ANCIENT BEACON — not ours, not anyone’s. It is broadcasting coordinates.', effect: 'beacon', amount: 0 },
  hidden: { text: 'EREBUS PRIME — a world that was never on any chart. The fleet will want this one.', effect: 'data', amount: 30 },
};

export const ASTEROIDS = 26;

export const SCORE = {
  perChartPoint: 10,
  perData: 2,
  perSample: 25,
  timeBonusPerSecondLeft: 1,
  returnBonus: 150,
};
