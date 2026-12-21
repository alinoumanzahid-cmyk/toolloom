# ADR 0010: FFmpeg WebAssembly for AVI, WMV, FLV and MPEG (and MP4/MKV to AVI)

Status: accepted (owner asked for the remaining six video converters on 16 Dec 2026, after being told about the size and GPL licence). Legal review of the GPL position has NOT been done by a lawyer; see Open points.

## Context
ADR 0009 built nine video converters with the browser's own codecs. AVI, WMV, FLV and MPEG video cannot be decoded by browsers, and AVI cannot be written, so these six need FFmpeg.

## Decision
Use `@ffmpeg/core` 0.12.10 (FFmpeg and x264 as WebAssembly, GPL-2.0-or-later, 32 MB) and `@ffmpeg/ffmpeg` 0.12.15 (MIT wrapper), exact versions, installed with `--ignore-scripts`; `npm audit` shows 0 vulnerabilities.

- Single-thread core. The multi-thread core needs SharedArrayBuffer and so cross-origin isolation headers (COEP/COOP), which would stop Google ads from loading.
- Files are copied to `web/public/ffmpeg/` by `scripts/copy-ffmpeg-assets.mjs` before `dev` and `build` (not committed). They are served from our own domain, so the content security policy is unchanged (`worker-src 'self'`, `script-src 'self'`, `'wasm-unsafe-eval'` were already allowed).
- The wrapper is loaded at run time from `/ffmpeg/index.js` (not bundled), because Turbopack cannot bundle its dynamic worker URL.
- Downloaded only when a conversion starts (about 30 MB, cached by the browser).
- To MP4: H.264 (x264, veryfast, CRF 23) and AAC 128k, even dimensions, deinterlaced when MPEG. To AVI: MPEG-4 part 2 (Xvid tag, quality 4) and MP3 128k.
- Input limit 300 MB (input and output both sit in WebAssembly memory).

## Licence handling
The GPL part is a separate WebAssembly program used unmodified, loaded in its own worker and addressed only by messages and command-line arguments. We list it on `/open-source` with source links and offer the source on request, and `public/ffmpeg/LICENSE.txt` states the licence. 

## Update 21 Dec 2026
Full GPL-2.0 text added (`legal/GPL-2.0.txt`, served as `/ffmpeg/GPL-2.0.txt`). The notice and `/open-source` now link to the exact source versions (ffmpeg.wasm v0.12.10, FFmpeg n5.1.4, x264 4-cores branch, x265 3.4) and give a three-year written offer. Still open: lawyer confirmation and the H.264/H.265 patent question.

## Open points
- Whether combining this with an ad-supported site raises any GPL obligation beyond the above is a legal question. Ask a solicitor before large-scale launch. If advised against, the six pages can be removed (set the specs to draft) without affecting anything else.
- x264 and some codecs are subject to patents in some countries; this is the same position as any site offering MP4 encoding.
- Real contact email in `lib/site.ts` is needed so the source offer works.
