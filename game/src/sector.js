// Veil Survey — the sector itself: where every world sits, what it is, what it
// hides, and the drifting asteroids. This file builds the map; it never moves
// the ship or draws anything.

import { ASTEROIDS, DISCOVERIES, SECTOR, WORLD_DEFS } from './config.js';
import { mulberry32, range } from './random.js';

const WORLD_RADII = {
  ice: 34, desert: 38, lava: 36, rock: 28, jungle: 42, ocean: 44,
  ringed: 46, storm: 40, ruin: 36, hidden: 52,
};

/** Build a fresh sector from a seed. Worlds start unrevealed and unsurveyed. */
export function buildSector(seed) {
  const rng = mulberry32(seed);
  const cx = SECTOR.width / 2;
  const cy = SECTOR.height / 2;
  const worlds = WORLD_DEFS.map((def) => {
    const x = cx + Math.cos(def.angle) * def.dist;
    const y = cy + Math.sin(def.angle) * def.dist * 0.72;
    const discovery = DISCOVERIES[def.kind];
    return {
      ...def,
      x, y,
      radius: WORLD_RADII[def.kind] ?? 34,
      revealed: false,
      surveyed: false,
      surveyProgress: 0,
      discoveryText: discovery.text,
      effect: discovery.effect,
      effectAmount: discovery.amount,
      // A slow spin so worlds feel alive; a phase so craters/clouds differ.
      spin: range(rng, 0.05, 0.3),
      phase: range(rng, 0, Math.PI * 2),
    };
  });
  const asteroids = [];
  for (let i = 0; i < ASTEROIDS; i += 1) {
    const angle = range(rng, 0, Math.PI * 2);
    // Keep the rocks out of the beacon's neighbourhood: the ship starts there,
    // and being shelled while still reading the briefing is not a game.
    const dist = range(rng, 320, 1150);
    asteroids.push({
      x: cx + Math.cos(angle) * dist,
      y: cy + Math.sin(angle) * dist * 0.72,
      vx: range(rng, -9, 9),
      vy: range(rng, -7, 7),
      radius: range(rng, 7, 18),
      spin: range(rng, -0.6, 0.6),
      angle: range(rng, 0, Math.PI * 2),
    });
  }
  const stars = [];
  for (let i = 0; i < 340; i += 1) {
    stars.push({
      x: range(rng, 0, SECTOR.width),
      y: range(rng, 0, SECTOR.height),
      size: range(rng, 0.5, 2.1),
      depth: range(rng, 0.25, 1),
      twinkle: range(rng, 0, Math.PI * 2),
    });
  }
  const nebulae = [];
  const hues = [222, 268, 190, 320];
  for (let i = 0; i < 7; i += 1) {
    nebulae.push({
      x: range(rng, 150, SECTOR.width - 150),
      y: range(rng, 150, SECTOR.height - 150),
      radius: range(rng, 220, 480),
      hue: hues[i % hues.length],
      alpha: range(rng, 0.05, 0.1),
    });
  }
  return {
    seed,
    centre: { x: cx, y: cy },
    worlds,
    asteroids,
    stars,
    nebulae,
    // The relay beacon sits at the centre: home base, refuel point, finish line.
    beacon: { x: cx, y: cy, radius: 26 },
  };
}

/** Total chart points in the sector (hidden world included). */
export function totalChartPoints(sector) {
  return sector.worlds.reduce((sum, w) => sum + w.chart, 0);
}

/** The nearest world to a point, or null when none is within `maxDist`. */
export function nearestWorld(sector, x, y, maxDist) {
  let best = null;
  let bestDist = maxDist;
  for (const world of sector.worlds) {
    if (world.hidden && !world.revealed) continue;
    const d = Math.hypot(world.x - x, world.y - y) - world.radius;
    if (d < bestDist) { best = world; bestDist = d; }
  }
  return best;
}

/** Reveal every world inside a scan pulse centred on (x, y). Returns the newly revealed. */
export function revealInRadius(sector, x, y, radius) {
  const found = [];
  for (const world of sector.worlds) {
    if (world.revealed) continue;
    // The hidden world never answers a scan: only the ancient beacon can
    // put it on the chart.
    if (world.hidden) continue;
    if (Math.hypot(world.x - x, world.y - y) <= radius + world.radius) {
      world.revealed = true;
      found.push(world);
    }
  }
  return found;
}

/** The hidden world, once its beacon has spoken. */
export function revealHiddenWorld(sector) {
  const hidden = sector.worlds.find((w) => w.hidden);
  if (hidden && !hidden.revealed) {
    hidden.revealed = true;
    return hidden;
  }
  return null;
}
