import type { Locale } from './config';

type Dict = Record<string, string>;
export type Help = { howTo: string[]; benefits: string[]; examples: string[]; faq: { q: string; a: string }[] };

/**
 * Tools whose screen (labels, buttons, messages) and help text are translated.
 * The value is the file with the screen text. Tools that share one component share one file.
 */
export const SCREEN_TOOLS: Record<string, string> = {
  'pdf-merger': 'pdf-merger',
  'image-compressor': 'image-compressor',
  'qr-code-generator': 'qr-code-generator',
  'word-counter': 'word-counter',
  'percentage-calculator': 'percentage-calculator',
  'loan-emi-calculator': 'loan-emi-calculator',
  'image-resizer': 'image-resizer',
  'image-converter': 'image-converter',
  'jpg-to-png': 'image-converter',
  'png-to-jpg': 'image-converter',
  'webp-converter': 'image-converter',
  'jpg-to-pdf': 'image-to-pdf',
  'image-to-pdf': 'image-to-pdf',
  'pdf-compressor': 'pdf-compressor',
  'pdf-splitter': 'pdf-splitter',
  'age-calculator': 'age-calculator',
  'bmi-calculator': 'bmi-calculator',
  'discount-calculator': 'discount-calculator',
  'password-generator': 'password-generator',
  'unit-converter': 'unit-converter',
  'case-converter': 'case-converter',
  'currency-converter': 'currency-converter',
  'compound-interest-calculator': 'compound-interest-calculator',
  'heic-to-jpg': 'heic-to-jpg',
  'mortgage-calculator': 'mortgage-calculator',
  'tip-calculator': 'tip-calculator',
  'character-counter': 'character-counter',
  'pdf-to-jpg': 'pdf-to-jpg',
  'image-cropper': 'image-cropper',
  'image-rotator': 'image-rotator',
  'json-formatter': 'json-formatter',
  'base64-encoder-decoder': 'base64-encoder-decoder',
  'uuid-generator': 'uuid-generator',
  'random-number-generator': 'random-number-generator',
  'gpa-calculator': 'gpa-calculator',
  'sales-tax-calculator': 'tax-calculator',
  'vat-calculator': 'tax-calculator',
  'gst-calculator': 'tax-calculator',
  'calorie-calculator': 'calorie-calculator',
  'lorem-ipsum-generator': 'lorem-ipsum-generator',
  'color-picker': 'color-picker',
  'online-timer': 'online-timer',
  'pdf-rotator': 'pdf-rotator',
  'profit-margin-calculator': 'profit-margin-calculator',
  'roi-calculator': 'roi-calculator',
  'salary-calculator': 'salary-calculator',
  'date-difference-calculator': 'date-difference-calculator',
  'average-calculator': 'average-calculator',
  'fraction-calculator': 'fraction-calculator',
  'markup-calculator': 'markup-calculator',
  'cagr-calculator': 'cagr-calculator',
  'pace-calculator': 'pace-calculator',
  'hash-generator': 'hash-generator',
  'url-encoder-decoder': 'url-encoder-decoder',
  'json-validator': 'json-validator',
  'number-to-words': 'number-to-words',
  'roman-numeral-converter': 'roman-numeral-converter',
  'time-zone-converter': 'time-zone-converter',
  'stopwatch': 'stopwatch',
  'remove-extra-spaces': 'remove-extra-spaces',
  'remove-duplicate-lines': 'remove-duplicate-lines',
  'find-and-replace': 'find-and-replace',
  'text-sorter': 'text-sorter',
  'text-reverser': 'text-reverser',
  'countdown-calculator': 'countdown-calculator',
  'due-date-calculator': 'due-date-calculator',
  'unix-timestamp-converter': 'unix-timestamp-converter',
  'color-converter': 'color-converter',
  'password-strength-checker': 'password-strength-checker',
  'pdf-to-text': 'pdf-to-text',
  'pdf-page-extractor': 'pdf-page-extractor',
  'pdf-page-deleter': 'pdf-page-extractor',
  'add-page-numbers-to-pdf': 'add-page-numbers-to-pdf',
  'pdf-watermark': 'pdf-watermark',
  'reorder-pdf-pages': 'reorder-pdf-pages',
  'avif-to-jpg': 'avif-to-jpg',
  'svg-to-png': 'svg-to-png',
  'fuel-cost-calculator': 'fuel-cost-calculator',
  'image-to-base64': 'image-to-base64',
};
export const isScreenTool = (slug: string): boolean => slug in SCREEN_TOOLS;

async function read(locale: string, file: string): Promise<Dict> {
  try {
    return ((await import(`./screens/${locale}/${file}.json`)) as { strings?: Dict }).strings ?? {};
  } catch {
    return {};
  }
}

/** The text for a tool: its own strings plus the shared ones. A missing translation falls back to English. */
export async function loadScreen(locale: Locale, slug: string): Promise<Dict> {
  const file = SCREEN_TOOLS[slug];
  const [enCommon, enTool, locCommon, locTool] = await Promise.all([
    read('en', 'common'), file ? read('en', file) : {}, locale === 'en' ? {} : read(locale, 'common'), file && locale !== 'en' ? read(locale, file) : {},
  ]);
  return { ...enCommon, ...enTool, ...locCommon, ...locTool };
}

/** The translated how-to, benefits, examples and FAQ of a tool, or null to use the English text. */
export async function loadHelp(locale: Locale, slug: string): Promise<Help | null> {
  if (locale === 'en' || !isScreenTool(slug)) return null;
  try {
    const h = (await import(`./help/${locale}/${slug}.json`)) as { default?: Help } & Help;
    return h.default ?? h;
  } catch {
    return null;
  }
}
