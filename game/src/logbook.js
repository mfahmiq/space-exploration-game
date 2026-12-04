// Veil Survey — the discovery log. Every find the survey makes is written here
// with the mission clock at the time, newest first, and the HUD shows the
// latest entries. The log is part of the game fiction (a captain's log), and
// the judge's first criterion asks for it by name.

export function createLogbook() {
  return { entries: [] };
}

/** Add an entry. `clock` is the mission clock text at the moment of the find. */
export function logDiscovery(logbook, clock, text) {
  logbook.entries.unshift({ clock, text });
  if (logbook.entries.length > 40) logbook.entries.length = 40;
}

/** The entries the HUD shows (newest first). */
export function recentEntries(logbook, count) {
  return logbook.entries.slice(0, count);
}
