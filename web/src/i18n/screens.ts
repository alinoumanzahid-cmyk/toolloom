import type { Locale } from './config';
import type { ToolSection } from '@/lib/tools';

type Dict = Record<string, string>;
export type Help = { howTo: string[]; benefits: string[]; examples: string[]; faq: { q: string; a: string }[]; sections?: ToolSection[] };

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
  'random-address-generator': 'random-address-generator',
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
  'savings-calculator': 'savings-tools',
  'savings-goal-calculator': 'savings-tools',
  'savings-withdrawal-calculator': 'savings-tools',
  'how-long-to-save-calculator': 'savings-tools',
  'future-value-calculator': 'savings-tools',
  'investment-calculator': 'savings-tools',
  'daily-compound-interest-calculator': 'growth-tools',
  'apy-calculator': 'growth-tools',
  'money-market-account-calculator': 'growth-tools',
  'sip-calculator': 'growth-tools',
  'stock-average-calculator': 'growth-tools',
  'forex-compounding-calculator': 'growth-tools',
  'cash-back-calculator': 'money-tools',
  'loan-payoff-calculator': 'money-tools',
  'money-counter-calculator': 'money-tools',
  'million-to-billion-converter': 'money-tools',
  'price-per-square-foot-calculator': 'money-tools',
  'hourly-to-salary-calculator': 'pay-tools',
  'salary-to-hourly-calculator': 'pay-tools',
  'overtime-calculator': 'pay-tools',
  'time-and-a-half-calculator': 'pay-tools',
  'pay-raise-calculator': 'pay-tools',
  'depreciation-calculator': 'planning-tools',
  'budget-calculator': 'planning-tools',
  'cash-back-or-low-interest-calculator': 'planning-tools',
  'annuity-payout-calculator': 'planning-tools',
  'roth-ira-calculator': 'planning-tools',
  'house-affordability-calculator': 'home-tools',
  'rent-calculator': 'home-tools',
  'real-estate-calculator': 'home-tools',
  'lease-calculator': 'home-tools',
  'credit-card-payoff-calculator': 'home-tools',
  'debt-consolidation-calculator': 'home-tools',
  'finance-calculator': 'finance-tools',
  'interest-rate-calculator': 'finance-tools',
  'simple-interest-calculator': 'finance-tools',
  'apr-calculator': 'finance-tools',
  'irr-calculator': 'finance-tools',
  'bond-calculator': 'finance-tools',
  'auto-loan-calculator': 'loan-tools',
  'payment-calculator': 'loan-tools',
  'amortization-calculator': 'loan-tools',
  'personal-loan-calculator': 'loan-tools',
  'business-loan-calculator': 'loan-tools',
  'student-loan-calculator': 'loan-tools',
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
  '3gp-to-mp4': 'video-converter',
  'avi-to-mp4': 'video-converter',
  'flv-to-mp4': 'video-converter',
  'mkv-to-avi': 'video-converter',
  'mkv-to-mp4': 'video-converter',
  'mov-to-mp4': 'video-converter',
  'mp4-to-avi': 'video-converter',
  'mp4-to-mov': 'video-converter',
  'mp4-to-webm': 'video-converter',
  'mpeg-to-mp4': 'video-converter',
  'mts-to-mp4': 'video-converter',
  'webm-to-mp4': 'video-converter',
  'wmv-to-mp4': 'video-converter',
  'mov-to-gif': 'video-gif-maker',
  'mp4-to-gif': 'video-gif-maker',
  'amazon-fba-calculator': 'amazon-fba-calculator',
  'barcode-generator': 'barcode-generator',
  'break-even-calculator': 'break-even-calculator',
  'css-minifier': 'css-minifier',
  'csv-to-json': 'csv-to-json',
  'dice-roller': 'dice-roller',
  'ebay-fee-calculator': 'ebay-fee-calculator',
  'email-signature-generator': 'email-signature-generator',
  'etsy-fee-calculator': 'etsy-fee-calculator',
  'fancy-text-generator': 'fancy-text-generator',
  'html-formatter': 'html-formatter',
  'image-to-text': 'image-to-text',
  'invoice-generator': 'invoice-generator',
  'javascript-minifier': 'javascript-minifier',
  'json-to-csv': 'json-to-csv',
  'jwt-decoder': 'jwt-decoder',
  'morse-code-translator': 'morse-code-translator',
  'mp4-to-mp3': 'mp4-to-mp3',
  'number-base-converter': 'number-base-converter',
  'pdf-metadata-viewer': 'pdf-metadata-viewer',
  'random-picker-wheel': 'random-picker-wheel',
  'roas-break-even-calculator': 'roas-break-even-calculator',
  'roas-calculator': 'roas-calculator',
  'shipping-cost-calculator': 'shipping-cost-calculator',
  'shopify-profit-calculator': 'shopify-profit-calculator',
  'sign-pdf': 'sign-pdf',
  'slug-generator': 'slug-generator',
  'storage-calculator': 'storage-calculator',
  'file-size-calculator': 'file-size-calculator',
  'text-diff-checker': 'text-diff-checker',
  'text-formatter': 'text-formatter',
  'text-to-binary': 'text-to-binary',
  'url-shortener': 'url-shortener',
  'utm-link-builder': 'utm-link-builder',
  'video-compressor': 'video-compressor',
};
/** Pages that use helper widgets of another page's component also load that page's strings (the video helpers, for example). */
const SHARED: Record<string, string[]> = {
  'mp4-to-mp3': ['video-converter'],
  'video-compressor': ['video-converter'],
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
  const files = [...(file ? SHARED[file] ?? [] : []), ...(file ? [file] : [])];
  const parts = await Promise.all([
    read('en', 'common'),
    ...files.map((f) => read('en', f)),
    ...(locale === 'en' ? [] : [read(locale, 'common'), ...files.map((f) => read(locale, f))]),
  ]);
  return Object.assign({}, ...parts);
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
