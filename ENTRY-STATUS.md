# ENTRY-STATUS — best-space-exploration-game-20261204-1200

- Competition: **best-space-exploration-game-20261204-1200** — "Make the best space exploration game", $175 (top 50 paid), deadline 2026-12-07T12:00Z, round-1 cutoff 2026-12-05T06:00Z.
- Work dir: `~/workspace/makefun/space-exploration/`
- Proposed repo (parent to create AFTER the 2026-12-04T12:00Z opening, under mfahmiq): **space-exploration-game**
- Referral code in README: **fntpv568** — ⚠️ FLAG: re-verify at submit time against the most recent entry.
- Owner wallet in `.makefun/owner.json`: `EmxMs7b4c1ZWGwU24Qzau6Wv3bFBNjTqKpYcS9kRYWLX` (same as prior entries).
- Entry fee: none (free). Nothing paid, nothing submitted by this builder session — build only; parent pushes + submits.

## Judge brief (weight order, from RULES.txt)
1. Complete space exploration game in screenshots: ship/rover on a map of space/surface, planets/sites worth reaching, a resource figure, a log of what was found.
2. Fun/depth: fuel + time route decisions, discoveries change the next move, map rewards going further.
3. Feel/polish: thrust/drift visible, scan answers, discovery lands.
4. Look/originality: planets/stars/surfaces read as places, recognisable ship silhouette, interface fits the fiction; copies of commercial games lose.
5. Structure: source split into files with one clear job each, named for what they do.

## Candidates (16 genuinely different angles)

1. **Veil Survey** — 2D top-down survey ship charting a star sector: scan planets, survey them, fuel + mission clock, discovery log, chart %; outer-ring worlds worth more; a beacon discovery reveals a hidden 13th world.
2. **Dust Runner** — side-view rover driving a planet surface: jump craters, collect samples, oxygen/fuel, return to the lander before dark.
3. **Slingshot Navigator** — gravity-assist route puzzle: plot burns to slingshot between planets on a fixed delta-v budget.
4. **Derelict Salvage** — fly between derelict stations, EVA inside, salvage parts, hull hazards, sell/scrap log.
5. **Terraform Ledger** — turn-based terraforming economy: pick planets, spend resources, balance atmosphere/water/heat.
6. **Comet Chaser** — real-time chase of a comet across the system; match its orbit, sample its tail, don't overshoot.
7. **Deep Field** — telescope-only exoplanet hunting: aim, expose, classify light curves; no ship at all.
8. **Asteroid Miner** — blast asteroids, haul ore to a refinery, upgrade engines/tanks, time pressure per shift.
9. **First Contact** — diplomacy tour: visit alien worlds, choose dialogue, goodwill is the resource, one wrong answer closes a world.
10. **Lost Colony Rescue** — colony pods scattered across a belt; find them, tow them home, fuel/time, rescue count.
11. **Event Horizon Survey** — orbit a black hole; time dilation is the mechanic (clock runs slower near it, but so does everything else).
12. **Moonbase Builder** — build a base, send a rover into craters for resources, expand before the long night.
13. **Solar Sail Racer** — race between planets riding solar wind; tack against the wind, slingshot gates.
14. **Anomaly Hunter** — scan for anomalies, each one a mini-event with a choice (risk/reward), log fills with strange finds.
15. **Seedship Ark** — scout planets for habitability scores, then commit the ark to one homeworld; one irreversible choice.
16. **Ruin Archaeologist** — land on ruin worlds, excavate artifacts; each artifact grants a ship ability that changes how you fly.

## Internal pairwise tournament (decided by the first criterion that differs)

Round of 16:
- M1: 1 Veil Survey vs 16 Ruin Archaeologist → **1 wins** (C2: a whole sector map makes fuel/time route decisions the game; single-site digging has no route).
- M2: 2 Dust Runner vs 15 Seedship Ark → **2 wins** (C1: a rover on a readable surface map + log beats a menu of habitability scores).
- M3: 3 Slingshot vs 14 Anomaly Hunter → **3 wins** (C2: delta-v budgeting is a purer route decision than scan-and-click events).
- M4: 4 Derelict Salvage vs 13 Solar Sail Racer → **4 wins** (C1/C4: stations read as places with a log; a race has a thin log and weak resources).
- M5: 5 Terraform Ledger vs 12 Moonbase Builder → **12 wins** (C1: a base + rover on a surface map is visible in screenshots; a ledger is a spreadsheet).
- M6: 6 Comet Chaser vs 11 Event Horizon → **6 wins** (C3: a chase shows thrust/drift; orbiting a black hole is mostly waiting).
- M7: 7 Deep Field vs 10 Lost Colony Rescue → **10 wins** (C1: no ship, no map, no log figure — a telescope loses to a ship on a map outright).
- M8: 8 Asteroid Miner vs 9 First Contact → **8 wins** (C2: mining runs + upgrades are real fuel/time decisions; diplomacy is dialogue, weak on map).

Quarter-finals:
- Q1: 1 Veil Survey vs 8 Asteroid Miner → **1 wins** (C1: 13 named planets/sites + discovery log beats rocks; chart % is a clearer complete-game arc).
- Q2: 2 Dust Runner vs 3 Slingshot → **2 wins** (C1: a rover + sites + log reads at a glance in a small screenshot; orbital lines do not).
- Q3: 4 Derelict Salvage vs 6 Comet Chaser → **4 wins** (C2: station-to-station route choices with resources beat chasing one moving target).
- Q4: 12 Moonbase Builder vs 10 Lost Colony Rescue → **12 wins** (C2: build/explore loop with resource decisions beats repeated fetch quests).

Semi-finals:
- S1: 1 Veil Survey vs 2 Dust Runner → **1 wins** (C1+C2: a sector map with 13 worlds shows "planets worth reaching" far better than one surface; fuel/time across a star map is a richer route decision; survey-charting is also the fresher angle).
- S2: 4 Derelict Salvage vs 12 Moonbase Builder → **4 wins** (C4: derelict stations as distinct places + a recognisable ship silhouette; a moonbase is one planet, less "space exploration" breadth).

Final:
- F: 1 Veil Survey vs 4 Derelict Salvage → **1 VEIL SURVEY wins** (C1: a sector map shows ship + planets + resource figure + log all in one frame; C2: chart % plus outer-ring rewards plus discoveries that change the route — a fuel cache refuels you, a beacon reveals a hidden world, a storm costs hull).

## CHAMPION — Veil Survey

**Fiction:** The Meridian Survey has sent one ship, the survey vessel *Kestrel*, to chart the Veil Sector before the colony fleet arrives. 12 named worlds in three rings around a relay beacon, plus a hidden 13th world revealed only by an ancient beacon.

**Core loop:** Thrust (keyboard or click-to-fly) → scan (Space / right-click) to reveal a world's type and value → hold close and slow to survey it → discovery lands in the log and changes the next move (fuel cache refuels, beacon reveals the hidden world, storm damages hull, ruins pay big chart points). Chart ≥ 80% and return to the relay beacon before the mission clock runs out.

**Depth:** fuel is spent only on thrust (coasting is free, so every burn is a decision); the clock never stops; outer-ring worlds are worth 2–3× chart points; docking at the beacon refuels but costs clock time; asteroids drift as hazards.

**Feel:** inertia/drift with visible thrust flame and trail, expanding scan rings that answer with revealed worlds, a discovery banner + chime when a survey completes, camera that follows with a slight lag.

**Look:** hand-drawn canvas worlds (ringed gas giant, ice moon, lava world, cratered rock, storm world, ruin world…) each with its own palette, parallax starfield + nebula, a recognisable survey ship (hull + dish + twin engines), a mission-control HUD (fuel gauge, clock, chart %, data/samples/hull, discovery log, sector minimap).

## Verification (done 2026-12-04 ~21:30 WIB, all PASS)
- [x] Static serve + Playwright play-test (headless Chromium, 1280×720): **zero console errors, zero failed requests, zero non-local requests** (70 requests, all localhost). Title screen shows; Launch button works; keyboard thrust drops fuel 100% → 97%; mouse click sets a waypoint; right-click fires a scan pulse; log updates live.
- [x] `node main.ts` (Node 24.22.1 here; grader uses Node 22) runs clean twice; **both runs byte-identical** (dossier.json 573,044 bytes, under the 1.5 MiB cap). Dossier: 14 source files, 66,734 bytes (under 160 KiB text cap), 0 vendored, 4 screenshots. `out/` removed after the check so the parent pushes only the entry.
- [x] Screenshots: 4 JPEGs, each 1280×720, 82–101 KB (≤ 256 KiB cap). 1-title (briefing over live sector), 2-flight (44% chart, 8 surveyed, banner + log + minimap), 3-scan (scan pulse ring mid-expansion + surveying lava world), 4-summary (genuine autopilot WIN: CHART COMPLETE, 90%, 12/13 worlds, score 2389). All four visibly show ship + planets + resource figures + discovery log.
- [x] No external URLs anywhere in game/; only dynamic imports are relative (`./sector.js`, `./ship.js`). game/ = 15 entries, 66,734 bytes (gate caps: 993 / 48 MiB). index.html 7,176 bytes (cap 1 MiB).
- [x] Bugs found + fixed during testing: (1) asteroid strikes spammed the log while idle at the beacon — rocks now spawn ≥320 from the beacon, hits have a 2 s grace period, log throttled to 1 strike line per 8 s; (2) autopilot died to hull damage in long sims — now refuels at the beacon below 35% fuel and flies home at ≥80% chart, so the summary scene is a genuine win; (3) scan pulses revealed the hidden world Erebus Prime — scans now never reveal it, only the Vesper beacon does; (4) scan pulse finished before the screenshot — staged pulse expands slowly (110 u/s) so the ring is mid-frame.
- [x] main.ts written in one message, then revised/extended in later messages (magic-byte screenshot check + dossier size report). README written across 3 messages. vendor/makefun-game.ts copied unchanged (sha256 dc671875… matches the kit).
- [ ] Parent must do: create repo **space-exploration-game** under mfahmiq AFTER the 2026-12-04T12:00Z opening (this build session started ~13:58Z, in-window), push this work dir, re-verify referral code **fntpv568** at submit time, submit before round-1 cutoff 2026-12-05T06:00Z. Do NOT submit the starter or any byte-identical file — everything here is original.
