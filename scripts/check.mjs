// Fast static checks, no browser needed:
//  1. every JS file parses;
//  2. every file referenced by index.html exists (and every JS file is loaded);
//  3. every onclick="fn(...)" handler and every icon name points to something that exists;
//  4. no duplicate ids in the HTML.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const errors = [];
const html = readFileSync(join(root, 'index.html'), 'utf8');
const jsFiles = readdirSync(join(root, 'js')).filter(f => f.endsWith('.js'));
const js = jsFiles.map(f => readFileSync(join(root, 'js', f), 'utf8')).join('\n');

for (const f of jsFiles) {
  try { execFileSync(process.execPath, ['--check', join(root, 'js', f)], { stdio: 'pipe' }); }
  catch (e) { errors.push(`Syntax error in js/${f}:\n${e.stderr}`); }
}

for (const [, ref] of html.matchAll(/(?:src|href)="((?:css|js)\/[^"]+)"/g)) {
  if (!existsSync(join(root, ref))) errors.push(`index.html references ${ref}, which does not exist`);
}
const loaded = [...html.matchAll(/<script src="js\/([^"]+)"/g)].map(m => m[1]);
for (const f of jsFiles) if (!loaded.includes(f)) errors.push(`js/${f} exists but is not loaded by index.html`);

// global functions and bindings declared in the JS
const declared = new Set([...js.matchAll(/(?:^|\n)\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]*)/g)].map(m => m[1]));
for (const m of js.matchAll(/(?:^|\n)(?:const|let|var)\s+([A-Za-z_$][\w$]*)/g)) declared.add(m[1]);
const builtins = new Set(['if', 'return', 'event', 'this', 'location', 'history', 'window', 'document']);
const handlerSources = [html, js];
for (const src of handlerSources) {
  for (const [, body] of src.matchAll(/on(?:click|submit|change|input)=\\?["']([^"']+)["']/g)) {
    for (const [, fn] of body.matchAll(/(?:^|[;\s(])([A-Za-z_$][\w$]*)\s*\(/g)) {
      if (!declared.has(fn) && !builtins.has(fn)) errors.push(`handler calls ${fn}(), which is not declared`);
    }
  }
}

const icons = new Set([...readFileSync(join(root, 'js', 'icons.js'), 'utf8').matchAll(/^\s{2}([a-zA-Z]+):'/gm)].map(m => m[1]));
for (const src of [html, js]) {
  for (const [, name] of src.matchAll(/data-icon="([a-zA-Z]+)"/g)) if (!icons.has(name)) errors.push(`icon "${name}" is missing from icons.js`);
  for (const [, name] of src.matchAll(/icon\('([a-zA-Z]+)'/g)) if (!icons.has(name)) errors.push(`icon('${name}') is missing from icons.js`);
}

const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
if (dup.length) errors.push(`duplicate ids in the HTML: ${[...new Set(dup)].join(', ')}`);

if (errors.length) { console.error([...new Set(errors)].map(e => '✖ ' + e).join('\n')); process.exit(1); }
console.log(`✔ check ok — ${jsFiles.length} JS files, ${icons.size} icons, ${ids.length} ids`);
