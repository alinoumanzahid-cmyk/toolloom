# Tool roadmap: 24 tools in 8 batches of 3

Built so far (38): Image Compressor, Image Resizer, Image Converter, Percentage Calculator, Word Counter, Age Calculator, Discount Calculator, Loan EMI Calculator (batch 1 done), Unit Converter, Case Converter, Password Generator (batch 2 done), Date Difference Calculator, Character Counter, Profit Margin Calculator (batch 3 done), ROI Calculator, Fuel Cost Calculator, Storage Calculator (batch 4 done), Countdown Calculator, Time Zone Converter, Text Formatter (batch 5 done), QR Code Generator, Image Cropper, Image to PDF (batch 6 done), PDF Merger, PDF Splitter, PDF Page Extractor (batch 7 done).

Order is by search demand, ease and monetisation. Each batch is finished only when: spec + shared test vectors, unit tests, browser tests, lint, typecheck and build all pass, docs updated, pushed.

| Batch | Tools | Notes |
|-------|-------|-------|
| 1 | Age Calculator, Discount Calculator, Loan EMI Calculator | DONE. Pure maths, high demand |
| 2 | Unit Converter, Case Converter, Password Generator | DONE. Password uses the browser's secure random generator |
| 3 | Date Difference Calculator, Character Counter, Profit Calculator | DONE (built as Profit Margin Calculator). Character Counter gets its own purpose (limits for X posts, SMS, meta descriptions) to avoid duplicating Word Counter |
| 4 | ROI Calculator, Fuel Cost Calculator, Storage Calculator | DONE. Storage = data size converter (decimal and binary) plus how many files fit |
| 5 | Countdown Calculator, Time Zone Converter, Text Formatter | DONE. Time zones use the browser's Intl support; Text Formatter = space, line and list clean-up |
| 6 | QR Code Generator, Image Cropper, Image to PDF | DONE. One approved library (qrcode-generator, ADR 0004); PDF writer is our own |
| 7 | PDF Merger, PDF Splitter, PDF Page Extractor | DONE. Uses the approved pdf-lib (ADR 0005) |
| 8 | PDF Compressor, Currency Converter (DONE), Background Remover (pending approval) | Hardest: needs live exchange rates (outside service), a large AI model, and honest limits on in-browser PDF compression. Re-check worth before building. |

Rules: no new dependency or outside service without the owner's approval; no certification or accuracy claims the tool cannot back up (finance tools: "for information only, not financial advice").
