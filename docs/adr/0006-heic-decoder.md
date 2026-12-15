# ADR 0006: HEIC decoder (libheif-js)

Status: accepted (owner approved on 15 Dec 2026)

## Context
HEIC to JPG needs a HEIC decoder in the browser. Only Safari can read HEIC natively, so a library is required.

## Options
- `heic2any` 0.0.4: MIT label, no dependencies, but last published March 2023 and it bundles an old libheif. It decodes files from strangers, so an unmaintained decoder is a security concern.
- `heic-to` 1.6.7: LGPL-3.0, 26 MB unpacked, newer libheif.
- `libheif-js` 1.23.7: LGPL-3.0, no dependencies, published December 2026, tracks current libheif. **Chosen.**

## Decision
Use `libheif-js` 1.23.7 (exact version, installed with `--ignore-scripts`, `npm audit` shows 0 vulnerabilities), loading the `wasm-bundle` variant (WebAssembly inside the JS file, about 2 MB) with a dynamic `import()` so it is only downloaded when someone adds a HEIC file. No other page is affected.

## Consequences
- The site's CSP gains `'wasm-unsafe-eval'` in `script-src`. This allows WebAssembly only; JavaScript `eval()` stays blocked.
- LGPL-3.0: the library is used unmodified, kept in its own lazily loaded chunk, and the licence text and source link are listed in `THIRD_PARTY_NOTICES.md`. How the LGPL applies to JavaScript bundled by a build tool is not settled law. If the owner wants certainty, get legal advice, or replace the decoder (the wrapper is in `web/src/lib/image/heic.ts`) or serve the wasm as a separate file.
- Decoding runs on the main thread and a large photo can freeze the page for a few seconds. Moving it to a Web Worker is a possible later improvement.
- Only the first (main) image in a HEIC file is converted. Metadata is not copied.
