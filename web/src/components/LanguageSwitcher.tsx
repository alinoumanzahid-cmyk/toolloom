'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { LOCALES, isEnglishOnly, localeHref, localeName, saveLocale, splitLocale } from '@/i18n/config';
import { useI18n } from '@/i18n/I18n';

/**
 * The language menu. Each entry is a real link to the same page in that language, so it also works for search engines.
 * Choosing one saves the choice in a cookie, so the next visit opens in that language.
 */
export function LanguageSwitcher() {
  const { locale, tr } = useI18n();
  const pathname = usePathname();
  const [path, setPath] = useState('/');
  const box = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    // The browser address (not the internal one) tells which page we are on; read it after the page has loaded.
    const id = setTimeout(() => setPath(splitLocale(window.location.pathname).path), 0);
    return () => clearTimeout(id);
  }, [pathname]);

  const target = isEnglishOnly(path) ? '/' : path;

  return (
    <details ref={box} className="lang-switch" onKeyDown={(e) => { if (e.key === 'Escape') { box.current?.removeAttribute('open'); box.current?.querySelector('summary')?.focus(); } }}>
      <summary aria-label={`${tr('lang.label')}: ${localeName(locale)}`} data-testid="lang-button">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9S14.5 18.3 12 21c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" /></svg>
        <span>{localeName(locale)}</span>
      </summary>
      <ul className="lang-menu" aria-label={tr('lang.choose')}>
        {LOCALES.map((l) => (
          <li key={l.code}>
            <a href={localeHref(l.code, target)} hrefLang={l.code} lang={l.code} aria-current={l.code === locale ? 'true' : undefined} onClick={() => saveLocale(l.code)}>{l.name}</a>
          </li>
        ))}
      </ul>
    </details>
  );
}
