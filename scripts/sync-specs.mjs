// Copies tools-spec/tools/*.json into web/src/generated/tools.json (committed),
// so the web app can build from its own folder (Vercel root = web/).
// Use `node scripts/sync-specs.mjs --check` in CI to confirm the copy is current.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { updateLastmod } from './lastmod.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'tools-spec', 'tools');
const out = join(root, 'web', 'src', 'generated', 'tools.json');
const tools = readdirSync(dir).filter((f) => f.endsWith('.json')).sort()
  .map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')));
const text = JSON.stringify(tools, null, 2) + '\n';
if (process.argv.includes('--check')) {
  if (!existsSync(out) || readFileSync(out, 'utf8') !== text) {
    console.error('web/src/generated/tools.json is out of date. Run: node scripts/sync-specs.mjs');
    process.exit(1);
  }
  console.log('Generated tools.json is current');
} else {
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, text);
  updateLastmod(root, tools);
  console.log(`Wrote ${tools.length} tool(s) to web/src/generated/tools.json`);
}
