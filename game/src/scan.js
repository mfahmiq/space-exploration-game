// Veil Survey — scanning and surveying. A scan is a pulse that grows out from
// the ship and reveals worlds it touches; a survey is holding close and slow
// beside a revealed world until its meter fills. Both are pure rules over the
// sector: this file draws nothing and keeps no DOM.

import { SECTOR } from './config.js';
import { nearestWorld, revealInRadius } from './sector.js';
import { shipSpeed } from './ship.js';

/** A fresh scan state: no pulse in flight, scanner ready. */
export function createScanner() {
  return {
    pulse: null, // {x, y, radius, max} while a pulse is expanding
    cooldown: 0,
    // The world currently being surveyed (or null), and its progress 0..1.
    surveying: null,
    surveyProgress: 0,
  };
}

/** Fire a scan pulse from the ship. Returns false while the scanner recharges. */
export function fireScan(scanner, ship) {
  if (scanner.cooldown > 0 || scanner.pulse) return false;
  scanner.pulse = { x: ship.x, y: ship.y, radius: 0, max: SECTOR.scanRadius, speed: 520 };
  scanner.cooldown = SECTOR.scanCooldown;
  return true;
}

/**
 * Advance the scanner one step. Returns the worlds this step newly revealed
 * and the world whose survey just completed (or nulls), so the game can log
 * them and play the sounds.
 */
export function stepScanner(scanner, sector, ship, dt) {
  const result = { revealed: [], surveyed: null };
  scanner.cooldown = Math.max(0, scanner.cooldown - dt);
  if (scanner.pulse) {
    const pulse = scanner.pulse;
    pulse.radius += (pulse.speed ?? 520) * dt;
    result.revealed = revealInRadius(sector, pulse.x, pulse.y, pulse.radius);
    if (pulse.radius >= pulse.max) scanner.pulse = null;
  }
  // Survey: hold inside the survey radius of a revealed, unsurveyed world,
  // slow enough that the instruments can lock on.
  const near = nearestWorld(sector, ship.x, ship.y, SECTOR.surveyRadius);
  const candidate = near && near.revealed && !near.surveyed ? near : null;
  if (candidate && shipSpeed(ship) < SECTOR.surveyMaxSpeed) {
    if (scanner.surveying !== candidate) {
      scanner.surveying = candidate;
      scanner.surveyProgress = candidate.surveyProgress;
    }
    scanner.surveyProgress += dt / SECTOR.surveySeconds;
    candidate.surveyProgress = scanner.surveyProgress;
    if (scanner.surveyProgress >= 1) {
      candidate.surveyed = true;
      candidate.surveyProgress = 1;
      result.surveyed = candidate;
      scanner.surveying = null;
      scanner.surveyProgress = 0;
    }
  } else {
    scanner.surveying = null;
    scanner.surveyProgress = 0;
  }
  return result;
}
