// Website analytics (Google Analytics 4) is OFF unless this is set:
//   NEXT_PUBLIC_GA_ID  e.g. G-XXXXXXXXXX  (the "measurement ID" of the web data stream)
// Even when set, nothing loads until the visitor presses Accept in the consent banner.

const GA_RE = /^G-[A-Z0-9]{6,12}$/;

export function gaId(value: string | undefined): string | null {
  const v = value?.trim() ?? '';
  return GA_RE.test(v) ? v : null;
}

// Named in full on purpose: Next.js only exposes NEXT_PUBLIC_ values when referenced like this.
export const GA_ID = gaId(process.env.NEXT_PUBLIC_GA_ID);

export type Consent = 'granted' | 'denied';
export const CONSENT_KEY = 'toolloom-consent';
export const CONSENT_EVENT = 'toolloom-consent-change';

export function parseConsent(raw: string | null): Consent | null {
  return raw === 'granted' || raw === 'denied' ? raw : null;
}
