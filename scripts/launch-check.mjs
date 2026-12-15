// Lists placeholder values that must be replaced before launch. Exits 1 if any remain.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const file = join(dirname(fileURLToPath(import.meta.url)), '..', 'web', 'src', 'lib', 'site.ts');
const hits = readFileSync(file, 'utf8').split('\n').filter((l) => l.includes('// PLACEHOLDER'));
if (!process.env.NEXT_PUBLIC_SITE_URL) hits.push('NEXT_PUBLIC_SITE_URL is not set (using http://localhost:3000)');
if (hits.length) {
  console.log('Not ready to launch. Replace these:');
  hits.forEach((h) => console.log(' - ' + h.trim()));
  process.exit(1);
}
console.log('Launch check passed.');
