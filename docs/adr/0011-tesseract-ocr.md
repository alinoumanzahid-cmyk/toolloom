# ADR 0011: Tesseract.js for Image to Text (OCR)

Status: accepted (owner approved the new library on 21 Dec 2026, after being told it adds about 15 MB that loads only on that page).

## Decision
Use `tesseract.js` 7.0.0 (Apache-2.0) with its engine `tesseract.js-core` 7.0.0 (Apache-2.0) and the English model from `@tesseract.js-data/eng` 1.0.0 (package MIT; the model is Tesseract's `tessdata_best`, Apache-2.0), exact versions. Installed with install scripts not run.

- By default Tesseract.js downloads its worker, engine and language data from a public CDN. That would send a request to a third party and break our "nothing leaves your device" promise, so all files are copied to `web/public/ocr/` by `scripts/copy-ocr-assets.mjs` before `dev` and `build` (not committed) and loaded from our own site. A browser test fails if the OCR run calls any other host.
- Only the LSTM engine builds (three variants; the browser picks the fastest it can run) and the integer English model (about 3 MB) are shipped. Total about 15 MB in `public/ocr`, but a visitor downloads roughly 7 MB, and only on the Image to Text page.
- The content security policy needed no change (`worker-src 'self' blob:`, `script-src 'self' 'wasm-unsafe-eval'`).
- Pictures are drawn to a white-backed canvas first, so the photo's rotation is applied, transparent PNGs read correctly, and the longest side is capped at 4000 px.

## Languages (added 21 Dec 2026)
14 languages: English, Spanish, French, German, Portuguese, Italian, Russian, Turkish, Arabic, Urdu, Hindi, Chinese (Simplified), Japanese, Korean. One `@tesseract.js-data/<code>` package each (1.0.0, MIT, models Apache-2.0), `LANGUAGES` in `web/src/lib/image/ocr.ts`, and the same list in `scripts/copy-ocr-assets.mjs` (a test keeps them equal). `public/ocr` is about 41 MB, but a visitor downloads only the engine plus the one language chosen. Arabic and Urdu show the result right to left.

## Consequences
To add a language: install its `@tesseract.js-data/<code>` package, add it to both lists. Accuracy drops on handwriting, curved pages and tiny text; the page says so.
