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
// Full GPL text next to the program, plus a notice naming the exact source versions.
cpSync(join(root, '..', 'legal', 'GPL-2.0.txt'), join(dest, 'GPL-2.0.txt'));
writeFileSync(join(dest, 'LICENSE.txt'), [
  'ffmpeg-core.wasm is FFmpeg compiled to WebAssembly by the ffmpeg.wasm project (@ffmpeg/core 0.12.10).',
  'It is licensed under the GNU General Public License, version 2 or later (GPL-2.0-or-later), because it includes x264, x265 and other GPL parts.',
  'It is served here unmodified. The full licence text is in GPL-2.0.txt in this folder.',
  '',
  'Corresponding source code for this exact build:',
  '  Build scripts: https://github.com/ffmpegwasm/ffmpeg.wasm/tree/v0.12.10',
  '  FFmpeg n5.1.4: https://git.ffmpeg.org/gitweb/ffmpeg.git/tree/refs/tags/n5.1.4',
  '  x264 (ffmpegwasm fork, branch 4-cores): https://github.com/ffmpegwasm/x264/tree/4-cores',
  '  x265 3.4 (ffmpegwasm fork): https://github.com/ffmpegwasm/x265/tree/3.4',
  '  The other libraries (libvpx, LAME, Ogg, Theora, Opus, Vorbis, zlib, libwebp, FreeType, FriBidi, HarfBuzz, libass, zimg) are in the same build file:',
  '  https://github.com/ffmpegwasm/ffmpeg.wasm/blob/v0.12.10/Dockerfile',
  '',
  'You can also ask us for a copy of the source: contact@toolloom.pro. This offer is valid for at least three years from the date this build was published.',
  'See the /open-source page of this website for the full list of components it uses.',
  '',
].join('\n'));
console.log('Copied FFmpeg files to web/public/ffmpeg');
