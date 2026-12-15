// Copies FFmpeg (WebAssembly) and its worker into web/public/ffmpeg so the AVI, WMV, FLV and MPEG converters load it from our own site.
// Runs before `dev` and `build`. The copies are not committed (the WebAssembly file is about 32 MB).
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'web');
const core = join(root, 'node_modules', '@ffmpeg', 'core');
const wrapper = join(root, 'node_modules', '@ffmpeg', 'ffmpeg', 'dist', 'esm');
if (!existsSync(core) || !existsSync(wrapper)) {
  console.error('@ffmpeg packages are not installed. Run npm install in web/ first.');
  process.exit(1);
}
const dest = join(root, 'public', 'ffmpeg');
rmSync(dest, { recursive: true, force: true });
mkdirSync(dest, { recursive: true });
for (const f of ['ffmpeg-core.js', 'ffmpeg-core.wasm']) cpSync(join(core, 'dist', 'esm', f), join(dest, f));
// The small wrapper that talks to the worker is copied too, and loaded at run time, so the site's bundler does not process it.
for (const f of ['index.js', 'classes.js', 'types.js', 'utils.js', 'worker.js', 'const.js', 'errors.js']) cpSync(join(wrapper, f), join(dest, f));
writeFileSync(join(dest, 'LICENSE.txt'), [
  'ffmpeg-core.wasm is FFmpeg compiled to WebAssembly by the ffmpeg.wasm project (@ffmpeg/core 0.12.10).',
  'It is licensed under the GNU General Public License, version 2 or later (GPL-2.0-or-later), because it includes x264 and other GPL parts.',
  'Licence text: https://www.gnu.org/licenses/old-licenses/gpl-2.0.txt',
  'Source code: https://github.com/ffmpegwasm/ffmpeg.wasm (build scripts) and https://ffmpeg.org/ (FFmpeg), https://www.videolan.org/developers/x264.html (x264).',
  'See the /open-source page of this website for the full list of components it uses.',
  '',
].join('\n'));
console.log('Copied FFmpeg files to web/public/ffmpeg');
