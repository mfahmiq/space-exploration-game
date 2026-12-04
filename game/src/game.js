// Veil Survey — the game itself: state, the update step, win/lose, scoring.
// It wires the pieces together (sector, ship, scanner, logbook, audio, HUD)
// and owns the mission: chart 80%, get home before the clock runs out. It
// draws nothing and listens to nothing directly; main.js feeds it input and
// render.js draws the state it keeps.

import { SCORE, SECTOR } from './config.js';
import { createAudio, playAlarm, playDiscovery, playDock, playScan, playThud, setThrustHum, toggleMute, unlockAudio } from './audio.js';
import { fireScan, createScanner, stepScanner } from './scan.js';
import { createLogbook, logDiscovery } from './logbook.js';
import { createShip, stepShip } from './ship.js';
import { buildSector, revealHiddenWorld, totalChartPoints } from './sector.js';
import { fillEndScreen, hideBanner, hideOverlay, missionClockText, showBanner, showOverlay, updateHud } from './hud.js';
import { clearPresses, keyThrust } from './input.js';

export function createGame() {
  const sector = buildSector(SECTOR.seed);
  const game = {
    sector,
    ship: createShip(sector),
    scanner: createScanner(),
    logbook: createLogbook(),
    audio: createAudio(),
    mission: {
      phase: 'title', // title | playing | paused | won | lost
      secondsLeft: SECTOR.missionSeconds,
      chartPercent: 0,
      chartPoints: 0,
      chartTotal: totalChartPoints(sector),
      data: 0,
      samples: 0,
      surveyedCount: 0,
      timeLeftAtWin: 0,
      endReason: '',
    },
    fx: { particles: [] },
    time: 0,
    lowFuelWarned: false,
    dockedLastFrame: false,
    // Camera follows the ship with a little lag, so motion feels like flying.
    camera: { x: sector.beacon.x, y: sector.beacon.y },
  };
  logDiscovery(game.logbook, '00:00', 'Kestrel away from the relay beacon. Thirteen worlds to chart. Good hunting, surveyor.');
  return game;
}

function burst(game, x, y, color, count, speed) {
  for (let i = 0; i < count; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.3 + Math.random() * 0.7);
    game.fx.particles.push({
      x, y,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      life: 0.9, maxLife: 0.9,
      size: 2 + Math.random() * 3,
      color,
    });
  }
}

function applyDiscovery(game, world) {
  const mission = game.mission;
  const clock = missionClockText(mission.secondsLeft);
  logDiscovery(game.logbook, clock, `${world.name}: ${world.discoveryText}`);
  mission.chartPoints += world.chart;
  mission.chartPercent = (mission.chartPoints / mission.chartTotal) * 100;
  mission.surveyedCount += 1;
  let bannerText = world.discoveryText;
  if (world.effect === 'fuel') {
    game.ship.fuel = Math.min(100, game.ship.fuel + world.effectAmount);
    bannerText += ` Fuel +${world.effectAmount}.`;
  } else if (world.effect === 'samples') {
    mission.samples += world.effectAmount;
    bannerText += ` Samples +${world.effectAmount}.`;
  } else if (world.effect === 'data') {
    mission.data += world.effectAmount;
    bannerText += ` Data +${world.effectAmount}.`;
  } else if (world.effect === 'storm') {
    game.ship.hull = Math.max(0, game.ship.hull - world.effectAmount);
    bannerText += ` Hull −${world.effectAmount}.`;
  } else if (world.effect === 'beacon') {
    const hidden = revealHiddenWorld(game.sector);
    if (hidden) {
      logDiscovery(game.logbook, clock, `Beacon coordinates decoded — a thirteenth world, ${hidden.name}, far beyond the outer ring.`);
      bannerText += ` A thirteenth world, ${hidden.name}, is on the chart now.`;
    }
  }
  showBanner(`${world.name} surveyed — ${world.chart} chart pts`, bannerText, 3.6);
  playDiscovery(game.audio);
  burst(game, world.x, world.y, '#7dffb0', 26, 90);
  if (mission.chartPercent >= SECTOR.chartTarget) {
    showBanner('CHART 80% — GO HOME', 'The chart is good enough. Return to the relay beacon before the clock runs out.', 4);
  }
}

function endMission(game, won, reason) {
  const mission = game.mission;
  mission.phase = won ? 'won' : 'lost';
  mission.endReason = reason;
  mission.timeLeftAtWin = Math.max(0, mission.secondsLeft);
  const score = mission.chartPoints * SCORE.perChartPoint
    + mission.data * SCORE.perData
    + mission.samples * SCORE.perSample
    + (won ? Math.round(mission.timeLeftAtWin) * SCORE.timeBonusPerSecondLeft + SCORE.returnBonus : 0);
  const mm = String(Math.floor(Math.max(0, mission.secondsLeft) / 60)).padStart(2, '0');
  const ss = String(Math.max(0, Math.floor(mission.secondsLeft)) % 60).padStart(2, '0');
  fillEndScreen({
    won,
    subtitle: won ? 'THE FLEET CAN COME HOME' : 'THE CHART GOES UNFINISHED',
    rows: [
      ['Worlds surveyed', `${mission.surveyedCount} of ${game.sector.worlds.length}`],
      ['Chart complete', `${Math.floor(mission.chartPercent)}%`],
      ['Data gathered', String(mission.data)],
      ['Samples aboard', String(mission.samples)],
      ['Fuel remaining', `${Math.round(game.ship.fuel)}%`],
      ['Hull remaining', `${Math.round(game.ship.hull)}%`],
      ['Clock at finish', `${mm}:${ss}`],
      ['Final score', String(score)],
    ],
    text: won
      ? `The Kestrel docks with the chart at ${Math.floor(mission.chartPercent)}% and ${mm}:${ss} to spare. ${reason}`
      : reason,
  });
  showOverlay('endScreen');
  hideBanner();
  updateHud(game);
}

/** Start (or restart) the mission from the title screen. */
export function launchGame(game) {
  const fresh = createGame();
  Object.assign(game, fresh);
  game.mission.phase = 'playing';
  hideOverlay('titleScreen');
  hideOverlay('endScreen');
  updateHud(game);
}

/**
 * One update step while the mission runs. `thrust` is the player's thrust
 * vector (or null); `scanRequested` is a one-frame scan press.
 */
export function updateGame(game, dt, thrust, scanRequested) {
  const mission = game.mission;
  if (mission.phase !== 'playing') return;
  game.time += dt;
  mission.secondsLeft -= dt;

  // Mouse waypoint: fly toward it until close, then clear it.
  if (game.ship.waypoint && !thrust) {
    const dx = game.ship.waypoint.x - game.ship.x;
    const dy = game.ship.waypoint.y - game.ship.y;
    const d = Math.hypot(dx, dy);
    if (d < 24 || game.ship.fuel <= 0) {
      game.ship.waypoint = null;
    } else {
      thrust = { x: dx / d, y: dy / d };
    }
  }
  if (thrust && game.ship.fuel <= 0) thrust = null;

  const shipEvents = stepShip(game.ship, game.sector, dt, thrust);
  if (shipEvents.hitAsteroid) {
    playThud(game.audio);
    burst(game, game.ship.x, game.ship.y, '#ff9a5c', 12, 70);
    // One log line per strike, at most: a scrape is news once, not every second.
    if (game.time - (game.lastStrikeLogged ?? -99) > 8) {
      game.lastStrikeLogged = game.time;
      logDiscovery(game.logbook, missionClockText(mission.secondsLeft), 'Asteroid strike — hull damage. Watch the drift rocks.');
    }
  }
  if (shipEvents.docked && !game.dockedLastFrame) {
    playDock(game.audio);
    logDiscovery(game.logbook, missionClockText(mission.secondsLeft), 'Docked at the relay beacon — tanks refilling.');
  }
  game.dockedLastFrame = shipEvents.docked;

  if (scanRequested && game.ship.fuel > SECTOR.scanCost) {
    if (fireScan(game.scanner, game.ship)) {
      game.ship.fuel = Math.max(0, game.ship.fuel - SECTOR.scanCost);
      playScan(game.audio);
    }
  }
  const scan = stepScanner(game.scanner, game.sector, game.ship, dt);
  for (const world of scan.revealed) {
    logDiscovery(game.logbook, missionClockText(mission.secondsLeft), `Scan contact: ${world.name} — ${world.kind} world, ${world.chart} chart pts.`);
  }
  if (scan.surveyed) applyDiscovery(game, scan.surveyed);

  // Particles drift and fade.
  for (const part of game.fx.particles) {
    part.x += part.vx * dt;
    part.y += part.vy * dt;
    part.life -= dt;
  }
  game.fx.particles = game.fx.particles.filter((p) => p.life > 0);

  // Low-fuel alarm, once per crossing.
  if (game.ship.fuel < 20 && !game.lowFuelWarned) {
    game.lowFuelWarned = true;
    playAlarm(game.audio);
    showBanner('LOW FUEL', 'Tanks under 20%. The beacon refuels — or a fuel cache will.', 3);
  }
  if (game.ship.fuel >= 25) game.lowFuelWarned = false;

  setThrustHum(game.audio, game.ship.flame);

  // Camera chases the ship.
  const cam = game.camera;
  cam.x += (game.ship.x - cam.x) * Math.min(1, dt * 3);
  cam.y += (game.ship.y - cam.y) * Math.min(1, dt * 3);

  // End conditions.
  if (game.ship.hull <= 0) {
    endMission(game, false, 'The Kestrel broke apart on the drift rocks. The chart died with her.');
  } else if (game.ship.fuel <= 0 && Math.hypot(game.ship.vx, game.ship.vy) < 5) {
    endMission(game, false, 'Tanks dry and drifting. The Kestrel will wait out there a long time.');
  } else if (mission.secondsLeft <= 0) {
    endMission(game, false, 'The clock ran out and the colony fleet is already underway. The chart is unfinished.');
  } else if (mission.chartPercent >= SECTOR.chartTarget) {
    const bd = Math.hypot(game.ship.x - game.sector.beacon.x, game.ship.y - game.sector.beacon.y);
    if (bd < SECTOR.beaconDockRadius) {
      endMission(game, true, 'Chart delivered to the beacon with time to spare. The fleet has somewhere to go.');
    }
  }
  updateHud(game);
}

/**
 * Handle the one-frame presses (pause, restart, mute, menus). Called by
 * main.js after updateGame; returns true when the game was relaunched.
 */
export function handlePresses(game, input) {
  const mission = game.mission;
  unlockAudio(game.audio);
  if (input.mutePressed) toggleMute(game.audio);
  if (input.restartPressed && mission.phase !== 'title') {
    launchGame(game);
    clearPresses(input);
    return true;
  }
  if (input.pausePressed && (mission.phase === 'playing' || mission.phase === 'paused')) {
    mission.phase = mission.phase === 'playing' ? 'paused' : 'playing';
    showBanner(mission.phase === 'paused' ? 'PAUSED' : 'RESUMED', 'Press P to pause again.', 1.4);
  }
  if (input.confirmPressed && mission.phase === 'title') {
    launchGame(game);
    clearPresses(input);
    return true;
  }
  if (input.confirmPressed && (mission.phase === 'won' || mission.phase === 'lost')) {
    launchGame(game);
    clearPresses(input);
    return true;
  }
  clearPresses(input);
  return false;
}

/** Thrust from keys, for main.js: keys win over the mouse waypoint. */
export function thrustFromInput(input) {
  return keyThrust(input);
}
