// Copies Tesseract.js (OCR) files into web/public/ocr so Image to Text loads everything from our own site.
// Nothing is fetched from a CDN, and images never leave the device. Runs before `dev` and `build`; the copies are not committed.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'web');
const nm = join(root, 'node_modules');
const worker = join(nm, 'tesseract.js', 'dist', 'worker.min.js');
const core = join(nm, 'tesseract.js-core');
// Keep this list the same as LANGUAGES in web/src/lib/image/ocr.ts (a test checks it).
const LANGS = ['eng', 'spa', 'fra', 'deu', 'por', 'ita', 'rus', 'ara', 'urd', 'hin', 'tur', 'chi_sim', 'jpn', 'kor'];
const langFile = (l) => join(nm, '@tesseract.js-data', l, '4.0.0_best_int', `${l}.traineddata.gz`);
if (![worker, core, ...LANGS.map(langFile)].every(existsSync)) {
  console.error('tesseract.js packages are not installed. Run npm install in web/ first.');
  process.exit(1);
}
const dest = join(root, 'public', 'ocr');
rmSync(dest, { recursive: true, force: true });
mkdirSync(join(dest, 'core'), { recursive: true });
mkdirSync(join(dest, 'lang'), { recursive: true });
cpSync(worker, join(dest, 'worker.min.js'));
// Three builds of the engine; the browser picks the fastest one it can run.
for (const f of ['tesseract-core-lstm.wasm.js', 'tesseract-core-simd-lstm.wasm.js', 'tesseract-core-relaxedsimd-lstm.wasm.js']) cpSync(join(core, f), join(dest, 'core', f));
for (const l of LANGS) cpSync(langFile(l), join(dest, 'lang', `${l}.traineddata.gz`));
cpSync(join(core, 'LICENSE'), join(dest, 'LICENSE-Apache-2.0.txt'));
writeFileSync(join(dest, 'LICENSE.txt'), [
  'These files let the Image to Text tool read text from pictures on your own device.',
  '  worker.min.js            Tesseract.js 7.0.0 (Apache License 2.0) https://github.com/naptha/tesseract.js',
  '  core/*.wasm.js           Tesseract.js-core 7.0.0, the Tesseract OCR engine compiled to WebAssembly (Apache License 2.0) https://github.com/naptha/tesseract.js-core',
  '  lang/*.traineddata.gz    Language models "tessdata_best" in integer form: ' + LANGS.join(', ') + ' (Apache License 2.0) https://github.com/tesseract-ocr/tessdata_best',
  'The Apache License 2.0 text is in LICENSE-Apache-2.0.txt in this folder. The files are served unmodified.',
  '',
].join('\n'));
console.log('Copied Tesseract files to web/public/ocr');
