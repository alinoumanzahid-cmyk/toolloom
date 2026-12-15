import { ADS, adsTxt } from '@/lib/ads';

export const dynamic = 'force-static';

export function GET() {
  if (!ADS.client) return new Response('Not found', { status: 404 });
  return new Response(adsTxt(ADS.client), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
