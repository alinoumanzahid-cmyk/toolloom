# Third-party notices

## qrcode-generator 2.0.4

Used for QR code generation. https://github.com/kazuhikoarase/qrcode-generator

The MIT License (MIT)

Copyright (c) 2009 Kazuhiko Arase

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

"QR Code" is a registered trademark of DENSO WAVE INCORPORATED.

## pdf-lib 1.17.1

Used to merge, split and extract pages from PDF files in the browser. https://github.com/Hopding/pdf-lib

MIT License. Copyright (c) 2019 Andrew Dillon.

It depends on these packages, which are included with it:
- pako 1.0.11 (MIT AND Zlib). Copyright (C) 2014-2017 by Vitaly Puzrin and Andrei Tuputcyn.
- @pdf-lib/standard-fonts 1.0.0 (MIT). Copyright (c) 2019 Andrew Dillon.
- @pdf-lib/upng 1.0.1 (MIT). Copyright (c) 2019 Andrew Dillon, based on UPNG.js by Photopea.
- tslib 1.x (0BSD).

The MIT licence text above for qrcode-generator applies in the same words to the MIT licensed packages here, with the copyright holders named in this list.

## Services

- Exchange rates for the Currency Converter come from ExchangeRate-API (https://www.exchangerate-api.com), open access endpoint. Attribution link is shown on the tool page as their terms require. Rates may not be redistributed or used for programmatic access by others.

## libheif-js 1.23.7 (HEIC to JPG)
- Licence: LGPL-3.0 (libheif-js wrapper and libheif). Full text: node_modules/libheif-js/LICENSE and https://www.gnu.org/licenses/lgpl-3.0.html
- Source: https://github.com/catdad-experiments/libheif-js and https://github.com/strukturag/libheif
- Used unmodified, in a separately loaded chunk, only on the HEIC to JPG page.

## pdfjs-dist 6.5.438 (PDF to JPG)
- Licence: Apache-2.0. Copyright Mozilla Foundation and contributors. Full text: web/node_modules/pdfjs-dist/LICENSE (also copied to web/public/pdfjs/LICENSE at build time).
- Source: https://github.com/mozilla/pdf.js
- The package also ships helper libraries under their own licences (OpenJPEG, JBIG2, QCMS, QuickJS: see the LICENSE_* files in pdfjs-dist/wasm). QuickJS is not used by this site.

## terser 5.51.4 (JavaScript Minifier)
- Licence: BSD-2-Clause. Copyright Mihai Bazon and contributors. Full text: web/node_modules/terser/LICENSE.
- Source: https://github.com/terser/terser
- Dependencies used in the browser: acorn (MIT), @jridgewell/source-map and its dependencies (MIT), source-map-support (MIT).

## mediabunny 1.66.8 (video converters)
- Licence: MPL-2.0. Copyright Vanilagy and contributors. Full text: web/node_modules/mediabunny/LICENSE.
- Source: https://github.com/Vanilagy/mediabunny
- Used unmodified, in a separately loaded chunk, only on the video converter pages. Source files of mediabunny that we do not change remain available at the link above, as the MPL requires.
- Dependencies: type definitions only (@types/dom-webcodecs, @types/dom-mediacapture-transform, MIT).

## FFmpeg via @ffmpeg/core 0.12.10 and @ffmpeg/ffmpeg 0.12.15 (AVI, WMV, FLV and MPEG converters)
- @ffmpeg/core (FFmpeg and x264 compiled to WebAssembly by the ffmpeg.wasm project): GPL-2.0-or-later. Source: https://github.com/ffmpegwasm/ffmpeg.wasm (build scripts), https://ffmpeg.org/, https://www.videolan.org/developers/x264.html. Licence text: https://www.gnu.org/licenses/old-licenses/gpl-2.0.txt
- @ffmpeg/ffmpeg (small wrapper): MIT. Copyright ffmpeg.wasm contributors.
- Used unmodified. Files are copied to web/public/ffmpeg at build time (not committed), loaded only on those converter pages, and run as a separate WebAssembly program inside a Web Worker. The website's own code talks to it only through messages and command-line style arguments.
- The /open-source page of the website lists this and offers the corresponding source on request.
