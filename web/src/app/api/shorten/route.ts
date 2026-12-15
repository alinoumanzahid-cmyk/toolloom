import { clientIp, json, ownHosts, readJson, sameOrigin, baseUrl } from '@/lib/shortener/http';
import { createShortLink } from '@/lib/shortener/service';
import { getStore } from '@/lib/shortener/store';
import { validateTarget } from '@/lib/shortener/validate';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ ok: false, error: 'This request was not accepted.' }, 403);
  const store = getStore();
  if (!store) return json({ ok: false, error: 'The URL Shortener is not switched on yet.' }, 503);
  const body = await readJson(req);
  if (!body || typeof body.url !== 'string') return json({ ok: false, error: 'Paste the link you want to shorten.' }, 400);
  const target = validateTarget(body.url, ownHosts(req));
  if (!target.ok) return json({ ok: false, error: target.error }, 400);
  try {
    const r = await createShortLink(store, target.url, clientIp(req));
    if (!r.ok) return json({ ok: false, error: r.error }, r.status);
    return json({ ok: true, code: r.code, short: `${baseUrl(req)}/s/${r.code}`, target: target.url });
  } catch {
    return json({ ok: false, error: 'The service had a problem. Please try again.' }, 503);
  }
}
