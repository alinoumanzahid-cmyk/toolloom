# ADR 0004: QR code library

Date: 2026-12-15. Status: accepted (owner approved adding one QR library).

## Decision
Use `qrcode-generator` 2.0.4 (MIT, by Kazuhiko Arase) for the QR code maths, pinned to an exact version.

## Why
- Zero runtime dependencies, so no extra supply chain. `npm audit` reports 0 vulnerabilities.
- Small: only the one `qrcode.mjs` module (about 52 KB unminified) is bundled, and only on the QR page.
- Gives the module matrix, so drawing (SVG, PNG, colours, margin) is our own code and we control the output.
- Checked against an independent reader: 20 of 21 generated codes (all four error correction levels, URLs, Wi-Fi text, long text, UTF-8 and emoji) decoded exactly with OpenCV's QR reader. The one miss decoded fine at other image scales, so it was a reader quirk.

## Notes
- The library's default text encoding is not UTF-8, so `lib/qr/qr.ts` replaces `stringToBytes` with a `TextEncoder` version. Always keep that line.
- Shared test vectors check module counts (symbol size) and contrast ratios, not the exact pattern, because the mask choice may differ between libraries. Flutter can use any library that gives the same module counts.
- Licence notice is in `THIRD_PARTY_NOTICES.md`.

## Image to PDF
No PDF library. `lib/pdf/pdf.ts` writes a minimal PDF 1.4 (one JPEG per page) itself, checked by unit tests (structure and xref offsets) and opened successfully with pypdf in an independent check.
