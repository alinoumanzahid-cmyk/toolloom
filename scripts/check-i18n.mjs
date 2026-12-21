// Checks translation files. Usage: node scripts/check-i18n.mjs [code ...]   (no code = every language found)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
const root = new URL('../web/src/i18n/', import.meta.url).pathname;
const ui = JSON.parse(readFileSync(root + 'ui/en.json', 'utf8'));
const src = JSON.parse(readFileSync(root + 'source/tools-en.json', 'utf8'));
const codes = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(root + 'ui').map((f) => f.replace('.json', '')).filter((c) => c !== 'en');
const marks = (s) => [...s.matchAll(/\{[a-z]+\}|\[\[|\]\]/gi)].map((m) => m[0]).sort().join('');
let bad = 0;
const fail = (c, m) => { bad++; console.log(`${c}: ${m}`); };
for (const c of codes) {
  for (const f of ['ui', 'tools']) if (!existsSync(`${root}${f}/${c}.json`)) fail(c, `missing ${f}/${c}.json`);
  if (!existsSync(`${root}ui/${c}.json`) || !existsSync(`${root}tools/${c}.json`)) continue;
  let u, t;
  try { u = JSON.parse(readFileSync(`${root}ui/${c}.json`, 'utf8')); t = JSON.parse(readFileSync(`${root}tools/${c}.json`, 'utf8')); } catch (e) { fail(c, 'invalid JSON: ' + e.message); continue; }
  for (const k of Object.keys(ui)) {
    if (typeof u[k] !== 'string' || !u[k].trim()) fail(c, `ui key missing or empty: ${k}`);
    else if (marks(u[k]) !== marks(ui[k])) fail(c, `ui placeholders differ in ${k}: ${u[k]}`);
  }
  for (const k of Object.keys(u)) if (!(k in ui)) fail(c, `unknown ui key ${k}`);
  if (!Array.isArray(t.privacy) || t.privacy.length !== src.privacy.length) fail(c, 'privacy list has the wrong length');
  else t.privacy.forEach((p, i) => { if (!p?.trim()) fail(c, `privacy ${i} empty`); else if (src.privacy[i].startsWith('🔒') && !p.startsWith('🔒')) fail(c, `privacy ${i} lost the 🔒`); });
  for (const [slug, s] of Object.entries(src.tools)) {
    const x = t.tools?.[slug];
    if (!x) { fail(c, `tool missing: ${slug}`); continue; }
    for (const f of ['name', 'title', 'summary']) if (typeof x[f] !== 'string' || !x[f].trim()) fail(c, `${slug}.${f} empty`);
    if (x.title && [...x.title].length > 70) fail(c, `${slug}.title is ${[...x.title].length} characters (max 70)`);
    if (x.name && x.name === s.name && !/^[A-Z0-9 .+-]+$/.test(s.name) && !['ja', 'ko', 'zh'].includes(c) && s.name.split(' ').length > 1) fail(c, `${slug}.name looks untranslated: ${x.name}`);
  }
  for (const k of Object.keys(t.tools ?? {})) if (!(k in src.tools)) fail(c, `unknown tool ${k}`);
}
console.log(bad ? `${bad} problem(s)` : `OK: ${codes.join(', ')}`);
process.exit(bad ? 1 : 0);
