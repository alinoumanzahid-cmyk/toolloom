# Tool roadmap: 24 tools in 8 batches of 3

Built so far (115): Image Compressor, Image Resizer, Image Converter, Percentage Calculator, Word Counter, Age Calculator, Discount Calculator, Loan EMI Calculator (batch 1 done), Unit Converter, Case Converter, Password Generator (batch 2 done), Date Difference Calculator, Character Counter, Profit Margin Calculator (batch 3 done), ROI Calculator, Fuel Cost Calculator, Storage Calculator (batch 4 done), Countdown Calculator, Time Zone Converter, Text Formatter (batch 5 done), QR Code Generator, Image Cropper, Image to PDF (batch 6 done), PDF Merger, PDF Splitter, PDF Page Extractor (batch 7 done). Later lists (rows 21-180 in the owner's lists) added calculators, image, PDF, text and developer tools, then rows 166-180: Etsy, eBay, Amazon FBA, Shopify, Break-Even, ROAS Break-Even, VAT, Sales Tax, GST and Shipping Cost calculators, UTM Link Builder, Email Signature Generator, Barcode Generator and Invoice Generator. URL Shortener (row 178) was built later, with Upstash Redis storage. Video rows 56-70: built 9 (MOV/MP4/MKV/WebM/3GP/MTS to MP4 or MOV or WebM, and MP4/MOV to GIF); the remaining six (AVI, WMV, FLV and MPEG to MP4, MP4 to AVI, MKV to AVI) were built with FFmpeg WebAssembly, see ADR 0010. Batch 15 (21 Dec 2026, chosen for search demand): Mortgage, Tip and GPA calculators, Random Picker Wheel, Unix Timestamp Converter, JWT Decoder, Add Page Numbers to PDF, Reorder PDF Pages, PDF to Text, Sign PDF, MP4 to MP3 and Video Compressor. Next candidates: hash generator, due date and calorie calculators, timer, colour converter, AVIF converter, OCR (needs a new library, ask first). Batch 16 (21 Dec 2026): Hash Generator, Due Date, Calorie, Online Timer, Stopwatch, Colour Converter, AVIF to JPG, Number to Words, Roman Numerals, Password Strength, Text to Binary, Slug Generator.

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
