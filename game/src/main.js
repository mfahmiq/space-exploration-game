// Veil Survey — bootstrap: build the game, run the frame loop, and translate
// the player's input into thrust and scan requests. It also stages the
// screenshot scenes (?shot=title|flight|scan|summary) and exposes the live
// game on window.__veil for play-testing.

import { SECTOR } from './config.js';
import { createGame, handlePresses, launchGame, thrustFromInput, updateGame } from './game.js';
import { hideOverlay, showOverlay, updateHud } from './hud.js';
import { clearPresses, createInput } from './input.js';
import { drawFrame, fitCanvas } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const game = createGame();
window.__veil = game;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || SECTOR.seed);
if (Number.isFinite(seed) && seed !== SECTOR.seed) {
  // A ?seed= lets a screenshot scene (or a tester) replay a different sector.
  const { buildSector, totalChartPoints } = await import('./sector.js');
  const { createShip } = await import('./ship.js');
  game.sector = buildSector(seed);
  game.ship = createShip(game.sector);
  game.mission.chartTotal = totalChartPoints(game.sector);
}

let overlay = 'title';
if (shot) {
  overlay = stageShot(game, shot);
  if (overlay === 'title') showOverlay('titleScreen');
  if (overlay === 'summary' && game.mission.phase === 'playing') {
    // The staged run did not finish on its own: dock her and let the win land.
    updateGame(game, 1 / 60, null, false);
  }
} else {
  showOverlay('titleScreen');
}
updateHud(game);

document.getElementById('launchBtn').addEventListener('click', () => {
  launchGame(game);
  overlay = 'play';
});
document.getElementById('againBtn').addEventListener('click', () => {
  launchGame(game);
  overlay = 'play';
});

canvas.addEventListener('mousedown', (event) => {
  if (event.button !== 0) return;
  if (game.mission.phase !== 'playing') return;
  // Click sets a course: translate the screen point into world coords.
  const rect = canvas.getBoundingClientRect();
  const view = currentView();
  game.ship.waypoint = {
    x: view.camX + (event.clientX - rect.left),
    y: view.camY + (event.clientY - rect.top),
  };
});

function currentView() {
  const { w, h, dpr } = fitCanvas(canvas);
  const vw = w;
  const vh = h;
  const camX = Math.max(0, Math.min(SECTOR.width - vw, game.camera.x - vw / 2));
  const camY = Math.max(0, Math.min(SECTOR.height - vh, game.camera.y - vh / 2));
  return { w, h, dpr, camX, camY, vw, vh };
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const view = currentView();
  // Keep the mouse's world position fresh for clicks.
  const rect = canvas.getBoundingClientRect();
  input.mouse.worldX = view.camX + (input.mouse.x || 0);
  input.mouse.worldY = view.camY + (input.mouse.y || 0);
  if (game.mission.phase === 'playing') {
    const thrust = thrustFromInput(input);
    updateGame(game, dt, thrust, input.scanPressed);
  }
  const relaunched = handlePresses(game, input);
  if (relaunched) overlay = 'play';
  if (game.mission.phase === 'title') {
    // The title screen floats over a slowly drifting sector.
    game.time += dt;
    for (const rock of game.sector.asteroids) {
      rock.x += rock.vx * dt;
      rock.y += rock.vy * dt;
      rock.angle += rock.spin * dt;
    }
  }
  drawFrame(ctx, canvas, game.sector, game.ship, game.scanner, game.fx, view, game.time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
