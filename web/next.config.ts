import type { NextConfig } from 'next';
import { adsConfig } from './src/lib/ads';
import { gaId } from './src/lib/analytics';

const ads = adsConfig(process.env).enabled;
const ga = Boolean(gaId(process.env.NEXT_PUBLIC_GA_ID));
// Google Analytics hosts. Only allowed when NEXT_PUBLIC_GA_ID is set (the script itself still waits for consent).
const GA_SCRIPT = ' https://www.googletagmanager.com';
const GA_CONNECT = ' https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com';
const GA_IMG = ' https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com';
// Google ad and consent-message hosts. Only allowed when ads are switched on.
// TEST WITH REAL ADS after AdSense approval: Google changes these hosts from time to time.
const G_SCRIPT = ' https://pagead2.googlesyndication.com https://partner.googleadservices.com https://tpc.googlesyndication.com https://www.googletagservices.com https://fundingchoicesmessages.google.com https://ep2.adtrafficquality.google';
const G_FRAME = ' https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://fundingchoicesmessages.google.com https://www.google.com';
const G_CONNECT = ' https://pagead2.googlesyndication.com https://fundingchoicesmessages.google.com https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google https://googleads.g.doubleclick.net';

// Content-Security-Policy.
// 'unsafe-inline' for scripts is required while pages are statically generated, because
// Next.js emits small inline bootstrap scripts. Revisit with nonces when AdSense is added (M4).
// 'wasm-unsafe-eval' lets the HEIC decoder (WebAssembly) run. It does not allow eval() of JavaScript.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'" + (process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : '') + (ads ? G_SCRIPT : '') + (ga ? GA_SCRIPT : ''),
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:" + (ads ? ' https:' : '') + (ga && !ads ? GA_IMG : ''),
  "font-src 'self'",
  // open.er-api.com: daily exchange-rate table for the Currency Converter (no user data is sent).
  "connect-src 'self' https://open.er-api.com" + (ads ? G_CONNECT : '') + (ga ? GA_CONNECT : ''),
  ads ? "frame-src" + G_FRAME : "frame-src 'none'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const nextConfig: NextConfig = {
  // The site's root layout depends on the language in the address, so unmatched addresses need their own 404 page.
  experimental: { globalNotFound: true },
  poweredByHeader: false,
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;
