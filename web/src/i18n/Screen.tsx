'use client';

import { createContext, useContext, type ReactNode } from 'react';
import common from './screens/en/common.json';

type Dict = Record<string, string>;
type Vars = Record<string, string | number>;
type Ctx = { locale: string; strings: Dict };

// Without a provider (a tool that is not translated) the shared widgets use the English common strings.
const ScreenContext = createContext<Ctx>({ locale: 'en', strings: (common as { strings: Dict }).strings });

const fill = (raw: string, vars?: Vars) => (vars ? raw.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : raw);

/** Holds the on-screen text of one tool in the visitor's language. Rendered by the tool page. */
export function ScreenProvider({ locale, strings, children }: { locale: string; strings: Dict; children: ReactNode }) {
  return <ScreenContext.Provider value={{ locale, strings }}>{children}</ScreenContext.Provider>;
}

/**
 * Text for tool screens.
 *  s('key', { name })  returns the text with {name} filled in.
 *  p('key', 3)         picks 'key.one', 'key.few', 'key.other'... for the number, as the language needs. {n} is filled in.
 * Keys shared by every tool start with "common.".
 */
export function useScreen() {
  const { locale, strings } = useContext(ScreenContext);
  const rules = new Intl.PluralRules(locale);
  return {
    locale,
    s: (key: string, vars?: Vars): string => fill(strings[key] ?? key, vars),
    p: (key: string, n: number, vars?: Vars): string => fill(strings[`${key}.${rules.select(n)}`] ?? strings[`${key}.other`] ?? key, { n, ...vars }),
  };
}
