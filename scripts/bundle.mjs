// Builds a single self-contained HTML file (CSS and JS inlined) at dist/gymcore-demo.html.
// Useful as an offline fallback: it opens straight from disk or a USB stick, no server needed
// (only the web fonts need internet; without it the system fonts are used).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = p => readFileSync(join(root, p), 'utf8');
let html = read('index.html');

html = html.replace(/<link rel="stylesheet" href="(css\/[^"]+)">/g, (_, p) => `<style>\n/* ${p} */\n${read(p)}</style>`);
html = html.replace(/<script src="(js\/[^"]+)"><\/script>/g, (_, p) => {
  const code = read(p);
  if (/<\/script/i.test(code)) throw new Error(`${p} contains "</script", which would break inlining`);
  return `<script>\n/* ${p} */\n${code}</script>`;
});
if (/(?:src|href)="(?:css|js)\//.test(html)) throw new Error('some local asset was not inlined');

mkdirSync(join(root, 'dist'), { recursive: true });
const out = join(root, 'dist', 'gymcore-demo.html');
writeFileSync(out, html);
console.log(`✔ ${out} (${(Buffer.byteLength(html) / 1024).toFixed(0)} KB)`);
