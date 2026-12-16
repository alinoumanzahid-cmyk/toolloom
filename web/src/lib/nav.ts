import { CATEGORY_LABELS, publishedTools, toolsByCategory } from './tools';

/** The few fields the navigation needs, so pages do not send every tool's full text to the browser. */
export type NavTool = { slug: string; name: string; summary: string; category: string };
export type NavGroup = { category: string; label: string; tools: NavTool[] };

const slim = ({ slug, name, summary, category }: NavTool): NavTool => ({ slug, name, summary, category });

export const categoryLabel = (c: string) => CATEGORY_LABELS[c] ?? c;
export const navTools = (): NavTool[] => publishedTools().map(slim);
export const navGroups = (): NavGroup[] =>
  toolsByCategory()
    .map(([category, tools]) => ({ category, label: categoryLabel(category), tools: tools.map(slim).sort((a, b) => a.name.localeCompare(b.name)) }))
    .sort((a, b) => a.label.localeCompare(b.label));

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
