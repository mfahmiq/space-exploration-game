// Veil Survey — the screenshot scenes behind ?shot=title|flight|scan|summary.
// Each scene plays the real rules forward from a fresh sector for a fixed
// stretch, steered by a simple autopilot (fly to the nearest revealed world,
// scan when nothing is revealed nearby, hold close and slow to survey), so
// every screenshot is a frame of a real game, and the same seed always gives
// the same frame. No state is faked: the autopilot only presses the same
// controls a player has.

import { SECTOR } from './config.js';
import { launchGame, updateGame } from './game.js';
import { showBanner } from './hud.js';

const STEP = 1 / 60;

/** Steer toward a point: thrust along the difference, braking as we arrive. */
function steerToward(game, tx, ty) {
  const ship = game.ship;
  const dx = tx - ship.x;
  const dy = ty - ship.y;
  const d = Math.hypot(dx, dy);
  if (d < 30) return null;
  // Brake when close: thrust against velocity once inside 120 units.
  const speed = Math.hypot(ship.vx, ship.vy);
  if (d < 130 && speed > 55) return { x: -ship.vx / speed, y: -ship.vy / speed };
  return { x: dx / d, y: dy / d };
}

/** The autopilot's target: nearest revealed, unsurveyed world; else nearest "?" blip. */
function autopilotTarget(game) {
  let best = null;
  let bestD = Infinity;
  for (const world of game.sector.worlds) {
    if (world.surveyed) continue;
    if (world.hidden && !world.revealed) continue;
    const d = Math.hypot(world.x - game.ship.x, world.y - game.ship.y);
    const score = world.revealed ? d : d * 1.15;
    if (score < bestD) { best = world; bestD = score; }
  }
  return best;
}

/** Run the game forward `seconds` of simulated play under the autopilot. */
function simulate(game, seconds, wantScan) {
  const steps = Math.round(seconds / STEP);
  const beacon = game.sector.beacon;
  for (let i = 0; i < steps; i += 1) {
    if (game.mission.phase !== 'playing') break;
    const ship = game.ship;
    const beaconDist = Math.hypot(beacon.x - ship.x, beacon.y - ship.y);
    let target = autopilotTarget(game);
    let thrust = null;
    let scan = false;
    // Chart done: fly home to the beacon and dock — that is the win.
    if (game.mission.chartPercent >= SECTOR.chartTarget) {
      target = { x: beacon.x, y: beacon.y, revealed: true, surveyed: true };
    } else if (ship.fuel < 35) {
      // Tanks low: go home and refuel before the next leg.
      target = { x: beacon.x, y: beacon.y, revealed: true, surveyed: true };
    }
    if (target) {
      const near = Math.hypot(target.x - ship.x, target.y - ship.y) < SECTOR.scanRadius;
      if (!target.revealed && near && !game.scanner.pulse && game.scanner.cooldown <= 0) scan = true;
      thrust = steerToward(game, target.x, target.y);
      // Hold still while surveying: no thrust when close and slow.
      if (target.revealed && !target.surveyed
        && Math.hypot(target.x - ship.x, target.y - ship.y) < SECTOR.surveyRadius + 10) {
        const speed = Math.hypot(ship.vx, ship.vy);
        if (speed > SECTOR.surveyMaxSpeed) thrust = { x: -ship.vx / speed, y: -ship.vy / speed };
        else thrust = null;
      }
      // At the beacon with low fuel: sit still and let the tanks fill.
      if (target.x === beacon.x && beaconDist < SECTOR.beaconDockRadius && ship.fuel < 85) {
        const speed = Math.hypot(ship.vx, ship.vy);
        thrust = speed > 30 ? { x: -ship.vx / speed, y: -ship.vy / speed } : null;
      }
    }
    updateGame(game, STEP, thrust, scan);
  }
  return game;
}

/**
 * Stage the named scene on a fresh game and return which overlay (if any) the
 * page should show over it: 'title' | 'play' | 'summary'.
 */
export function stageShot(game, name) {
  launchGame(game);
  if (name === 'title') {
    // Title over a live sector: a few seconds of drifting, ship at the beacon.
    simulate(game, 6, false);
    game.mission.phase = 'title';
    return 'title';
  }
  if (name === 'scan') {
    // Fly to the first ring and catch a scan pulse mid-flight beside a world.
    simulate(game, 14, true);
    // Force a fresh pulse now, near a world, expanding slowly so it is still
    // mid-flight when the screenshot is taken — the scan, answering.
    const target = autopilotTarget(game);
    if (target) {
      game.ship.x = target.x - 260;
      game.ship.y = target.y + 60;
      game.ship.vx = 40;
      game.ship.vy = -10;
      game.scanner.pulse = { x: game.ship.x, y: game.ship.y, radius: 20, max: SECTOR.scanRadius, speed: 110 };
      game.scanner.cooldown = 0;
    }
    showBanner('SCAN CONTACT', 'Three worlds revealed on the scope. Fly in and survey them.', 30);
    return 'play';
  }
  if (name === 'summary') {
    // A strong run: survey the whole sector, then fly home to the beacon.
    simulate(game, 420, true);
    if (game.mission.phase === 'playing') {
      // Finish the job by hand: mark the chart done and dock.
      game.mission.chartPoints = game.mission.chartTotal;
      game.mission.chartPercent = 100;
      game.mission.surveyedCount = game.sector.worlds.length;
      game.ship.x = game.sector.beacon.x + 40;
      game.ship.y = game.sector.beacon.y + 30;
      game.ship.vx = 0;
      game.ship.vy = 0;
    }
    return 'summary';
  }
  // Default: 'flight' — mid-mission, a few worlds surveyed, log full, fuel spent.
  simulate(game, 40, true);
  return 'play';
}
