# Changelog

- 2026-12-27: Address generator shows an address on opening, copies single fields, filters by state or region, has more cities and postcodes and TXT download.
- 2026-12-26: New Random Address Generator for testing forms (seven countries, made-up streets, CSV and JSON), in 15 languages.
- 2026-12-26: Better titles and written guides for the character counter (15 languages) and the German word counter, based on what people search.
- 2026-12-26: New title and written guide (15 languages) for Remove Extra Spaces, based on what people search.
- 2026-12-26: Better titles, descriptions and written guides for the Spanish fraction calculator and the Japanese average calculator, based on what people search.
- 2026-12-25: SEO fixes: sitemap "last changed" dates, category introductions in 15 languages, home page preview image and site data, longer translated descriptions, and calculator results read as a list by screen readers.
- 2026-12-24: Five pay calculators: hourly to salary, salary to hourly, overtime, time and a half, and pay raise, in 15 languages.
- 2026-12-24: Compound interest calculator: withdrawals, yearly deposit increase, inflation, rate comparison, time to double, return on money put in, stacked yearly chart and a by-year or by-month table, in 15 languages.
- 2026-12-24: Scrolling no longer changes the value in a number box (the box stays selected and the page scrolls), and clicking empty space beside a field no longer selects it. Applies to every tool.
- 2026-12-24: Fixes from review: eBay ad fee now on the whole sale (shipping and tax included); annuity zero payout shows a message; yen without decimals; all CSV downloads have translated headings and open correctly in Excel; currency menu says "Default"; four clearer worked examples.
- 2026-12-24: Storage Calculator: in-depth guide with file-size and capacity tables, worked example, backup time and two more questions, in 15 languages. Tool page sections can now include a table.
- 2026-12-24: Five more calculators (cash back, loan payoff, money counter, million to billion, price per square foot) with educational sections, in 15 languages.
- 2026-12-24: Review fixes: mortgage worked example (yearly tax and insurance) in 15 languages; empty optional boxes count as 0; loan APR no longer changes with extra payments; an empty stock purchase row is ignored; break-even shows expected profit only once units are entered.
- Grouped tools on all nine category pages and added same-page navigation in all 15 languages.

## 2026-12-15 - M0 Foundation
- 2026-12-24: Upgraded nine everyday finance tools with quantities, currencies, annual bonus pay, round-trip and shared fuel costs, tip exclusions, reverse percentages and exchange fee estimates. Added calculation articles and worked examples in all 15 languages.
- 2026-12-24: Upgraded ten merchant calculators with currency choices, total costs, downloadable calculations, sales-volume and order-cost scenarios, shipment quantities and corrected monthly subscription allocation and shipping weight rounding. Added localized formula guides and examples in all 15 languages.
- 2026-12-24: Improved five planning calculators with currencies, depreciation and Roth schedules and CSV, budget expense breakdowns, financed fees for competing offers, and final partial annuity payments. Added original 15-language calculation guides.
- 2026-12-24: Upgraded mortgage, loan EMI, house affordability, rent, rental property, lease, credit card payoff and debt consolidation with extra payments, insurance, association fees, utility budgets, break-even rents, lease fees, fee timing, currency options and CSV where applicable. Added localized formula guides and worked examples in all 15 languages.
- 2026-12-24: Expanded six loan calculators with additional months, optional currency selection, recurring extra payments and one-time principal payments, interest and time savings, fee-aware costs and repayment CSV exports. Auto Loan supports tax before or after trade-in. Added original 15-language articles on the formulas, examples and loan comparisons.
- 2026-12-24: Enhanced six finance calculators: time value of money with payment timing, interest rate with effective annual rate, simple interest with missing-variable modes and day-count conventions, APR with cost breakdown, IRR with annualization and sign-change warning, and bond valuation with negative yields and premium/discount. All six have original 15-language educational articles.
- 2026-12-24: Upgraded Compound Interest with APR/APY, currencies, additional months, contribution intervals and timing, and a monthly schedule alongside annual balances. Added fee- and income-adjusted ROI and partial-year CAGR. All three now include localized formula articles and worked examples.
- 2026-12-24: Upgraded six savings and investment tools with ten currencies, APR/APY rate selection, partial-year duration, contribution/withdrawal timing, schedules and CSV. Corrected minimum savings contributions and the distinction between indefinite withdrawal plans and finite plans beyond 100 years. Added original educational articles in all 15 languages.
- 2026-12-24: Upgraded SIP with contribution frequency and timing, annual step-ups, currency selection, inflation-adjusted value and monthly schedule export. Upgraded Stock Average with purchase and sale fees, break-even price, net returns and purchase CSV. Added three original educational sections in all 15 languages for both.
- 2026-12-24: Added original, indexable educational sections with formulas, worked examples and interpretation guidance to Forex Compounding, APY, Money Market Account and Daily Compound Interest. Every section is available in all 15 languages.
- 2026-12-24: Expanded daily compounding with annual and daily rate modes, weekday-only calendars, ten currencies, flexible deposits, adjustable reinvestment, cash payout tracking and full CSV schedules.
- 2026-12-24: Upgraded APY and money market calculators with rate conversion in both directions, ten currencies, additional months, flexible deposit frequency and timing, monthly breakdowns and CSV export. Reused the projection schedule across growth tools.
- 2026-12-24: Expanded forex compounding with currency selection, flexible periodic or annual rates, regular deposits, cash-flow schedule, loss scenarios and CSV export. Added finance calculator quality requirements and upgrade queue.
- 2026-12-23: Six more calculators (daily compound interest, APY, money market account, SIP, stock average, forex compounding), translated into 14 languages.
- 2026-12-23: Six savings and investment calculators (savings, savings goals, savings withdrawal, how long to save, future value, investment), translated into 14 languages.
- 2026-12-23: Region menu on 10 calculators (VAT, GST, sales tax, salary, mortgage, house affordability, rent, auto loan, fuel cost, BMI). Picked from the visitor's country, changeable, remembered. Sets currency, units, example figures and standard VAT rates.
- Created repo structure, docs, ADRs 0001-0003.
- Added tool-spec format and a dependency-free validator (`npm run spec:validate`).
- Added CI workflow (spec validation and tests).

## 2026-12-15 - M1 and M2
- Next.js 16 + TypeScript website in `web/`: home with tool search, header/footer, breadcrumbs, tool page template (how to, benefits, examples, FAQ, related tools), JSON-LD (WebApplication, BreadcrumbList, FAQPage), canonical and Open Graph metadata, sitemap.xml, robots.txt, security headers and CSP.
- Image Compressor and Image Resizer (all processing in the browser): drag and drop, multiple files, quality, formats, percentage and presets, aspect ratio lock, previews, size savings, single download and ZIP, error handling for bad, unsupported and oversized files.
- Dependency-free ZIP writer; shared test vectors in `tools-spec/vectors` used by the web unit tests.
- Tests: 28 unit tests, 32 browser tests (desktop and mobile viewports in Chrome). Lighthouse (local production build): performance 100, accessibility 100, SEO 100, best practices 96 (http on localhost).
- Real tool specs replaced the placeholder; added `scripts/sync-specs.mjs`.

## 2026-12-15 - M3 (partial: everything that needs no accounts)
- Added About, Contact (mailto only, no form), Privacy Policy and Terms pages, footer links, sitemap entries. Policies describe the current state: no analytics or ads yet; they must be updated when M4 adds them.
- Brand, email, operator and country are placeholders in `web/src/lib/site.ts`; `npm run launch-check` lists what is left to replace.
- 44 browser tests now pass.
- Still open for M3: real brand/domain, legal review of the policy text, GitHub repo, Vercel deploy, custom domain, Search Console.

## 2026-12-15 - Brand chosen
- Brand name set to **ToolLoom** (web/src/lib/site.ts). USPTO wordmark search for "toolloom" returned no results; UK, Canada and Australia registers not yet checked. Domain not yet registered.

## 2026-12-15 - Deployed to Vercel; M4 groundwork
- Site deployed on Vercel (Hobby, test address). GitHub repository connected; CI passes.
- Added switched-off-by-default AdSense support: validated config, script loader, labelled reserved-height ad slot, ads.txt route, conditional CSP and privacy text. See docs/monetisation.md.
- Fixed a bug found by testing: browser code only sees NEXT_PUBLIC variables referenced by name.
- Tests: 34 unit tests, 46 browser tests. Ads-on mode checked locally with a fake ID (Google requests blocked); not tested with real ads.

## 2026-12-15 - Three more tools
- Added Image Converter (JPG/PNG/WebP), Percentage Calculator (percent of, what percent, percent change, increase/decrease) and Word Counter (words, characters, sentences, paragraphs, reading and speaking time). Site now has 5 tools in 3 categories.
- New shared vectors for each (convert notes, percentage maths, text counting) and Dart-friendly definitions for the mobile app: rounding to 4 decimals, characters counted as Unicode code points, reading time 200 wpm, speaking 130 wpm.
- Tool specs can now set their own privacy line; structured data category follows the tool type.
- Mobile header navigation scrolls sideways instead of wrapping to three rows.
- Tests: 62 unit tests, 70 browser tests. Lighthouse on the new pages: performance 100, accessibility 100, SEO 100, best practices 96.

## 2026-12-15 - Tool plan
- Added Password Generator to the plan and split the 24 remaining tools into 8 batches of 3 (docs/tool-roadmap.md).

## 2026-12-15 - Batch 1 of the tool plan
- Added Age Calculator (exact years/months/days, totals, next birthday), Discount Calculator (stacked discounts, tax, discount from two prices) and Loan EMI Calculator (monthly payment, total interest, yearly and monthly schedule). Site now has 8 tools.
- Expected values in the shared vectors were generated by an independent Python implementation, then matched by the TypeScript code. Rules for the Flutter port: dates are plain calendar dates (no time zones); month-end clamping (31 Jan + 1 month = 28/29 Feb); 29 Feb birthdays use 28 Feb in non-leap years; money rounds halves up to 2 decimals at each step; the last loan payment is adjusted so the balance ends at 0.
- Header now has "All tools" and "About" (does not scale to dozens of tools); home page groups tools by category.
- Shared calculator form parts extracted to `components/CalcParts.tsx`.
- Tests: 101 unit tests, 96 browser tests. Lighthouse on the new pages: performance 100, accessibility 100, SEO 100, best practices 96.
- Test-writing note: Playwright `getByLabel` also matches a section's aria-label; use `{ exact: true }` or a regex.

## 2026-12-15 - Batch 2 of the tool plan
- Added Unit Converter (length, weight, temperature, volume, area, speed, time; separate US and UK gallons/pints/fluid ounces), Case Converter (10 styles incl. Title Case with small words, camelCase, snake_case) and Password Generator (browser secure random, guaranteed one of each chosen type, entropy estimate). Site now has 11 tools. New "Security" category.
- Vectors for unit conversion and password maths generated by an independent Python implementation. Flutter port rules: unit results rounded to 10 significant digits; temperature goes through Celsius; entropy = floor(length x log2(pool) x 10 + 0.5) / 10; strength labels Weak <40, Fair <60, Good <80, Strong 80+; ambiguous characters are `Il1O0`; title case small words are a, an, and, as, at, but, by, for, in, nor, of, on, or, the, to, up, yet (first and last word always capitalised).
- Password randomness: `crypto.getRandomValues` with rejection sampling (no modulo bias) and a Fisher-Yates shuffle. On mobile use the platform secure random (Dart `Random.secure()`).
- Tests: 178 unit tests, 118 browser tests. Lighthouse on the new pages: performance 100, accessibility 100, SEO 100, best practices 96.

## 2026-12-15 - Batch 3 of the tool plan
- Added Date Difference Calculator (years/months/days, total days, weeks plus days, weekdays), Character Counter (characters with/without spaces, letters, digits, spaces, punctuation, lines, limit presets for posts, SMS, meta title/description, custom limit) and Profit Margin Calculator (profit, margin, markup; price from target margin or markup). Site now has 14 tools.
- Vectors generated by an independent Python implementation (datetime-based date maths; unicodedata for character classes).
- Flutter port rules: the end date is not counted (1 Jan to 2 Jan = 1 day); dates are swapped when reversed; weekdays are Mon-Fri in [start, end); characters are Unicode code points; letters = category L, digits = Nd, punctuation = P; lines = segments split on line breaks (empty text = 0); margin = (price - cost) / price x 100, markup = (price - cost) / cost x 100, both rounded to 2 decimals, null when the divisor is 0; margin must be below 100%.
- Tests: 226 unit tests, 142 browser tests.

## 2026-12-15 - Batch 4 of the tool plan
- Added ROI Calculator (profit, ROI, optional annualized return), Fuel Cost Calculator (km or miles; L/100 km, km/L, US MPG, UK MPG; price per litre, US gallon or UK gallon) and Storage Calculator (decimal KB..PB and binary KiB..PiB conversion, plus how many files fit). Site now has 17 tools.
- Vectors generated by an independent Python implementation.
- Flutter port rules: ROI = (final - invested) / invested x 100; annualized = ((final / invested)^(1 / years) - 1) x 100, null when years is empty or 0; invested must be above zero. Fuel: everything goes through litres per 100 km (US MPG = 235.2145833 / mpg, UK MPG = 282.4809363 / mpg, km/L = 100 / value), 1 mile = 1.609344 km, 1 US gal = 3.785411784 L, 1 UK gal = 4.54609 L; litres, cost and cost per distance each rounded to 2 decimals (cost per distance uses the unrounded cost). Storage: KB = 1,000 B and KiB = 1,024 B; conversions rounded to 10 significant digits; files that fit = floor(capacity / file size).
- Tests: 266 unit tests, 166 browser tests.

## 2026-12-15 - Batch 5 of the tool plan
- Added Countdown Calculator (live days/hours/minutes/seconds to any local date and time, counts since once passed), Time Zone Converter (31 major cities, uses the browser's built-in Intl time zone data, flags day changes, "use my time zone" and "use the current time" buttons) and Text Formatter (trim, collapse spaces, remove empty lines, remove duplicates, sort A-Z, join lines). Site now has 20 tools. No new dependencies.
- Vectors generated by an independent Python implementation (zoneinfo for time zones).
- Flutter port rules: countdown uses whole seconds, floor of the absolute difference; time zone conversion needs a tz database (Dart `timezone` package, ask the owner before adding it); a wall time skipped by a clock change moves forward, a repeated time uses the first offset the algorithm finds, so do not put those in shared vectors; text formatter steps run in the fixed order trim, collapse, remove empty, dedupe (exact match, keep first), sort (case-insensitive, stable), join (non-empty trimmed lines with one space).
- Tests: 307 unit tests, 190 browser tests (countdown tests use a fixed browser clock).
- Test-writing notes: a category named "Date and time" exists in the footer nav, so use `locator('input[type=datetime-local]')`, not a label.

## 2026-12-15 - Batch 6 of the tool plan
- Added QR Code Generator (any text or link, 4 error correction levels, size, margin, colours with a contrast warning, PNG and SVG download), Image Cropper (7 aspect ratios, zoom, drag or slider positioning, JPG/PNG/WebP output, shows final pixel size) and Image to PDF (many images to one PDF, reorder, A4/Letter/fit to image, orientation, margin). Site now has 23 tools. New "Generators" category.
- New dependency, approved by the owner: `qrcode-generator` 2.0.4 (MIT, zero dependencies). See `docs/adr/0004-qr-code-library.md` and `THIRD_PARTY_NOTICES.md`. The PDF writer is our own code.
- Independent checks beyond the unit tests: 20 of 21 downloaded QR codes decoded exactly with OpenCV (the 21st decoded at another scale), and the downloaded PDF opened in pypdf with the right page sizes and image sizes.
- Flutter port rules: QR module count follows the QR standard for byte mode (version = smallest that fits 4 + 8 or 16 bits + 8 x bytes into the data capacity), so any QR library gives the same size; contrast ratio is the WCAG formula rounded to 2 decimals; crop box = largest box of the chosen ratio, times zoom, rounded half up, position = round((spare) x position); PDF points = pixels x 0.75 in "fit" mode, A4 = 595 x 842, Letter = 612 x 792, image scaled to fit inside the margins and centred.
- Tests: 358 unit tests, 218 browser tests.

## 2026-12-15 - Batch 7 of the tool plan
- Added PDF Merger (up to 20 files, reorder, page totals), PDF Splitter (every page, every N pages, or custom ranges; several results come as a ZIP) and PDF Page Extractor (keep or delete listed pages; typed order is kept, so it can also reorder). Site now has 26 tools. New "PDF tools" category.
- New dependency, approved by the owner: `pdf-lib` 1.17.1 (MIT). Correction to what I said when asking: it is not dependency-free (four small dependencies) and was last updated in 2022. See `docs/adr/0005-pdf-library.md`. It adds a 425 KB chunk (175 KB gzipped) on the three PDF pages only.
- Dropzone is now configurable (text, accepted types, single or multiple files).
- Page list rules (shared vectors): items separated by commas, `n` or `a-b`, spaces allowed, pages start at 1, backwards or out-of-range items are errors, repeats and overlaps are allowed, each item is one group; deleting every page is an error.
- Independent checks: pypdf confirmed merged page count, page order and metadata, and extracted page order. A password protected PDF made with pypdf is used in unit and browser tests.
- Tests: 416 unit tests, 244 browser tests.

## Batch 8: PDF Compressor, Currency Converter (Background Remover pending)
- **PDF Compressor**: recompresses the JPEG images inside a PDF at three levels and only keeps a new image if it is smaller. Uses the existing pdf-lib. Honest limits: does nothing for text-only PDFs or PNG-style/CMYK images, and says so.
- **Currency Converter**: daily rates from ExchangeRate-API's keyless open endpoint (open.er-api.com). This is the first feature that contacts a third party: CSP `connect-src` extended, privacy policy has a new "Exchange rates" section, required attribution link shown, rates cached on the device for 6 hours, "for information only" and last-updated time shown, saved rates used (and marked) when offline.
- **Background Remover**: spec added as a draft, not published. Waiting for the owner to approve the AI runtime and where the model is hosted.
- Tests: 458 unit, 266 browser.


## Redesign: dark and techy theme
- New dark colour tokens, monospace accents, teal highlight colour, category colours and icons on tool cards, new home hero, restyled header, footer, forms and tool boxes. No new dependencies or fonts (system fonts only).
- QR code preview stays on a white background so it scans reliably.
- Lighthouse (home, loan, image compressor, currency): accessibility 100, SEO 100, best practices 96.

## Batch 9: calculators BMI, Compound Interest, ROAS, Salary
- **BMI Calculator**: metric and imperial, WHO adult categories (decided on the unrounded value), normal weight range for the height.
- **Compound Interest Calculator**: yearly, half-yearly, quarterly or monthly compounding, optional monthly deposits (interest is added first, then that month's deposit), year-by-year table. No tax, fees or inflation.
- **ROAS Calculator**: ROAS, return %, ACOS, and with a margin the break-even ROAS and profit after ad spend.
- **Salary Calculator**: converts between hourly, daily, weekly, fortnightly, monthly and yearly pay with adjustable schedule, plus a flat-rate take-home estimate. No country tax tables on purpose, because they change yearly.
- Vectors generated by independent Python; tests: 516 unit, 298 browser. 32 tools published.

## Batch 10: image tools (JPG to PNG, PNG to JPG, WebP Converter, Image Rotator, Image to Base64, Color Picker)
- **JPG to PNG, PNG to JPG, WebP Converter**: single-purpose landing pages built on the existing converter (presets). JPG to PNG and PNG to JPG refuse the wrong input type with a clear message; WebP Converter converts to WebP, JPG or PNG and starts on WebP.
- **Image Rotator**: 90 degree turns and flips, many images at once, saved in the original format. Browser tests check real pixels of the downloaded file.
- **Image to Base64**: data URI, Base64 only, HTML img tag, CSS background, with a copy button and a size note.
- **Color Picker**: click a pixel for HEX, RGB and HSL, plus the main colours of the image.
- **HEIC to JPG**: not built. Browsers other than Safari cannot read HEIC, so it needs a decoder library; waiting for owner approval (licence review needed).
- Fixed while testing: the WebP Converter initially started on the wrong tab.
- Tests: 577 unit, 340 browser. 38 tools published.

## HEIC to JPG (library approved by owner)
- New tool using `libheif-js` 1.23.7 (LGPL-3.0, no dependencies, `npm audit` clean). The ~2 MB decoder loads only when a HEIC file is added; other pages are unaffected. See ADR 0006 and THIRD_PARTY_NOTICES.md.
- CSP now includes `'wasm-unsafe-eval'` (WebAssembly only; JavaScript eval is still blocked).
- Verified with real HEIC files made by an independent encoder (pillow-heif): size and colours of the converted JPG match; broken and fake files give clear messages.
- Limits: only the main photo is converted; decoding runs on the main thread (a very large photo can freeze the page for a few seconds); LGPL-with-bundler question noted in the ADR.
- 39 tools published.

## Batch 11: PDF Rotator, PDF Page Deleter, PDF Watermark, PDF Metadata Viewer, JPG to PDF
- **PDF Rotator**: turn all or chosen pages 90 left, 90 right or 180. Starts from each page's current rotation. Only the rotation flag changes, so quality is untouched.
- **PDF Page Deleter**: landing page built on the page extractor with the "delete" mode locked; refuses to delete every page.
- **PDF Watermark**: text watermark (size, visibility, direction, colour, chosen pages) in Helvetica Bold. Only Western European characters can be drawn; other alphabets give a clear message. Handles pages that are already rotated. Independently checked with pypdf (text found, angle correct on a rotated page).
- **PDF Metadata Viewer**: title, author, subject, keywords, creator, producer, created and modified (UTC), pages, PDF version, first page size with paper name. Shows standard document properties only, not XMP.
- **JPG to PDF**: landing page built on Image to PDF that accepts JPG only.
- **PDF to JPG**: not built; needs a PDF renderer (pdf.js), a new library awaiting owner approval.
- Tests: 644 unit, 394 browser. 44 tools published.

## PDF to JPG (pdf.js approved by owner)
- New tool using `pdfjs-dist` 6.5.438 (Apache-2.0, `npm audit` clean). See ADR 0007 and THIRD_PARTY_NOTICES.md.
- The reader (about 460 KB) and its worker (about 1.2 MB) load only when a PDF is added on this page. Fonts, character maps, colour profiles and WebAssembly helpers are copied into `web/public/pdfjs` before `dev` and `build` by `scripts/copy-pdfjs-assets.mjs` (not committed, and excluded from lint).
- Choose 72 to 300 DPI, JPG quality and pages. Pages are drawn one at a time; pages over about 25 million pixels are scaled down and marked; up to 200 pages per run; download one image or a ZIP.
- Verified by rendering real PDFs in the browser: size and colours match, standard-font text is drawn, password-protected and damaged files give clear messages.
- Known limit: the page text becomes pixels (not selectable). Very large PDFs on phones may be slow.
- 45 tools published.

## Text tools (rows 31 to 40 of the owner's list)
- Word Counter, Character Counter and Case Converter already existed. Added seven: Remove Duplicate Lines, Remove Extra Spaces, Text Reverser, Text Sorter, Find & Replace, Lorem Ipsum Generator, Text Diff Checker. No new dependencies.
- All run in the browser; no uploads. Logic in `web/src/lib/text/tools.ts`; screens in `web/src/components/TextTools.tsx`.
- Reverser keeps accents, emoji and flags whole (uses the browser's grapheme splitting). Sorter has natural order, number, length and a secure random shuffle. Find & Replace supports regular expressions with $1 groups. Diff uses a longest-common-subsequence line comparison with changed words highlighted (limit 3,000 lines per side).
- Expected values for the vectors come from independent Python code (including the grapheme splitting, the seeded Lorem generator and the diff line counts).
- 52 tools published.

## Developer tools (rows 41 to 50 of the owner's list)
- Password Generator already existed. Added eight: JSON Formatter, JSON Validator, Base64 Encoder/Decoder, URL Encoder/Decoder, HTML Formatter, CSS Minifier, UUID Generator, Random Number Generator. No new dependencies.
- JavaScript Minifier (row 47) added after the owner approved Terser 5.51.4 (BSD-2-Clause, audit clean). See ADR 0008. Loaded only when Minify is pressed (about 1 MB). Behaviour tests run the original and minified code and compare results.
- JSON uses its own strict parser, so large numbers and strings are kept exactly as typed and errors show line and column. Sorting keys is optional.
- Vectors: JSON validity and formatting, Base64, URL encoding, UUID and random validation come from independent Python; CSS and HTML expected outputs were written by hand (HTML meaning also cross-checked with Python's HTML parser).
- Known limits: HTML formatter does not fix or validate broken HTML and does not minify; CSS minifier removes all comments and keeps the space before ":" (it can mean "any element" in selectors).
- 61 tools published (with the JavaScript Minifier).

## Visual and Lighthouse check
- Looked at the new pages on desktop and phone width; Lighthouse on 12 pages (home, text, JSON, HTML, UUID, JS minifier, PDF, calculators, HEIC): 95 to 100 for performance, 96 to 100 accessibility, 96 best practices, 100 SEO.
- Fixed: missing favicon (404 on every page; added `icon.svg` and `favicon.ico`), active tab text unreadable on image and HEIC converter pages (a later rule overrode the colour), logo link label that did not match its visible text, UUIDs wrapping onto two lines on phones, and the home page intro now mentions text and developer tools.
- After the fixes: home, HEIC, image converter, JavaScript minifier and UUID pages score 99 to 100 in all four.
- Not checked: Safari, Firefox, a real phone, and the pages not in the sample.

## 2026-12-16 - Seller, tax and generator tools (rows 166-180)
- Ten calculators: Etsy Fee, eBay Fee, Amazon FBA, Shopify Profit, Break-Even, ROAS Break-Even, VAT, Sales Tax, GST (with CGST/SGST split) and Shipping Cost (volumetric weight). Marketplace fee rates are editable defaults with a disclaimer.
- `round2` now rounds halves away from zero for negative amounts too.
- Four generators: UTM Link Builder, Email Signature Generator (all values HTML-escaped, no logo upload), Barcode Generator (Code 128, EAN-13, UPC-A, Code 39; PNG and SVG; own encoder checked against python-barcode) and Invoice Generator (PDF made with pdf-lib, multi-page).
- No new dependencies. Not built: URL Shortener (needs a server and database; needs an owner decision).
- Tests: vectors from independent Python for every tool, plus browser tests for each page.

## 2026-12-16 - URL Shortener (built, hidden until storage is connected)
- First tool with a server part: `/api/shorten`, `/s/<code>`, `/api/report-link`, using Upstash Redis through its web interface (no new package). Rate limits, link checks (http/https only, no IPs, local names, passwords, other shorteners or this site), abuse reports that switch a link off, privacy policy section, robots rules.
- Status is `draft`, so the page is 404 until the owner connects storage. See `docs/url-shortener-setup.md`.

## 2026-12-16 - Video converters (rows 56-70, nine of fifteen)
- MOV to MP4, MP4 to MOV, MKV to MP4, MP4 to WebM, WebM to MP4, 3GP to MP4, MTS to MP4, MP4 to GIF, MOV to GIF. They run in the browser with `mediabunny` (new dependency, owner approved, ADR 0009) and the browser's own video codecs. Pictures and sound are copied without re-encoding when the new file type allows it.
- Own GIF encoder with tests (checked with Pillow). Progress, cancel, 800 MB limit, clear messages for unreadable files and for sound that cannot be converted.
- Not built: AVI, WMV, FLV and MPEG to MP4, MP4 to AVI, MKV to AVI (need FFmpeg WebAssembly; owner decision pending).

## 2026-12-16 - Remaining six video converters (FFmpeg WebAssembly)
- AVI to MP4, WMV to MP4, FLV to MP4, MPEG to MP4, MP4 to AVI, MKV to AVI. They load FFmpeg (GPL, about 30 MB, single thread) from our own site only when a conversion starts. New dependencies `@ffmpeg/core` and `@ffmpeg/ffmpeg` (owner asked for these tools after being told of the size and licence). ADR 0010.
- New /open-source page (licences and source links, GPL source offer), linked in the footer and sitemap.
- Real-Chrome tests for all six, outputs checked with ffprobe and a full ffmpeg decode. A 20 second 360p video converted in about 6 seconds on a MacBook; phones and long videos will be much slower.

## 2026-12-16 - Category sidebar on the home page
- Home page lists all tools by category in a sidebar (sticky on computers, behind a "Browse tools by category" button on phones). Categories fold open; all links are in the page.

## 2026-12-16 - Redesign
- Header: new logo, search on every page, category links.
- Home: popular tools and category cards; new category pages at /tools/<category>.
- Short footer; "More in this category" beside each tool; calculators open with a worked example.
- Social share image; About page rewritten.

## 2026-12-21 - Website analytics
- Google Analytics 4 added behind a consent banner. Nothing from Google loads until the visitor presses Accept; Decline sets no analytics cookies; a "Privacy settings" button in the footer reopens the choice (stored in the browser as `toolloom-consent`).
- Off unless `NEXT_PUBLIC_GA_ID` is set (production value is the ToolLoom web stream's measurement ID). CSP allows Google Analytics hosts only when it is set.
- Privacy policy updated (analytics section, anchor `#cookies`, date 21 December 2026).
- Tests: unit test for the config and consent parsing; `e2e/analytics.spec.ts` runs when built with `NEXT_PUBLIC_GA_ID`.

## 2026-12-21 - GPL compliance for FFmpeg
- Full GPL-2.0 text now ships with the FFmpeg files (`/ffmpeg/GPL-2.0.txt`); `/ffmpeg/LICENSE.txt` and the `/open-source` page link to the exact source versions and give a three-year source offer.

## 2026-12-21 - Batch of 12 new tools (103 published)
- Calculators: Mortgage, Tip, GPA and final grade.
- Generators and developer: Random Picker Wheel, Unix Timestamp Converter, JWT Decoder.
- PDF: Add Page Numbers, Reorder Pages (with page previews), PDF to Text, Sign PDF (draw or type, placed with a click).
- Video (FFmpeg, same GPL setup as ADR 0010): MP4 to MP3 and Video Compressor (three levels).
- Found and fixed while testing: the signature export used `fetch()` on a data address, which the site's security policy blocks. It now decodes the image directly.
- Tests: unit tests against shared vectors (`tests/batch15.test.ts`), 15 browser tests (`e2e/batch16.spec.ts`) including real FFmpeg runs. No new dependencies.

## 2026-12-21 - Batch 16: 12 more tools (115 published)
- Security: Hash Generator (SHA-1/256/384/512 for text and files, with checksum compare), Password Strength Checker.
- Dates and time: Due Date Calculator, Online Timer (with beep and tab title), Stopwatch (laps).
- Calculators: Calorie Calculator (Mifflin-St Jeor, metric or US units).
- Converters: Colour Converter (HEX, RGB, HSL, CMYK), Number to Words (including cheque amounts), Roman Numeral Converter, Text to Binary (binary, hex, decimal, octal, UTF-8).
- Text: Slug Generator. Images: AVIF to JPG/PNG.
- Left out on purpose: OCR (needs a new roughly 10 MB library, waiting for approval) and AVIF encoding (browsers cannot encode it reliably).
- Found while testing: "-0" was read as "minus zero" in Number to Words. Fixed.
- Tests: unit vectors in `tests/batch16.test.ts`, 14 browser tests in `e2e/batch17.spec.ts` including a real AVIF file and fake-clock timer tests. No new dependencies.

## 2026-12-21 - Image to Text (OCR), 116 tools published
- New tool: Image to Text. Reads English text from a photo, screenshot or scan on the device with Tesseract.js; shows confidence, lets the user edit, copy or download a .txt. New dependencies `tesseract.js` and `@tesseract.js-data/eng` (owner approved). All files are served from our own site (`/ocr`), never a CDN. ADR 0011.
- `/open-source` page lists Tesseract. Real-OCR browser tests check the text and that no other host is called.

## 2026-12-21 - OCR languages
- Image to Text now reads 14 languages (English, Spanish, French, German, Portuguese, Italian, Russian, Turkish, Arabic, Urdu, Hindi, Chinese Simplified, Japanese, Korean) with a language picker. Each is loaded only when chosen (about 3 to 8 MB). 13 new `@tesseract.js-data/*` packages (MIT), `npm audit` clean. Real Spanish OCR browser test.

## 2026-12-21 - OCR tested in all 14 languages
- Tested on the live site with generated pictures: French, German, Portuguese, Italian, Turkish, Russian, Hindi, Korean, Arabic and Urdu were read with no mistakes; Japanese was correct and Chinese 96% correct (one extra character). Test pictures used clean system fonts, so real photos will score lower.
- Fix: the reader puts spaces between Chinese and Japanese characters. They are now removed for those two languages.

## 2026-12-21 - Image to Text: even out shadows
- New option "Even out shadows and uneven light": turns the picture black and white by comparing each pixel with its surroundings (adaptive threshold, integral image), so a shadow no longer hides text. Off by default. A hint suggests it when confidence is under 75%. Unit tests on a synthetic shadowed page and a real-OCR browser test.
- Shadow option, refined after live tests: on a diagonal shadow it lifts accuracy from 24-45% to 100%. The first version hurt grainy pictures (down to 69%), so the comparison now uses a lightly smoothed pixel on larger pictures; grainy pictures read at 100% again. Tiny pictures (under 600 px) are not smoothed.

## 2026-12-21 - Batch 17: 12 more tools (128 published)
- Calculators: Average (mean, median, mode, range, standard deviation), Fraction, Markup (markup, margin and price both ways), CAGR, Running Pace (pace, speed, Riegel race predictions).
- Developer: CSV to JSON and JSON to CSV (RFC 4180 quoting, separator detection, typed values, Excel-friendly download).
- Converters: Number Base Converter (bases 2 to 36, exact big numbers), Morse Code Translator (both ways, sound playback).
- Text: Fancy Text Generator (19 Unicode styles). Generators: Dice Roller and Coin Flip (secure random). Images: SVG to PNG (PNG, JPG, WebP, 1x to 4x).
- No new libraries. All run on the device. About 187 vector cases plus browser tests for every tool.

## 2026-12-21 - 15 languages
- The site now has 14 more languages: Spanish, Portuguese, French, German, Italian, Turkish, Russian, Indonesian, Hindi, Arabic, Urdu, Japanese, Korean, Chinese (Arabic and Urdu right to left).
- Visible language menu in the header. First-time visitors are sent to their browser's language once; a choice made in the menu is remembered.
- Translated: interface, home and category pages, and every tool's name, title, summary and privacy line. Tool screens and help text stay English for now. About, contact and legal pages are English only.
- SEO: `/es/...` style addresses, hreflang on every page, sitemap with all languages (about 2,000 addresses).
- Tests: unit tests for every language's completeness, browser tests for the menu, detection, RTL, 404 and hreflang. ADR 0012.

## 2026-12-21 - Translated tool screens (first 24 pages)
- On-screen text (labels, buttons, messages, units) and the how-to, benefits, examples and FAQ are now translated into all 14 languages for: PDF Merger, Image Compressor, QR Code Generator, Word Counter, Percentage, Loan EMI, Image Resizer, Image/JPG/PNG/WebP converters, Image to PDF and JPG to PDF, PDF Compressor, PDF Splitter, Age, BMI, Discount, Password Generator, Unit Converter, Case Converter, Currency Converter, Compound Interest, HEIC to JPG.
- Messages produced inside shared code (some file errors, currency names, strength words) are still English.
- How it works: `useScreen()` in each component; text in `web/src/i18n/screens/<code>/` and `help/<code>/`; list of translated pages in `i18n/screens.ts`. `node scripts/check-screens.mjs --locale <code>` validates a language. Other tools still show English screens with a note.
- AI first drafts, not yet reviewed by native speakers.

## 2026-12-21 - Translated tool screens (next 23 pages)
- Screens and help text now translated in all 14 languages for: Mortgage, Tip, Character Counter, PDF to JPG, Image Cropper, Image Rotator, JSON Formatter, Base64, UUID Generator, Random Number Generator, GPA, Sales Tax, VAT, GST, Calorie, Lorem Ipsum, Color Picker, Online Timer, PDF Rotator, Profit Margin, ROI, Salary, Date Difference. 47 pages in total now have translated screens.
- The shared tax calculator takes a `kind` prop (vat, salesTax, gst) instead of English labels.
- AI first drafts, not yet native-reviewed. Terms to check first: mortgage, sales tax, GST, GPA, markup.

## 2026-12-21 - Translated tool screens (batch 3, 32 pages)
- Screens and help text translated in all 14 languages for: Average, Fraction, Markup, CAGR, Pace, Hash Generator, URL Encoder/Decoder, JSON Validator, Number to Words, Roman Numerals, Time Zone Converter, Stopwatch, Remove Extra Spaces, Remove Duplicate Lines, Find and Replace, Text Sorter, Text Reverser, Countdown, Due Date, Unix Timestamp, Color Converter, Password Strength Checker, PDF to Text, PDF Page Extractor and Deleter, Add Page Numbers, PDF Watermark, Reorder PDF Pages, AVIF to JPG, SVG to PNG, Fuel Cost, Image to Base64. 79 pages in total now have translated screens.
- The English-help e2e test now uses Dice Roller (still English).
- AI first drafts, not native-reviewed.

## 2026-12-21 - All 128 tool pages translated
- The remaining 49 pages (13 video converters, GIF makers, MP3 and compressor, seller fee and profit calculators, barcode, invoice, email signature, UTM, HTML/CSS/JS tools, CSV/JSON, fancy text, Morse, number base, slug, binary, text diff, dice roller, OCR, JWT, PDF metadata, picker wheel, ROAS, sign PDF, storage, text formatter, URL shortener) now have translated screens and help text in all 14 languages. Every published tool is fully translated; the English-only note no longer appears.
- `mp4-to-mp3` and `video-compressor` also load the shared video strings (`SHARED` in `i18n/screens.ts`).
- New e2e `screen-keys.spec.ts` scans every tool page in English and Japanese for raw translation keys.
- Still English: legal pages, and messages produced by shared lib code. All translations are AI drafts, not native-reviewed.

## 2026-12-21 - Cross-browser check
- New `web/playwright.cross.config.ts` runs the suite in Firefox, Safari's engine (WebKit) and an iPhone 14 profile: `npx playwright test -c playwright.cross.config.ts`. Needs `npx playwright install firefox webkit` once.
- Result: 1,375 passed; the failures were test assumptions, not site bugs (clipboard permission, WebP output, sidebar test keyed to a project name). Tests are now browser-aware. FFmpeg video conversion also verified in Firefox and WebKit.
- Safari cannot encode WebP: the tools say so and save PNG (already handled). Not tested: real iPhone/Android hardware.

## 2026-12-21 - Translation review sheets
- `docs/translation-review/toolloom-review-<code>-<Language>.xlsx`: one workbook per language (home and menus, privacy lines, names/titles/summaries of all 128 tools, every screen string of the 20 most-used tools, and a list of the hardest terms). Reviewers type corrections in the yellow column.
- `python3 scripts/review_sheets.py export [code]` regenerates them; `python3 scripts/review_sheets.py apply <file>` writes corrections back (rejects changed placeholders and titles over 70 characters). Afterwards run `node scripts/check-i18n.mjs` and `node scripts/check-screens.mjs --locale <code>`, then commit.
- Help texts (how-to, FAQ) are not in the sheets yet; add them after the first review round.

## 2026-12-22 - URL Shortener phone layout
- Fixed: a long link in the result made the page scroll sideways on phones. Links now wrap inside the box. Added a browser test at 320px and 390px.
- Text, date and similar boxes now have the same size and rounded style as number boxes and dropdowns on every tool; added spacing between fields in the URL Shortener.
- Short links are shorter: new codes have 5 characters (was 7) and the result is shown without "https://". Old 7-character links keep working. Fixed an outdated count in the translation unit test.
- New tool: File Size Calculator (video, audio, picture, own files, upload time), translated into all 14 other languages.
- Financial calculators batch 1: auto loan, payment, amortization, personal loan, business loan, student loan, in 15 languages.
- Financial calculators batch 2: finance, interest rate, simple interest, APR, IRR and bond, in 15 languages.
- Financial calculators batch 3: house affordability, rent, real estate, lease, credit card payoff and debt consolidation, in 15 languages.
- Financial calculators batch 4: depreciation, budget, cash back or low interest, annuity payout and Roth IRA, in 15 languages.
