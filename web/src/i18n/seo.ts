import { DEFAULT_LOCALE, LOCALE_CODES, localeHref, type Locale } from './config';

/** Canonical address plus the same page in every language, so search engines show the right one to each visitor. */
export function alternates(path: string, locale: Locale, languages: Locale[] = LOCALE_CODES) {
  return {
    canonical: localeHref(locale, path),
    languages: {
      ...Object.fromEntries(languages.map((l) => [l, localeHref(l, path)])),
      'x-default': localeHref(DEFAULT_LOCALE, path),
    },
  };
}

export type LocaleParams = { params: Promise<{ locale: string }> };
