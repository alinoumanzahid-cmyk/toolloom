# Architecture

## Overview
- Web: Next.js (App Router) + TypeScript, static generation, hosted on Vercel. Tool logic runs in the browser; no server, no user data leaves the device.
- Mobile (later): Flutter, on-device tools, AdMob.
- Backend: none at launch. Supabase only when a feature needs it (feedback, voting, synced favorites), RLS on, anon key only.
- Parity: each tool has shared test vectors in `tools-spec/vectors/`; web (TS) and mobile (Dart) must both pass them.

## Non-functional targets
- LCP < 2.5s, CLS < 0.1, INP < 200ms. Ad slots have fixed reserved heights and load after main content.
- Strict CSP (adjusted for AdSense), HSTS, security headers, secrets in env vars only.
- Consent: Google-certified CMP on web for EEA/UK; UMP + ATT on mobile. No ad or analytics calls before consent.
- Trust pages: privacy, terms, about, contact. `ads.txt` on the domain.

## Dependencies
Web: next, react, typescript, eslint, vitest, playwright, a certified CMP. No UI kit. Mobile (later): google_mobile_ads, go_router, shared_preferences.

## Web implementation notes (M1-M2)
- Tool content lives in `tools-spec`; `web/src/generated/tools.json` is a committed copy so the site builds from `web/` alone (Vercel root directory = `web`).
- Compression and resizing use the browser Canvas API (`createImageBitmap`, `canvas.toBlob`). PNG is lossless, so quality applies to JPG/WebP only; the compressor keeps the original when re-encoding would not make it smaller.
- Limits: 50 MB per file, 100 megapixels, 16,000 px per output side, 50 images per batch. Browsers that cannot encode WebP (older Safari) fall back to PNG and the UI says so.
- CSP allows inline scripts for now (static Next.js output). Tighten with nonces when AdSense is added (M4).
- Known gaps: no OG image yet, EXIF metadata is dropped on re-encode (also a privacy benefit), no legal pages yet (M3).
