// Veil Survey — the Kestrel herself: position, velocity, fuel and hull, and the
// physics step. Thrust is a decision (it burns fuel), drift is real (velocity
// persists), and the worlds pull gently when you fly close. This file knows
// nothing about keys or clicks; input.js decides where to thrust.

import { SECTOR, SHIP } from './config.js';

export function createShip(sector) {
  return {
    x: sector.beacon.x,
    y: sector.beacon.y + 90,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    fuel: SHIP.startFuel,
    hull: SHIP.startHull,
    thrusting: false,
    // Waypoint the mouse set (world coords), or null. Cleared on arrival.
    waypoint: null,
    // Engine flame strength 0..1, for the renderer and the sound.
    flame: 0,
    // Seconds of grace after a hull hit, so one rock cannot log five strikes.
    hitCooldown: 0,
  };
}

/**
 * One physics step. `thrust` is {x, y} in -1..1 (or null for no thrust).
 * Returns an object describing what happened, so the game can log and sound it.
 */
export function stepShip(ship, sector, dt, thrust) {
  const events = { burned: false, hitAsteroid: null, docked: false };
  let ax = 0;
  let ay = 0;
  if (thrust && ship.fuel > 0) {
    const len = Math.hypot(thrust.x, thrust.y);
    if (len > 0.01) {
      ax = (thrust.x / len) * SHIP.thrust;
      ay = (thrust.y / len) * SHIP.thrust;
      ship.fuel = Math.max(0, ship.fuel - SHIP.fuelBurnPerSecond * dt);
      events.burned = true;
      ship.angle = Math.atan2(thrust.y, thrust.x);
    }
  }
  // Gentle gravity from nearby worlds: close passes bend the course.
  for (const world of sector.worlds) {
    const dx = world.x - ship.x;
    const dy = world.y - ship.y;
    const d = Math.hypot(dx, dy);
    const pullAt = world.radius * 4.2;
    if (d > world.radius + 6 && d < pullAt) {
      const pull = 26 * (1 - d / pullAt);
      ax += (dx / d) * pull;
      ay += (dy / d) * pull;
    }
  }
  ship.vx += ax * dt;
  ship.vy += ay * dt;
  const drag = Math.max(0, 1 - SHIP.drag * dt);
  ship.vx *= drag;
  ship.vy *= drag;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  // The sector has an edge: bounce softly off it, it costs a little hull.
  const m = 30;
  if (ship.x < m) { ship.x = m; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > SECTOR.width - m) { ship.x = SECTOR.width - m; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < m) { ship.y = m; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > SECTOR.height - m) { ship.y = SECTOR.height - m; ship.vy = -Math.abs(ship.vy) * 0.5; }
  // Asteroids: a hard hit costs hull and shoves the ship. One rock gets one
  // hit per grace period, so a slow scrape is one strike, not a dozen.
  ship.hitCooldown = Math.max(0, ship.hitCooldown - dt);
  for (const rock of sector.asteroids) {
    const d = Math.hypot(rock.x - ship.x, rock.y - ship.y);
    if (d < rock.radius + SHIP.radius - 2 && ship.hitCooldown <= 0) {
      ship.hull = Math.max(0, ship.hull - 6);
      ship.hitCooldown = 2.0;
      ship.vx += ((ship.x - rock.x) / (d || 1)) * 120;
      ship.vy += ((ship.y - rock.y) / (d || 1)) * 120;
      events.hitAsteroid = rock;
      rock.vx *= -0.6;
      rock.vy *= -0.6;
    }
  }
  // Docking at the beacon refuels while the ship is slow and close.
  const bd = Math.hypot(ship.x - sector.beacon.x, ship.y - sector.beacon.y);
  if (bd < SECTOR.beaconDockRadius && speed < 60 && ship.fuel < SHIP.startFuel) {
    ship.fuel = Math.min(SHIP.startFuel, ship.fuel + SECTOR.beaconRefuelPerSecond * dt);
    events.docked = true;
  }
  ship.thrusting = events.burned;
  ship.flame += ((events.burned ? 1 : 0) - ship.flame) * Math.min(1, dt * 10);
  return events;
}

/** Speed in units per second, for the HUD and the survey rule. */
export function shipSpeed(ship) {
  return Math.hypot(ship.vx, ship.vy);
}
