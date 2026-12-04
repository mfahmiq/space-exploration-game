// Veil Survey — the hand-in program (Node 22, standard library only). It copies
// this repository's game/ and screenshots/ beside it into /output (or
// MAKEFUN_OUTPUT_DIR outside the grader) and writes /output/dossier.json with
// the vendored make.fun library, so the sealed gate can check the entry and the
// judge can read it. Run it locally first:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The run must be byte-identical every time: the files are copied as they are,
// and buildDossier is deterministic over them.

import { cpSync, existsSync, lstatSync, mkdirSync, openSync, closeSync, readSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps for a game entry: the text budget shapes the dossier,
// the rest refuse an entry the gate would refuse, so a local run fails loudly
// here instead of silently on the platform.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

// Copy the game and its screenshots into the output directory.
mkdirSync(out, { recursive: true });
if (!existsSync(join(here, 'game', 'index.html'))) fail('game/index.html is missing');
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// A quick local pre-check, so a missing, oversized or non-image screenshot is
// caught before buildDossier stops at it: count the screenshots, their bytes
// and their magic bytes (PNG or JPEG only).
const shots = readdirSync(join(out, 'screenshots'))
  .filter((name) => !name.startsWith('.'))
  .sort();
if (shots.length < 3 || shots.length > 4) {
  fail(`screenshots/ holds ${shots.length} images, the gate wants 3 or 4: ${shots.join(', ')}`);
}
for (const name of shots) {
  const shotPath = join(out, 'screenshots', name);
  const bytes = lstatSync(shotPath).size;
  if (bytes > 262144) fail(`screenshots/${name} is ${bytes} bytes, over the 256 KiB cap`);
  const head = Buffer.alloc(8);
  const fd = openSync(shotPath, 'r');
  try {
    readSync(fd, head, 0, 8, 0);
  } finally {
    closeSync(fd);
  }
  const isPng = head.equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
  if (!isPng && !isJpeg) fail(`screenshots/${name} is neither a PNG nor a JPEG`);
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (err instanceof DossierError) {
    fail(`no dossier.json written: buildDossier refused the entry: ${err.message}`);
  }
  throw err;
}

const dossierBytes = statSync(join(out, 'dossier.json')).size;
console.log(`main.ts: wrote ${join(out, 'dossier.json')} (${dossierBytes} bytes, ${shots.length} screenshots, game/ copied)`);
