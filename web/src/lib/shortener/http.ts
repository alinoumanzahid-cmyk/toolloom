import { SITE_URL } from '@/lib/site';

export function clientIp(req: Request): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown';
}

/** Browsers send an Origin on POST. It must match this site, which stops other websites from using the form. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  if (!origin || !host) return false;
  try { return new URL(origin).host === host; } catch { return false; }
}

export function ownHosts(req: Request): string[] {
  const hosts = new Set<string>();
  const h = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  if (h) hosts.add(h.split(':')[0]);
  try { hosts.add(new URL(SITE_URL).hostname); } catch { /* no site address set */ }
  hosts.delete('localhost');
  return [...hosts];
}

export function baseUrl(req: Request): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return SITE_URL;
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? 'localhost';
  const proto = req.headers.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https');
  return `${proto}://${host}`;
}

export async function readJson(req: Request, maxBytes = 4096): Promise<Record<string, unknown> | null> {
  if (!(req.headers.get('content-type') ?? '').includes('application/json')) return null;
  const text = await req.text();
  if (text.length > maxBytes) return null;
  try { const v = JSON.parse(text); return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null; } catch { return null; }
}

export const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
