import { NextResponse, type NextRequest } from 'next/server';
import { GEO_COOKIE, REGION_PATHS } from './lib/region';
import { DEFAULT_LOCALE, LOCALE_COOKIE, isBot, isEnglishOnly, isLocale, pickLocale, splitLocale } from './i18n/config';

/**
 * Chooses the language of a page.
 * - English pages have no prefix (/pdf-merger); other languages do (/es/pdf-merger).
 * - A first-time visitor whose browser asks for another language is sent to it once.
 * - A saved choice (cookie) always wins over the browser language.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const { locale: inUrl, path } = splitLocale(pathname);
  const prefixed = pathname !== path;
  const url = request.nextUrl.clone();

  if (prefixed) {
    // /en/x is the same page as /x; pages that only exist in English have no other versions.
    if (inUrl === DEFAULT_LOCALE || isEnglishOnly(path)) {
      url.pathname = path;
      return NextResponse.redirect(url, 308);
    }
    // The choice is saved only when the visitor picks a language in the menu. Saving it here would let background
    // page prefetches overwrite a choice that was just made.
    return withCountry(request, path, NextResponse.next());
  }

  // No prefix. Work out whether this visitor should see another language.
  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  let want = isLocale(saved) ? saved : null;
  if (want === null && saved === undefined && !isBot(request.headers.get('user-agent'))) want = pickLocale(request.headers.get('accept-language'));

  if (want && want !== DEFAULT_LOCALE && !isEnglishOnly(path) && request.method === 'GET') {
    url.pathname = `/${want}${path === '/' ? '' : path}`;
    url.search = search;
    const res = NextResponse.redirect(url, 307);
    res.headers.set('Vary', 'Accept-Language, Cookie');
    res.headers.set('Cache-Control', 'private, no-store');
    return res;
  }

  url.pathname = `/${DEFAULT_LOCALE}${path === '/' ? '' : path}`;
  return withCountry(request, path, NextResponse.rewrite(url));
}

/** Region tools need the visitor's country (from the host, no IP address is read or stored). */
function withCountry(request: NextRequest, path: string, res: NextResponse) {
  const country = request.headers.get('x-vercel-ip-country');
  if (country && REGION_PATHS.includes(path) && request.cookies.get(GEO_COOKIE)?.value !== country) {
    res.cookies.set(GEO_COOKIE, country, { path: '/', sameSite: 'lax', maxAge: 86400 });
  }
  return res;
}

export const config = {
  // Skip the API, short links, Next.js internals, generated images and every file with an extension.
  matcher: ['/((?!api|s/|_next|opengraph-image|icon|.*\\..*).*)'],
};
