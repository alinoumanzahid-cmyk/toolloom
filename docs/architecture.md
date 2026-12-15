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
