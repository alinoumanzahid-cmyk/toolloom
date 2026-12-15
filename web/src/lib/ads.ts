// Advertising is OFF unless both variables are set (see docs/monetisation.md):
//   NEXT_PUBLIC_ADSENSE_CLIENT  e.g. ca-pub-1234567890123456  (from your approved AdSense account)
//   NEXT_PUBLIC_ADS_ENABLED     "true"
// Never put a production ID in development: leave these unset locally.

const CLIENT_RE = /^ca-pub-\d{10,20}$/;
const SLOT_RE = /^\d{6,20}$/;

export type AdsConfig = { enabled: boolean; client: string | null; slot: string | null };

export function adsConfig(env: Record<string, string | undefined>): AdsConfig {
  const client = env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim() ?? '';
  const slot = env.NEXT_PUBLIC_ADSENSE_SLOT_TOOL?.trim() ?? '';
  const valid = CLIENT_RE.test(client);
  return {
    enabled: valid && env.NEXT_PUBLIC_ADS_ENABLED === 'true',
    client: valid ? client : null,
    slot: SLOT_RE.test(slot) ? slot : null,
  };
}

// Each variable is named in full on purpose: Next.js only exposes NEXT_PUBLIC_ values to browser
// code when they are referenced like this, not when `process.env` is passed around as a whole.
export const ADS = adsConfig({
  NEXT_PUBLIC_ADSENSE_CLIENT: process.env.NEXT_PUBLIC_ADSENSE_CLIENT,
  NEXT_PUBLIC_ADS_ENABLED: process.env.NEXT_PUBLIC_ADS_ENABLED,
  NEXT_PUBLIC_ADSENSE_SLOT_TOOL: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOOL,
});

/** ads.txt line for Google AdSense. The last value is Google's fixed certification authority ID. */
export function adsTxt(client: string): string {
  return `google.com, ${client.replace('ca-', '')}, DIRECT, f08c47fec0942fa0\n`;
}
