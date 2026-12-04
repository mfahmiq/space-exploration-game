// A tiny static server for game/ (Node 22, standard library only), for local
// play-testing only: `node serve.ts` serves game/ on http://localhost:8080.
// It sends the MIME types a browser game needs and refuses any path outside
// game/. It is a development convenience, not part of the entry: main.ts
// copies only game/ and screenshots/ into /output.

import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('./game', import.meta.url)));
const args = process.argv.slice(2);
const portIndex = args.indexOf('--port');
const requested = portIndex === -1 ? 8080 : Number(args[portIndex + 1]);
const port = Number.isInteger(requested) && requested > 0 && requested < 65536 ? requested : 8080;

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};

createServer((request, response) => {
  const urlPath = decodeURIComponent(request.url?.split('?')[0] ?? '/');
  const safe = normalize(join(root, urlPath === '/' ? 'index.html' : urlPath));
  if (!safe.startsWith(root + sep) && safe !== root) {
    response.writeHead(403);
    response.end('forbidden');
    return;
  }
  let stat;
  try {
    stat = statSync(safe);
  } catch {
    response.writeHead(404);
    response.end('not found');
    return;
  }
  if (!stat.isFile()) {
    response.writeHead(404);
    response.end('not found');
    return;
  }
  response.writeHead(200, {
    'content-type': MIME[extname(safe)] ?? 'application/octet-stream',
    'content-length': stat.size,
  });
  createReadStream(safe).pipe(response);
}).listen(port, () => {
  console.log(`Veil Survey at http://localhost:${port}/  (try ?shot=title, ?shot=flight, ?shot=scan, ?shot=summary)`);
});
