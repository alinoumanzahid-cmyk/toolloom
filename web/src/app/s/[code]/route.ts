import { CODE_PATTERN } from '@/lib/shortener/code';
import { lookup } from '@/lib/shortener/service';
import { getStore } from '@/lib/shortener/store';

export const dynamic = 'force-dynamic';

const page = (status: number, title: string, text: string) =>
  new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><style>body{font-family:system-ui,sans-serif;background:#0b1020;color:#e6edf7;display:grid;place-items:center;min-height:100vh;margin:0;padding:24px}main{max-width:480px}a{color:#2dd4bf}</style></head><body><main><h1>${title}</h1><p>${text}</p><p><a href="/">Go to the home page</a> · <a href="/url-shortener">Shorten a link</a></p></main></body></html>`,
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } },
  );

export async function GET(_req: Request, ctx: { params: Promise<{ code: string }> }) {
  const { code } = await ctx.params;
  if (!CODE_PATTERN.test(code)) return page(404, 'Link not found', 'This short link does not exist. Check that it was copied in full.');
  const store = getStore();
  if (!store) return page(503, 'Not available', 'Short links are not switched on yet.');
  try {
    const r = await lookup(store, code);
    if (r.state === 'found') return new Response(null, { status: 302, headers: { Location: r.url, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer' } });
    if (r.state === 'off') return page(410, 'Link switched off', 'This short link was reported and has been switched off.');
    return page(404, 'Link not found', 'This short link does not exist. Check that it was copied in full.');
  } catch {
    return page(503, 'Please try again', 'The service had a problem. Please try again in a moment.');
  }
}
