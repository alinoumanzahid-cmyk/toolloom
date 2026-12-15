// Copies the pdf.js data files (fonts, character maps, colour profiles, WebAssembly helpers) into web/public/pdfjs
// so the PDF to JPG tool can load them from our own site. Runs before `dev` and `build`. The copies are not committed.
import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'web');
const src = join(root, 'node_modules', 'pdfjs-dist');
const dest = join(root, 'public', 'pdfjs');
if (!existsSync(src)) {
  console.error('pdfjs-dist is not installed. Run npm install in web/ first.');
  process.exit(1);
}
rmSync(dest, { recursive: true, force: true });
mkdirSync(dest, { recursive: true });
for (const dir of ['standard_fonts', 'cmaps', 'iccs', 'wasm']) cpSync(join(src, dir), join(dest, dir), { recursive: true });
cpSync(join(src, 'LICENSE'), join(dest, 'LICENSE'));
console.log('Copied pdf.js data files to web/public/pdfjs');
