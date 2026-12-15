import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { validateTool } from './spec-lib.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'tools-spec');
const files = readdirSync(join(root, 'tools')).filter((f) => f.endsWith('.json'));
const tools = files.map((f) => ({ f, t: JSON.parse(readFileSync(join(root, 'tools', f), 'utf8')) }));
const slugs = tools.map((x) => x.t.slug);
const errors = [];
for (const { f, t } of tools) {
  const vp = join(root, 'vectors', f);
  const v = existsSync(vp) ? JSON.parse(readFileSync(vp, 'utf8')) : null;
  errors.push(...validateTool(t, f, v, slugs));
}
if (new Set(slugs).size !== slugs.length) errors.push('duplicate slugs');
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`OK: ${tools.length} tool spec(s) valid`);
