import { DEFAULT_LOCALE, type Locale } from '@/i18n/config';
import { getUi, localizeTool, t } from '@/i18n';
import { CATEGORY_LABELS, publishedTools, toolsByCategory, type Tool } from './tools';

/** The few fields the navigation needs, so pages do not send every tool's full text to the browser. */
export type NavTool = { slug: string; name: string; summary: string; category: string; alt?: string };
export type NavGroup = { category: string; label: string; tools: NavTool[] };

/** `alt` keeps the English name so a visitor can still search in English on a translated page. */
const slim = (tool: Tool, locale: Locale): NavTool => {
  const l = localizeTool(tool, locale);
  return { slug: l.slug, name: l.name, summary: l.summary, category: l.category, ...(locale === DEFAULT_LOCALE ? {} : { alt: tool.name }) };
};

export const categoryLabel = (c: string, locale: Locale = DEFAULT_LOCALE) => (locale === DEFAULT_LOCALE ? CATEGORY_LABELS[c] : t(getUi(locale), `cat.${c}`)) ?? c;
export const categoryIntro = (c: string, locale: Locale = DEFAULT_LOCALE) => t(getUi(locale), `intro.${c}`);
export const navTools = (locale: Locale = DEFAULT_LOCALE): NavTool[] => publishedTools().map((x) => slim(x, locale));
export const navGroups = (locale: Locale = DEFAULT_LOCALE): NavGroup[] =>
  toolsByCategory()
    .map(([category, tools]) => ({ category, label: categoryLabel(category, locale), tools: tools.map((x) => slim(x, locale)).sort((a, b) => a.name.localeCompare(b.name, locale)) }))
    .sort((a, b) => a.label.localeCompare(b.label, locale));

export const CATEGORY_INTROS: Record<string, string> = {
  calculators: 'Work out money, health, selling fees and everyday sums.',
  converters: 'Convert video files, currencies, units and storage sizes.',
  dates: 'Work out ages, date differences, countdowns and time zones.',
  developer: 'Format, validate, minify and encode code and data.',
  generators: 'Make QR codes, barcodes, invoices, short links and more.',
  images: 'Compress, resize, crop, rotate and convert pictures.',
  pdf: 'Merge, split, compress, convert and edit PDF files.',
  security: 'Create strong passwords in your browser.',
  text: 'Count, clean, compare and reshape text.',
};
