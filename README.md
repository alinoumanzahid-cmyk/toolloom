# Utility Platform

Ad-supported utility tools. Web first (Next.js on Vercel, AdSense), Android/iOS (Flutter, AdMob) later.

## Status
M0 Foundation: done (see `docs/roadmap.md`). Next: M1 web shell.

## Layout
- `docs/` architecture, ADRs, tool spec, roadmap, changelog
- `tools-spec/` tool metadata + shared test vectors (single source of truth for web and, later, mobile)
- `scripts/` repo tooling (no dependencies)
- `web/` Next.js site (added in M1)
- `mobile/` Flutter app (added at M5)

## Commands
```bash
npm run spec:validate   # validate every tool spec and its test vectors
npm test                # run tooling tests
```
