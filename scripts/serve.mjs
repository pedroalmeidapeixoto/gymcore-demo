// Minimal dependency-free static server for running the demo and the tests locally.
// Usage: node scripts/serve.mjs   →   http://127.0.0.1:4173
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const PORT = Number(process.env.PORT) || 4173;
const HOST = process.env.HOST || '127.0.0.1';
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};
// Only what ships to GitHub Pages is served (no tests/, node_modules/, etc.).
const PUBLIC = ['index.html', 'css/', 'js/'];

createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '');
    if (path === '') path = 'index.html';
    const file = normalize(join(ROOT, path));
    const allowed = file.startsWith(ROOT) && PUBLIC.some(p => path === p || (p.endsWith('/') && path.startsWith(p)));
    if (!allowed || !(await stat(file)).isFile()) throw new Error('404');
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
}).listen(PORT, HOST, () => console.log(`GymCore demo at http://${HOST}:${PORT}`));
