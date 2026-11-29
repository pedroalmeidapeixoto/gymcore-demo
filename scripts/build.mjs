// Collects only what visitors need (index.html, css/, js/) into _site/ for static hosting (Vercel).
// Uses plain copyFileSync on purpose: fs.cpSync fails on Windows under Node 24 for some non-ASCII paths.
import { copyFileSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = join(root, '_site');

function copy(src, dest) {
  if (statSync(src).isDirectory()) {
    mkdirSync(dest, { recursive: true });
    for (const entry of readdirSync(src)) copy(join(src, entry), join(dest, entry));
  } else {
    copyFileSync(src, dest);
  }
}

mkdirSync(out, { recursive: true });
// Empty the folder instead of deleting it: on Windows a just-deleted folder can stay locked for a moment.
for (const entry of readdirSync(out)) rmSync(join(out, entry), { recursive: true, force: true, maxRetries: 5 });
for (const p of ['index.html', 'css', 'js']) copy(join(root, p), join(out, p));
console.log(`✔ site ready in ${out}: ${readdirSync(out).join(', ')}`);
