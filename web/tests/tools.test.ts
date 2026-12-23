import { describe, it, expect } from 'vitest';
import { getTool, publishedTools, relatedTools, searchTools } from '@/lib/tools';

describe('tool registry', () => {
  it('has all launch tools', () => {
    expect(publishedTools().map((t) => t.slug).sort()).toEqual([
      '3gp-to-mp4', 'add-page-numbers-to-pdf', 'age-calculator', 'amazon-fba-calculator', 'amortization-calculator', 'annuity-payout-calculator', 'apr-calculator', 'auto-loan-calculator', 'average-calculator', 'avi-to-mp4', 'avif-to-jpg', 'barcode-generator', 'base64-encoder-decoder', 'bmi-calculator', 'bond-calculator', 'break-even-calculator', 'budget-calculator', 'business-loan-calculator', 'cagr-calculator', 'calorie-calculator', 'case-converter', 'cash-back-or-low-interest-calculator', 'character-counter', 'color-converter', 'color-picker', 'compound-interest-calculator', 'countdown-calculator', 'credit-card-payoff-calculator', 'css-minifier', 'csv-to-json', 'currency-converter', 'date-difference-calculator', 'debt-consolidation-calculator', 'depreciation-calculator', 'dice-roller', 'discount-calculator', 'due-date-calculator', 'ebay-fee-calculator', 'email-signature-generator', 'etsy-fee-calculator', 'fancy-text-generator', 'file-size-calculator', 'finance-calculator', 'find-and-replace', 'flv-to-mp4', 'fraction-calculator', 'fuel-cost-calculator', 'gpa-calculator', 'gst-calculator', 'hash-generator', 'heic-to-jpg', 'house-affordability-calculator', 'html-formatter', 'image-compressor', 'image-converter', 'image-cropper', 'image-resizer', 'image-rotator', 'image-to-base64', 'image-to-pdf', 'image-to-text', 'interest-rate-calculator', 'invoice-generator', 'irr-calculator', 'javascript-minifier', 'jpg-to-pdf', 'jpg-to-png', 'json-formatter', 'json-to-csv', 'json-validator', 'jwt-decoder', 'lease-calculator', 'loan-emi-calculator', 'lorem-ipsum-generator', 'markup-calculator', 'mkv-to-avi', 'mkv-to-mp4', 'morse-code-translator', 'mortgage-calculator', 'mov-to-gif', 'mov-to-mp4', 'mp4-to-avi', 'mp4-to-gif', 'mp4-to-mov', 'mp4-to-mp3', 'mp4-to-webm', 'mpeg-to-mp4', 'mts-to-mp4', 'number-base-converter', 'number-to-words', 'online-timer', 'pace-calculator', 'password-generator', 'password-strength-checker', 'payment-calculator', 'pdf-compressor', 'pdf-merger', 'pdf-metadata-viewer', 'pdf-page-deleter', 'pdf-page-extractor', 'pdf-rotator', 'pdf-splitter', 'pdf-to-jpg', 'pdf-to-text', 'pdf-watermark', 'percentage-calculator', 'personal-loan-calculator', 'png-to-jpg', 'profit-margin-calculator', 'qr-code-generator', 'random-number-generator', 'random-picker-wheel', 'real-estate-calculator', 'remove-duplicate-lines', 'remove-extra-spaces', 'rent-calculator', 'reorder-pdf-pages', 'roas-break-even-calculator', 'roas-calculator', 'roi-calculator', 'roman-numeral-converter', 'roth-ira-calculator', 'salary-calculator', 'sales-tax-calculator', 'shipping-cost-calculator', 'shopify-profit-calculator', 'sign-pdf', 'simple-interest-calculator', 'slug-generator', 'stopwatch', 'storage-calculator', 'student-loan-calculator', 'svg-to-png', 'text-diff-checker', 'text-formatter', 'text-reverser', 'text-sorter', 'text-to-binary', 'time-zone-converter', 'tip-calculator', 'unit-converter', 'unix-timestamp-converter', 'url-encoder-decoder', 'url-shortener', 'utm-link-builder', 'uuid-generator', 'vat-calculator', 'video-compressor', 'webm-to-mp4', 'webp-converter', 'wmv-to-mp4', 'word-counter',
    ]);
  });
  it('resolves related tools', () => {
    expect(relatedTools(getTool('image-compressor')!).map((t) => t.slug)).toEqual(['image-resizer', 'image-converter']);
  });
  it('searches by name and category, ignoring case', () => {
    expect(searchTools('RESIZ').map((t) => t.slug)).toEqual(['image-resizer']);
    expect(searchTools('image').length).toBe(17);
    expect(searchTools('calculator').length).toBe(58);
    expect(searchTools('zzzz')).toEqual([]);
    expect(searchTools('').length).toBe(152);
  });
});
