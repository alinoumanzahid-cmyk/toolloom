'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { localeHref, type Locale } from './config';
import { t, type Ui } from './index-types';

type Ctx = { locale: Locale; ui: Ui };
const I18nContext = createContext<Ctx>({ locale: 'en', ui: {} });

export function I18nProvider({ locale, ui, children }: { locale: Locale; ui: Ui; children: ReactNode }) {
  return <I18nContext.Provider value={{ locale, ui }}>{children}</I18nContext.Provider>;
}

/** For client components: the current language, a translate function and a link builder. */
export function useI18n() {
  const { locale, ui } = useContext(I18nContext);
  return {
    locale,
    ui,
    tr: (key: string, vars?: Record<string, string | number>) => t(ui, key, vars),
    href: (path: string) => localeHref(locale, path),
  };
}
