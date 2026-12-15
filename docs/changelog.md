# Changelog

## 2026-12-15 - M0 Foundation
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
