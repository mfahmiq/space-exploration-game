// Veil Survey — the HUD: the DOM panels the player reads (fuel, clock, chart,
// data, samples, hull, discovery log, objective, banner). The canvas never
// draws text, so these panels are what stays crisp in a screenshot. This file
// only writes to the DOM; it never touches game state.

import { recentEntries } from './logbook.js';

const $ = (id) => document.getElementById(id);

function clockText(secondsLeft) {
  const s = Math.max(0, Math.ceil(secondsLeft));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function barColor(frac) {
  if (frac > 0.5) return '#7dffb0';
  if (frac > 0.25) return '#ffc857';
  return '#ff6b6b';
}

/** Refresh every HUD number from the live game state. */
export function updateHud(state) {
  const { ship, mission } = state;
  $('fuelVal').textContent = `${Math.round(ship.fuel)}%`;
  const fuelBar = $('fuelBar');
  fuelBar.style.width = `${ship.fuel}%`;
  fuelBar.style.background = barColor(ship.fuel / 100);
  $('clockVal').textContent = clockText(mission.secondsLeft);
  $('clockVal').style.color = mission.secondsLeft < 60 ? '#ff6b6b' : '';
  $('chartVal').textContent = `${Math.floor(mission.chartPercent)}%`;
  $('dataVal').textContent = String(mission.data);
  $('sampleVal').textContent = String(mission.samples);
  $('hullVal').textContent = `${Math.round(ship.hull)}%`;
  $('hullVal').style.color = ship.hull < 30 ? '#ff6b6b' : '';
  const log = $('log');
  const items = recentEntries(state.logbook, 6);
  log.innerHTML = items
    .map((e) => `<li><span class="t">${e.clock}</span> — ${escapeHtml(e.text)}</li>`)
    .join('') || '<li><span class="t">--:--</span> — No discoveries yet. Scan a world, then survey it.</li>';
  const obj = $('objectiveText');
  if (mission.phase === 'won' || mission.phase === 'lost') {
    obj.innerHTML = mission.phase === 'won'
      ? '<b>Chart complete.</b> The colony fleet can come home.'
      : '<b>Mission over.</b> Press R to fly again.';
  } else if (mission.chartPercent >= 80) {
    obj.innerHTML = '<b>Chart is 80%+!</b> Return to the relay beacon before the clock runs out.';
  } else {
    obj.innerHTML = `<b>Chart ${Math.floor(mission.chartPercent)}% of 80%</b>, then return to the relay beacon. Scan worlds to reveal them, hold close and slow to survey.`;
  }
}

function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

let bannerTimer = null;

/** A big centre-screen announcement that fades after a few seconds. */
export function showBanner(title, text, seconds = 3.2) {
  const banner = $('banner');
  $('bannerTitle').textContent = title;
  $('bannerText').textContent = text;
  banner.style.display = 'block';
  if (bannerTimer) clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => { banner.style.display = 'none'; }, seconds * 1000);
}

export function hideBanner() {
  $('banner').style.display = 'none';
  if (bannerTimer) clearTimeout(bannerTimer);
}

/** Show or hide the title / end overlays. */
export function showOverlay(id) {
  document.getElementById(id).style.display = 'flex';
}

export function hideOverlay(id) {
  document.getElementById(id).style.display = 'none';
}

/** Fill the end-of-mission summary table. */
export function fillEndScreen(result) {
  document.getElementById('endTitle').textContent = result.won ? 'CHART COMPLETE' : 'MISSION LOST';
  document.getElementById('endSub').textContent = result.subtitle;
  document.getElementById('endTable').innerHTML = result.rows
    .map(([label, value]) => `<tr><td>${label}</td><td>${value}</td></tr>`)
    .join('');
  document.getElementById('endText').textContent = result.text;
}

/** The mission-clock text for log entries. */
export function missionClockText(secondsLeft) {
  return clockText(secondsLeft);
}
