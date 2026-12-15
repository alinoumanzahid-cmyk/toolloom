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
