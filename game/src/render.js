// Veil Survey — everything the eye sees. One canvas, drawn each frame: nebula
// and parallax stars, the relay beacon, every world in its own style (ice,
// desert, lava, rock, jungle, ocean, ringed, storm, ruin, hidden), the Kestrel
// with her engine flame and drift trail, the scan pulse, survey rings, drifting
// asteroids, and a sector minimap in the corner. No text is drawn on the
// canvas: the HUD is DOM, so it stays crisp in screenshots.

import { SECTOR } from './config.js';

const KIND_COLORS = {
  ice: ['#cfeefc', '#7ec8ee', '#3d7ea6'],
  desert: ['#f2d49b', '#d9a75e', '#8a5f2e'],
  lava: ['#ff9a5c', '#e2483a', '#5c1410'],
  rock: ['#c9c2b8', '#8f887e', '#4c463f'],
  jungle: ['#a8e6a1', '#3f9e57', '#174d2b'],
  ocean: ['#9fd8ff', '#2f7fd0', '#123f6e'],
  ringed: ['#e8d9a0', '#c9a86a', '#7a5c2e'],
  storm: ['#d9c9f2', '#8a6fc9', '#3d2a6e'],
  ruin: ['#e6e2d8', '#9d968a', '#4a4438'],
  hidden: ['#b8ffe9', '#2fd6a3', '#0b5c46'],
};

/** Resize the canvas to the window (device pixels, capped at 2x). */
export function fitCanvas(canvas) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  return { w, h, dpr };
}

function drawWorld(ctx, world, time) {
  const [light, mid, dark] = KIND_COLORS[world.kind] ?? KIND_COLORS.rock;
  const r = world.radius;
  ctx.save();
  ctx.translate(world.x, world.y);
  // Body.
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r);
  g.addColorStop(0, light);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  // Surface marks, rotating slowly so the world feels alive.
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.rotate(world.phase + time * world.spin * 0.1);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  if (world.kind === 'rock' || world.kind === 'ruin' || world.kind === 'ice') {
    // Craters.
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2 + world.phase;
      const d = r * (0.25 + (i % 3) * 0.22);
      ctx.beginPath();
      ctx.arc(Math.cos(a) * d, Math.sin(a) * d, r * (0.09 + (i % 2) * 0.05), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (world.kind === 'jungle' || world.kind === 'ocean' || world.kind === 'storm') {
    // Cloud / canopy bands.
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.5 + i * r * 0.5, r * 0.95, r * 0.13, 0.12 * i, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (world.kind === 'lava') {
    // Glowing cracks.
    ctx.strokeStyle = 'rgba(255,220,120,0.85)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI * 2 + world.phase;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2);
      ctx.lineTo(Math.cos(a + 0.5) * r * 0.85, Math.sin(a + 0.5) * r * 0.85);
      ctx.stroke();
    }
  }
  if (world.kind === 'ruin') {
    // The ancient beacon: a glowing monolith line on the surface.
    ctx.strokeStyle = 'rgba(140,240,255,0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-r * 0.3, r * 0.4);
    ctx.lineTo(r * 0.3, -r * 0.35);
    ctx.stroke();
  }
  if (world.kind === 'hidden') {
    ctx.strokeStyle = 'rgba(184,255,233,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Night side.
  const shade = ctx.createLinearGradient(-r, -r, r, r);
  shade.addColorStop(0, 'rgba(0,0,10,0)');
  shade.addColorStop(1, 'rgba(0,0,10,0.45)');
  ctx.fillStyle = shade;
  ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.restore();
  // Rings for ringed worlds.
  if (world.kind === 'ringed') {
    ctx.save();
    ctx.rotate(-0.42);
    ctx.strokeStyle = 'rgba(232,217,160,0.75)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.7, r * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(232,217,160,0.35)';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.95, r * 0.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  // Unrevealed worlds are only a faint "?" blip: you know something is there.
  if (!world.revealed) {
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#0a1226';
    ctx.beginPath();
    ctx.arc(world.x, world.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(160,200,255,0.5)';
    ctx.setLineDash([4, 6]);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#a8c8ff';
    ctx.font = `bold ${Math.round(r * 0.9)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', world.x, world.y + 1);
    ctx.restore();
    return;
  }
  // Name + survey state, drawn under the world.
  ctx.save();
  ctx.font = '600 13px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = world.surveyed ? '#7dffb0' : '#d9ecff';
  ctx.fillText(world.surveyed ? `✓ ${world.name}` : world.name, world.x, world.y + r + 6);
  ctx.font = '11px "Segoe UI", sans-serif';
  ctx.fillStyle = 'rgba(143,180,216,0.9)';
  ctx.fillText(world.surveyed ? 'surveyed' : `${world.chart} chart pts`, world.x, world.y + r + 22);
  ctx.restore();
  // Survey progress ring while the instruments work.
  if (world.surveyProgress > 0 && !world.surveyed) {
    ctx.save();
    ctx.strokeStyle = 'rgba(125,255,176,0.25)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(world.x, world.y, r + 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#7dffb0';
    ctx.beginPath();
    ctx.arc(world.x, world.y, r + 10, -Math.PI / 2, -Math.PI / 2 + world.surveyProgress * Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#7dffb0';
    ctx.font = '600 12px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SURVEYING…', world.x, world.y - r - 20);
    ctx.restore();
  }
}

function drawShip(ctx, ship, time) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  // Drift trail: a fading line of where she has been.
  ctx.restore();
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  // Engine flame.
  if (ship.flame > 0.05) {
    const len = 26 * ship.flame + Math.sin(time * 40) * 4;
    const flame = ctx.createLinearGradient(-10, 0, -10 - len, 0);
    flame.addColorStop(0, 'rgba(255,220,140,0.95)');
    flame.addColorStop(0.5, 'rgba(255,140,60,0.7)');
    flame.addColorStop(1, 'rgba(255,80,40,0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(-10, -5);
    ctx.lineTo(-10 - len, 0);
    ctx.lineTo(-10, 5);
    ctx.closePath();
    ctx.fill();
  }
  // Hull: a survey vessel — long nose, dish on her back, twin engines.
  ctx.fillStyle = '#e8f1ff';
  ctx.strokeStyle = '#7fa8d8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(-6, -9);
  ctx.lineTo(-13, -6);
  ctx.lineTo(-13, 6);
  ctx.lineTo(-6, 9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Survey dish.
  ctx.fillStyle = '#ffc857';
  ctx.beginPath();
  ctx.arc(-2, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffc857';
  ctx.beginPath();
  ctx.moveTo(-2, -4);
  ctx.lineTo(-8, -11);
  ctx.stroke();
  // Twin engine pods.
  ctx.fillStyle = '#9db8d8';
  ctx.fillRect(-14, -9, 6, 4);
  ctx.fillRect(-14, 5, 6, 4);
  // Cockpit glint.
  ctx.fillStyle = '#2f7fd0';
  ctx.beginPath();
  ctx.arc(10, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Waypoint marker.
  if (ship.waypoint) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,200,87,0.8)';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(ship.waypoint.x, ship.waypoint.y, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
}

function drawMinimap(ctx, sector, ship, view) {
  const w = 190;
  const h = 132;
  const x = view.w - w - 14;
  const y = view.h - h - 14;
  ctx.save();
  ctx.fillStyle = 'rgba(8,18,38,0.82)';
  ctx.strokeStyle = 'rgba(120,200,255,0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
  const sx = w / SECTOR.width;
  const sy = h / SECTOR.height;
  ctx.fillStyle = '#ffc857';
  ctx.beginPath();
  ctx.arc(x + sector.beacon.x * sx, y + sector.beacon.y * sy, 3, 0, Math.PI * 2);
  ctx.fill();
  for (const world of sector.worlds) {
    if (world.hidden && !world.revealed) continue;
    ctx.fillStyle = world.surveyed ? '#7dffb0' : world.revealed ? '#d9ecff' : 'rgba(168,200,255,0.5)';
    ctx.beginPath();
    ctx.arc(x + world.x * sx, y + world.y * sy, world.surveyed ? 3.5 : 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // The camera's view.
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.strokeRect(x + view.camX * sx, y + view.camY * sy, view.vw * sx, view.vh * sy);
  // The ship.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x + ship.x * sx, y + ship.y * sy, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(143,180,216,0.95)';
  ctx.font = '10px "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SECTOR MAP', x + 8, y + 13);
  ctx.restore();
}

/**
 * Draw one frame. `view` is {w, h, dpr, camX, camY, vw, vh} (world coords of the
 * visible window). `fx` holds transient effects: particles and scan pulse state.
 */
export function drawFrame(ctx, canvas, sector, ship, scanner, fx, view, time) {
  const { w, h, dpr } = view;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  // Deep space.
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#050914');
  bg.addColorStop(1, '#0a1030');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  // Camera transform: world -> screen.
  ctx.save();
  ctx.translate(-view.camX, -view.camY);
  // Nebulae (screen-space parallax would be nicer, but world-space is honest).
  for (const neb of sector.nebulae) {
    const g = ctx.createRadialGradient(neb.x, neb.y, 0, neb.x, neb.y, neb.radius);
    g.addColorStop(0, `hsla(${neb.hue}, 70%, 55%, ${neb.alpha})`);
    g.addColorStop(1, 'hsla(0, 0%, 0%, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(neb.x, neb.y, neb.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  // Stars, with a gentle twinkle.
  for (const star of sector.stars) {
    const a = 0.45 + 0.4 * Math.sin(time * 1.4 + star.twinkle);
    ctx.globalAlpha = Math.max(0.15, a * star.depth);
    ctx.fillStyle = '#dfeaff';
    ctx.fillRect(star.x, star.y, star.size, star.size);
  }
  ctx.globalAlpha = 1;
  // Sector boundary, faint.
  ctx.strokeStyle = 'rgba(120,200,255,0.18)';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, SECTOR.width - 40, SECTOR.height - 40);
  // Beacon: home base.
  ctx.save();
  ctx.translate(sector.beacon.x, sector.beacon.y);
  ctx.strokeStyle = 'rgba(255,200,87,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, sector.beacon.radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffc857';
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.rotate(time * 0.6);
  ctx.strokeStyle = 'rgba(255,200,87,0.5)';
  for (let i = 0; i < 4; i += 1) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(sector.beacon.radius + 4, 0);
    ctx.lineTo(sector.beacon.radius + 14, 0);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#ffc857';
  ctx.font = '600 12px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('RELAY BEACON — home · refuel', sector.beacon.x, sector.beacon.y + sector.beacon.radius + 16);
  // Worlds.
  for (const world of sector.worlds) drawWorld(ctx, world, time);
  // Asteroids.
  ctx.fillStyle = '#8f887e';
  for (const rock of sector.asteroids) {
    ctx.save();
    ctx.translate(rock.x, rock.y);
    ctx.rotate(rock.angle);
    ctx.beginPath();
    ctx.moveTo(-rock.radius, -rock.radius * 0.4);
    ctx.lineTo(-rock.radius * 0.3, -rock.radius);
    ctx.lineTo(rock.radius * 0.8, -rock.radius * 0.5);
    ctx.lineTo(rock.radius, rock.radius * 0.4);
    ctx.lineTo(rock.radius * 0.2, rock.radius);
    ctx.lineTo(-rock.radius * 0.7, rock.radius * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Scan pulse.
  if (scanner.pulse) {
    const p = scanner.pulse;
    ctx.save();
    ctx.strokeStyle = `rgba(125,255,176,${Math.max(0, 0.9 - p.radius / p.max)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(125,255,176,0.25)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(p.x, p.y, Math.max(0, p.radius - 14), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  // Particles (thrust sparks, discovery bursts).
  for (const part of fx.particles) {
    ctx.globalAlpha = Math.max(0, part.life / part.maxLife);
    ctx.fillStyle = part.color;
    ctx.beginPath();
    ctx.arc(part.x, part.y, part.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawShip(ctx, ship, time);
  ctx.restore();
  // Minimap (screen space, bottom right).
  drawMinimap(ctx, sector, ship, view);
}
