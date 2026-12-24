import suffixes from './description-suffix.json';
import ar from './ui/ar.json';
import de from './ui/de.json';
import en from './ui/en.json';
import es from './ui/es.json';
import fr from './ui/fr.json';
import hi from './ui/hi.json';
import id from './ui/id.json';
import it from './ui/it.json';
import ja from './ui/ja.json';
import ko from './ui/ko.json';
import pt from './ui/pt.json';
import ru from './ui/ru.json';
import tr from './ui/tr.json';
import ur from './ui/ur.json';
import zh from './ui/zh.json';
import tAr from './tools/ar.json';
import tDe from './tools/de.json';
import tEs from './tools/es.json';
import tFr from './tools/fr.json';
import tHi from './tools/hi.json';
import tId from './tools/id.json';
import tIt from './tools/it.json';
import tJa from './tools/ja.json';
import tKo from './tools/ko.json';
import tPt from './tools/pt.json';
import tRu from './tools/ru.json';
import tTr from './tools/tr.json';
import tUr from './tools/ur.json';
import tZh from './tools/zh.json';
import source from './source/tools-en.json';
import { DEFAULT_LOCALE, isLocale, type Locale } from './config';

export type Ui = Record<string, string>;
type ToolText = { name: string; title: string; summary: string };
type ToolFile = { privacy: string[]; tools: Record<string, ToolText> };

const UI: Record<Locale, Ui> = { en, es, pt, fr, de, it, tr, ru, id, hi, ar, ur, ja, ko, zh };
const TOOLS: Record<Exclude<Locale, 'en'>, ToolFile> = {
  es: tEs, pt: tPt, fr: tFr, de: tDe, it: tIt, tr: tTr, ru: tRu, id: tId, hi: tHi, ar: tAr, ur: tUr, ja: tJa, ko: tKo, zh: tZh,
};

/** Turns any string from a URL into a supported language (English if unknown). */
export const asLocale = (v: string | undefined | null): Locale => (isLocale(v) ? v : DEFAULT_LOCALE);
export const getUi = (locale: Locale): Ui => UI[locale];

/** Fills {name}-style placeholders. A missing string falls back to English, then to the key. */
export function t(ui: Ui, key: string, vars?: Record<string, string | number>): string {
  const raw = ui[key] ?? UI.en[key] ?? key;
  return vars ? raw.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : raw;
}

const DEFAULT_PRIVACY = '🔒 Your files stay on your device. Nothing is uploaded.';

type Localizable = { slug: string; name: string; title: string; description: string; summary: string; privacy?: string };

/** Search results show the description; a very short one gets a second, translated sentence. */
function describe(summary: string, locale: Locale) {
  const suffix = (suffixes as Partial<Record<Locale, string>>)[locale];
  return suffix && summary.length < 70 ? `${summary} ${suffix}` : summary;
}

/** The tool with its name, title, summary, description and privacy line in the visitor's language. */
export function localizeTool<T extends Localizable>(tool: T, locale: Locale): T {
  if (locale === DEFAULT_LOCALE) return tool;
  const file = TOOLS[locale];
  const x = file?.tools[tool.slug];
  if (!x) return tool;
  const idx = source.privacy.indexOf(tool.privacy ?? DEFAULT_PRIVACY);
  return { ...tool, name: x.name, title: x.title, summary: x.summary, description: describe(x.summary, locale), privacy: idx >= 0 && file.privacy[idx] ? file.privacy[idx] : tool.privacy };
}

/** Every language a tool page is available in. */
export const toolText = (locale: Locale, slug: string): ToolText | undefined => (locale === DEFAULT_LOCALE ? undefined : TOOLS[locale]?.tools[slug]);
