# ADR 0005: PDF library

Date: 2026-12-15. Status: accepted (owner approved adding pdf-lib).

## Decision
Use `pdf-lib` 1.17.1 (MIT), pinned to an exact version, for PDF Merger, PDF Splitter and PDF Page Extractor. Image to PDF still uses our own small writer.

## Facts checked before adding
- Licence MIT. It has four small dependencies (pako, @pdf-lib/standard-fonts, @pdf-lib/upng, tslib), all permissively licensed. It is not dependency-free.
- `npm audit` reports 0 vulnerabilities.
- Last published May 2022, so it is effectively unmaintained. A maintained fork, `@cantoo/pdf-lib`, exists but pulls in more dependencies (colour and HTML parsers). Revisit if a real bug appears.
- Size: one chunk of about 425 KB (175 KB gzipped) that loads only on the three PDF pages. Other pages are unaffected.

## Behaviour we had to handle
- It happily "opens" some damaged files as an empty document or throws a raw TypeError. `lib/pdf/edit.ts` turns both into a clear message and rejects documents with no pages.
- It throws a plain `Error` (not `EncryptedPDFError`) for password protected files in our bundle, so we also match the message text. There is a unit and a browser test using a locked PDF made with pypdf.
- Page copying keeps content, text and images. Bookmarks, form fields and links between pages may be lost. This is stated in each tool's FAQ.

## Verified independently
Merged and extracted files were opened with pypdf: page counts, page order (by comparing the embedded images) and the producer name were correct.
