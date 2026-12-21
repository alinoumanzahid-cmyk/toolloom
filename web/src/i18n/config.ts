export const DEFAULT_LOCALE = 'en';

/** Native names are shown in the language menu, so people can find their own language. */
export const LOCALES = [
  { code: 'en', name: 'English', rtl: false },
  { code: 'es', name: 'Español', rtl: false },
  { code: 'pt', name: 'Português', rtl: false },
  { code: 'fr', name: 'Français', rtl: false },
  { code: 'de', name: 'Deutsch', rtl: false },
  { code: 'it', name: 'Italiano', rtl: false },
  { code: 'tr', name: 'Türkçe', rtl: false },
  { code: 'ru', name: 'Русский', rtl: false },
  { code: 'id', name: 'Bahasa Indonesia', rtl: false },
  { code: 'hi', name: 'हिन्दी', rtl: false },
  { code: 'ar', name: 'العربية', rtl: true },
  { code: 'ur', name: 'اردو', rtl: true },
  { code: 'ja', name: '日本語', rtl: false },
  { code: 'ko', name: '한국어', rtl: false },
  { code: 'zh', name: '中文', rtl: false },
] as const;

export type Locale = (typeof LOCALES)[number]['code'];
export const LOCALE_CODES: Locale[] = LOCALES.map((l) => l.code);
export const LOCALE_COOKIE = 'NEXT_LOCALE';

export const isLocale = (v: string | undefined | null): v is Locale => !!v && (LOCALE_CODES as string[]).includes(v);
export const isRtl = (l: Locale): boolean => LOCALES.find((x) => x.code === l)?.rtl ?? false;
export const localeName = (l: Locale): string => LOCALES.find((x) => x.code === l)?.name ?? l;

/** The URL of a page in a language. English has no prefix. `path` starts with "/". */
export function localeHref(locale: Locale, path: string): string {
  if (locale === DEFAULT_LOCALE) return path;
  return path === '/' ? `/${locale}` : `/${locale}${path}`;
}

/** Splits "/es/pdf-merger" into the language and the rest ("/pdf-merger"). No prefix means English. */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
  const m = /^\/([a-z]{2})(\/.*)?$/.exec(pathname);
  if (m && isLocale(m[1])) return { locale: m[1], path: m[2] || '/' };
  return { locale: DEFAULT_LOCALE, path: pathname || '/' };
}

const ALIASES: Record<string, Locale> = { in: 'id', iw: 'en', nb: 'en', no: 'en' };

/** Picks the best supported language from an Accept-Language header, or null if English or nothing matches. */
export function pickLocale(header: string | null | undefined): Locale | null {
  if (!header) return null;
  const tags = header
    .split(',')
    .map((part, i) => {
      const [tag, ...params] = part.trim().split(';');
      const q = Number(params.find((p) => p.trim().startsWith('q='))?.split('=')[1] ?? 1);
      return { base: tag.trim().toLowerCase().split('-')[0], q: Number.isFinite(q) ? q : 0, i };
    })
    .filter((t) => t.base && t.base !== '*' && t.q > 0)
    .sort((a, b) => b.q - a.q || a.i - b.i);
  for (const t of tags) {
    const l = ALIASES[t.base] ?? t.base;
    if (isLocale(l)) return l === DEFAULT_LOCALE ? null : l;
  }
  return null;
}

/** Pages that exist only in English. A visitor with another language is sent to the English page, never to a missing one. */
export const ENGLISH_ONLY = ['about', 'contact', 'privacy', 'terms', 'open-source'];
export const isEnglishOnly = (path: string): boolean => ENGLISH_ONLY.includes(path.split('/')[1] ?? '');

const BOT = /bot|crawl|spider|slurp|facebookexternalhit|preview|lighthouse|curl|wget/i;
export const isBot = (ua: string | null | undefined): boolean => BOT.test(ua ?? '');

export const OG_LOCALES: Record<Locale, string> = {
  en: 'en_US', es: 'es_ES', pt: 'pt_BR', fr: 'fr_FR', de: 'de_DE', it: 'it_IT', tr: 'tr_TR', ru: 'ru_RU',
  id: 'id_ID', hi: 'hi_IN', ar: 'ar_AR', ur: 'ur_PK', ja: 'ja_JP', ko: 'ko_KR', zh: 'zh_CN',
};

/** Remembers the visitor's choice for a year, so the next visit opens in the same language. */
export function saveLocale(code: Locale): void {
  document.cookie = `${LOCALE_COOKIE}=${code}; path=/; max-age=31536000; samesite=lax`;
}
