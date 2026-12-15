# ADR 0007: PDF renderer (pdf.js)

Status: accepted (owner approved on 15 Dec 2026)

## Context
PDF to JPG has to draw PDF pages as pictures. `pdf-lib`, used by the other PDF tools, edits PDFs but cannot render them.

## Decision
Use `pdfjs-dist` 6.5.438 (Mozilla pdf.js, Apache-2.0). Exact version, installed with `--ignore-scripts`; `npm audit` shows 0 vulnerabilities. It has one optional dependency (`@napi-rs/canvas`, a Node-only native add-on). It is installed with the project but never reaches the browser bundle, which only uses the browser canvas.

- Loaded with a dynamic `import()` on the PDF to JPG page, and only when a PDF is added. About 460 KB for the library and 1.2 MB for the worker, loaded on demand; other pages are unaffected.
- The worker is served from our own site (`worker-src 'self'`, already allowed by the CSP).
- Fonts, character maps, colour profiles and WebAssembly helpers (about 4 MB in total, fetched only when a PDF needs them) are copied from the package into `web/public/pdfjs` by `scripts/copy-pdfjs-assets.mjs`, which runs before `dev` and `build`. The copies are not committed.
- No eval: pdf.js 6 does not need it, and PDF scripting is not used. WebAssembly runs under the existing `'wasm-unsafe-eval'` allowance (ADR 0006).

## Consequences
- Rendering runs on the main thread canvas with the parsing in a worker. Pages are rendered one at a time and the canvas is released after each. Pages over about 25 million pixels are scaled down; at most 200 pages per run.
- Text in the JPG is pixels. Annotations and form fields are drawn as the PDF shows them.
- Updating pdf.js means re-running the tests, because the data files are copied from the package version.
