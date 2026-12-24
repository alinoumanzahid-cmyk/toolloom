// Usage: node scripts/check-screens.mjs <screen-file> <component-file>...    checks English keys (used vs defined).
//        node scripts/check-screens.mjs --locale <code>                      checks a language against English for every screen file and help text.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
const root = new URL('../web/src/i18n/', import.meta.url).pathname;
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const marks = (s) => [...s.matchAll(/\{[a-zA-Z]+\}/g)].map((m) => m[0]).sort().join('');
const base = (k) => k.replace(/\.(zero|one|two|few|many|other)$/, '');
let bad = 0;
const fail = (m) => { bad++; console.log(m); };

if (process.argv[2] === '--locale') {
  const code = process.argv[3];
  const enFiles = readdirSync(root + 'screens/en').filter((f) => f.endsWith('.json'));
  for (const f of enFiles) {
    const en = read(root + 'screens/en/' + f).strings;
    const p = `${root}screens/${code}/${f}`;
    if (!existsSync(p)) { fail(`${code}: missing screens/${code}/${f}`); continue; }
    let loc; try { loc = read(p).strings ?? {}; } catch (e) { fail(`${code}/${f}: invalid JSON ${e.message}`); continue; }
    const enBases = new Set(Object.keys(en).map(base));
    for (const [k, v] of Object.entries(en)) {
      // a plural key may be replaced by the forms the language needs, as long as 'other' exists
      const has = k in loc || (/\.(one|other)$/.test(k) && `${base(k)}.other` in loc);
      if (!has) fail(`${code}/${f}: missing ${k}`);
      else if (k in loc) { if (!loc[k].trim()) fail(`${code}/${f}: empty ${k}`); else if (marks(loc[k]) !== marks(v)) fail(`${code}/${f}: placeholders differ in ${k}: ${loc[k]}`); }
    }
    for (const k of Object.keys(loc)) if (!enBases.has(base(k))) fail(`${code}/${f}: unknown key ${k}`);
  }
  const spec = new URL('../web/src/generated/tools.json', import.meta.url).pathname;
  const tools = Object.fromEntries(read(spec).map((t) => [t.slug, t]));
  const cfg = readFileSync(root + 'screens.ts', 'utf8');
  for (const m of cfg.matchAll(/^\s+'([a-z0-9-]+)':/gm)) {
    const slug = m[1]; const p = `${root}help/${code}/${slug}.json`;
    if (!existsSync(p)) { fail(`${code}: missing help/${code}/${slug}.json`); continue; }
    let h; try { h = read(p); } catch (e) { fail(`${code}/${slug}: invalid JSON`); continue; }
    const t = tools[slug];
    for (const f of ['howTo', 'benefits', 'examples']) if (!Array.isArray(h[f]) || h[f].length !== t[f].length || h[f].some((x) => typeof x !== 'string' || !x.trim())) fail(`help/${code}/${slug}: ${f} must have ${t[f].length} non-empty strings`);
    if (t.sections && (!Array.isArray(h.sections) || h.sections.length !== t.sections.length ||
      h.sections.some((section, i) => !section?.heading?.trim() ||
        !Array.isArray(section.paragraphs) || section.paragraphs.length !== t.sections[i].paragraphs.length ||
        section.paragraphs.some(paragraph => typeof paragraph !== 'string' || !paragraph.trim()))))
      fail(`help/${code}/${slug}: sections must match the English educational sections`);
    if (t.sections?.some((section, i) => section.table && !(h.sections?.[i]?.table?.length === section.table.length &&
      h.sections[i].table.every((row, r) => row.length === section.table[r].length && row.every((cell) => cell.trim())))))
      fail(`help/${code}/${slug}: tables must match the English ones`);
    if (!Array.isArray(h.faq) || h.faq.length !== t.faq.length || h.faq.some((x) => !x?.q?.trim() || !x?.a?.trim())) fail(`help/${code}/${slug}: faq must have ${t.faq.length} items with q and a`);
  }
  console.log(bad ? `${bad} problem(s)` : `OK: ${code}`);
  process.exit(bad ? 1 : 0);
}

const [file, ...components] = process.argv.slice(2);
const en = read(`${root}screens/en/${file}.json`).strings;
const common = read(root + 'screens/en/common.json').strings;
const all = { ...common, ...en };
const defined = new Set(Object.keys(all).map(base));
const used = new Set();
for (const c of components) {
  const src = readFileSync(c, 'utf8');
  for (const m of src.matchAll(/\b[sp]\(\s*(['"`])([^'"`$]+)\1/g)) used.add(m[2]);
}
for (const k of used) if (!defined.has(k)) fail(`used but not defined: ${k}`);
for (const k of Object.keys(en)) if (!used.has(base(k))) fail(`defined but never used: ${k}`);
console.log(bad ? `${bad} problem(s)` : `OK: ${file} (${used.size} keys)`);
process.exit(bad ? 1 : 0);
