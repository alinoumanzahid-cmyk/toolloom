import { codeFromInput } from '@/lib/shortener/code';
import { clientIp, json, readJson, sameOrigin } from '@/lib/shortener/http';
import { REASONS, reportLink, type Reason } from '@/lib/shortener/service';
import { getStore } from '@/lib/shortener/store';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ ok: false, error: 'This request was not accepted.' }, 403);
  const store = getStore();
  if (!store) return json({ ok: false, error: 'The URL Shortener is not switched on yet.' }, 503);
  const body = await readJson(req);
  const code = body && typeof body.link === 'string' ? codeFromInput(body.link) : null;
  if (!code) return json({ ok: false, error: 'Paste the short link you want to report, for example https://…/s/abc2345.' }, 400);
  const reason = body && typeof body.reason === 'string' && (REASONS as readonly string[]).includes(body.reason) ? (body.reason as Reason) : null;
  if (!reason) return json({ ok: false, error: 'Choose a reason.' }, 400);
  try {
    const r = await reportLink(store, code, reason, clientIp(req));
    return r.ok ? json({ ok: true, disabled: r.disabled }) : json({ ok: false, error: r.error }, r.status);
  } catch {
    return json({ ok: false, error: 'The service had a problem. Please try again.' }, 503);
  }
}
