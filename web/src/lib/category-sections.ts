import labels from '@/i18n/category-sections.json';
import type { Locale } from '@/i18n/config';
import type { NavGroup } from './nav';

const groups = {
  calculators: {
    savings: 'apy compound-interest daily-compound-interest future-value how-long-to-save money-market-account savings savings-goal savings-withdrawal',
    investing: 'annuity-payout bond cagr forex-compounding investment irr roi roth-ira sip stock-average',
    borrowing: 'amortization apr auto-loan business-loan cash-back-or-low-interest credit-card-payoff debt-consolidation finance interest-rate loan-emi loan-payoff payment personal-loan simple-interest student-loan',
    property: 'house-affordability lease mortgage price-per-square-foot real-estate rent',
    selling: 'amazon-fba break-even depreciation ebay-fee etsy-fee markup profit-margin roas-break-even roas shipping-cost shopify-profit',
    tax: 'gst hourly-to-salary overtime pay-raise salary salary-to-hourly sales-tax time-and-a-half vat',
    everyday: 'budget cash-back discount money-counter fuel-cost tip',
    maths: 'average fraction gpa percentage',
    wellness: 'bmi calorie pace',
  },
  converters: {
    video: '3gp-to-mp4 avi-to-mp4 flv-to-mp4 mkv-to-avi mkv-to-mp4 mov-to-gif mov-to-mp4 mp4-to-avi mp4-to-gif mp4-to-mov mp4-to-mp3 mp4-to-webm mpeg-to-mp4 mts-to-mp4 video-compressor webm-to-mp4 wmv-to-mp4',
    units: 'color-converter currency-converter file-size-calculator storage-calculator unit-converter',
    numbers: 'million-to-billion-converter morse-code-translator number-base-converter number-to-words roman-numeral-converter text-to-binary',
  },
  dates: { calendar: 'age-calculator date-difference-calculator due-date-calculator time-zone-converter', timers: 'countdown-calculator online-timer stopwatch' },
  developer: { code: 'css-minifier html-formatter javascript-minifier json-formatter json-validator', data: 'base64-encoder-decoder csv-to-json json-to-csv jwt-decoder unix-timestamp-converter url-encoder-decoder uuid-generator' },
  generators: { links: 'barcode-generator qr-code-generator url-shortener utm-link-builder', work: 'email-signature-generator invoice-generator', random: 'dice-roller random-number-generator random-picker-wheel random-address-generator' },
  images: { change: 'background-remover image-compressor image-cropper image-resizer image-rotator', formats: 'avif-to-jpg heic-to-jpg image-converter image-to-base64 image-to-pdf jpg-to-png png-to-jpg svg-to-png webp-converter', extract: 'color-picker image-to-text' },
  pdf: { organize: 'pdf-compressor pdf-merger pdf-page-deleter pdf-page-extractor pdf-rotator pdf-splitter reorder-pdf-pages', convert: 'jpg-to-pdf pdf-to-jpg pdf-to-text', stamp: 'add-page-numbers-to-pdf pdf-metadata-viewer pdf-watermark sign-pdf' },
  security: { passwords: 'password-generator password-strength-checker', hashes: 'hash-generator' },
  text: { analyze: 'character-counter text-diff-checker word-counter', edit: 'case-converter find-and-replace remove-duplicate-lines remove-extra-spaces text-formatter text-reverser text-sorter', create: 'fancy-text-generator lorem-ipsum-generator slug-generator' },
};

type SectionId = { [K in keyof typeof groups]: keyof (typeof groups)[K] }[keyof typeof groups] | 'other';
export function categorySections(group: NavGroup, locale: Locale) {
  const definitions: Partial<Record<SectionId, string>> = groups[group.category as keyof typeof groups] ?? {};
  const remaining = new Map(group.tools.map(tool => [tool.slug, tool]));
  const names = labels[locale];
  const sections = Object.entries(definitions).flatMap(([key, list]) => {
    const id = key as SectionId;
    const slugs = new Set(list.split(' ').map(slug => group.category === 'calculators' ? slug + '-calculator' : slug));
    const tools = group.tools.filter(tool => slugs.has(tool.slug) && remaining.delete(tool.slug));
    return tools.length ? [{ id, label: names[id], tools }] : [];
  });
  if (remaining.size) sections.push({ id: 'other', label: names.other, tools: [...remaining.values()] });
  return sections;
}
