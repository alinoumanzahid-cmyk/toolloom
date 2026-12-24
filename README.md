# Utility Platform

Category pages group tools by purpose with links that jump to each section.

Ad-supported utility tools. Web first (Next.js on Vercel, AdSense), Android/iOS (Flutter, AdMob) later.

## Status
M0 foundation, M1 website foundation and M2 first two tools (Image Compressor, Image Resizer) are built and tested locally. Next: M3 SEO and launch (needs the domain name, brand name and your approval to deploy). See `docs/roadmap.md`.

## Finance calculators
Finance tool upgrades are guided by the [finance calculator quality standard](docs/finance-calculator-quality.md), including formula accuracy, clear cash-flow breakdowns, multilingual screens and useful exports.

## Layout
- `docs/` architecture, ADRs, tool spec, roadmap, changelog
- `tools-spec/` tool metadata + shared test vectors (single source of truth for web and, later, mobile)
- `scripts/` repo tooling (no dependencies)
- `web/` Next.js site
- `mobile/` Flutter app (added at M5)

## Commands
```bash
npm run spec:validate   # validate every tool spec and its test vectors
npm test                # run tooling tests
npm run launch-check    # list placeholders to replace before launch
```

Website (inside `web/`, run `npm install` once):
```bash
npm run dev         # local site at http://localhost:3000
npm run lint && npm run typecheck && npm test   # checks and unit tests
npm run e2e         # browser tests (builds the site, uses installed Google Chrome)
npm run build       # production build
```
Set `NEXT_PUBLIC_SITE_URL` to the real domain before deploying (see `web/.env.example`).
