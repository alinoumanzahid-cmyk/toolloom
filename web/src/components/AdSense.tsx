import Script from 'next/script';
import { ADS } from '@/lib/ads';

/** Loads the Google ad library once, only when advertising is configured and switched on. */
export function AdSenseScript() {
  if (!ADS.enabled || !ADS.client) return null;
  return (
    <Script
      async
      strategy="afterInteractive"
      crossOrigin="anonymous"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADS.client}`}
    />
  );
}
