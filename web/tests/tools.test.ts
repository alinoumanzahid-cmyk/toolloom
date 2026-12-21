import { describe, it, expect } from 'vitest';
import { getTool, publishedTools, relatedTools, searchTools } from '@/lib/tools';

describe('tool registry', () => {
  it('has all launch tools', () => {
    expect(publishedTools().map((t) => t.slug).sort()).toEqual([
      '3gp-to-mp4', 'add-page-numbers-to-pdf', 'age-calculator', 'amazon-fba-calculator', 'avi-to-mp4', 'avif-to-jpg', 'barcode-generator', 'base64-encoder-decoder', 'bmi-calculator', 'break-even-calculator', 'calorie-calculator', 'case-converter', 'character-counter', 'color-converter', 'color-picker', 'compound-interest-calculator', 'countdown-calculator', 'css-minifier', 'currency-converter', 'date-difference-calculator', 'discount-calculator', 'due-date-calculator', 'ebay-fee-calculator', 'email-signature-generator', 'etsy-fee-calculator', 'find-and-replace', 'flv-to-mp4', 'fuel-cost-calculator', 'gpa-calculator', 'gst-calculator', 'hash-generator', 'heic-to-jpg', 'html-formatter', 'image-compressor', 'image-converter', 'image-cropper', 'image-resizer', 'image-rotator', 'image-to-base64', 'image-to-pdf', 'image-to-text', 'invoice-generator', 'javascript-minifier', 'jpg-to-pdf', 'jpg-to-png', 'json-formatter', 'json-validator', 'jwt-decoder', 'loan-emi-calculator', 'lorem-ipsum-generator', 'mkv-to-avi', 'mkv-to-mp4', 'mortgage-calculator', 'mov-to-gif', 'mov-to-mp4', 'mp4-to-avi', 'mp4-to-gif', 'mp4-to-mov', 'mp4-to-mp3', 'mp4-to-webm', 'mpeg-to-mp4', 'mts-to-mp4', 'number-to-words', 'online-timer', 'password-generator', 'password-strength-checker', 'pdf-compressor', 'pdf-merger', 'pdf-metadata-viewer', 'pdf-page-deleter', 'pdf-page-extractor', 'pdf-rotator', 'pdf-splitter', 'pdf-to-jpg', 'pdf-to-text', 'pdf-watermark', 'percentage-calculator', 'png-to-jpg', 'profit-margin-calculator', 'qr-code-generator', 'random-number-generator', 'random-picker-wheel', 'remove-duplicate-lines', 'remove-extra-spaces', 'reorder-pdf-pages', 'roas-break-even-calculator', 'roas-calculator', 'roi-calculator', 'roman-numeral-converter', 'salary-calculator', 'sales-tax-calculator', 'shipping-cost-calculator', 'shopify-profit-calculator', 'sign-pdf', 'slug-generator', 'stopwatch', 'storage-calculator', 'text-diff-checker', 'text-formatter', 'text-reverser', 'text-sorter', 'text-to-binary', 'time-zone-converter', 'tip-calculator', 'unit-converter', 'unix-timestamp-converter', 'url-encoder-decoder', 'url-shortener', 'utm-link-builder', 'uuid-generator', 'vat-calculator', 'video-compressor', 'webm-to-mp4', 'webp-converter', 'wmv-to-mp4', 'word-counter',
    ]);
  });
  it('resolves related tools', () => {
    expect(relatedTools(getTool('image-compressor')!).map((t) => t.slug)).toEqual(['image-resizer', 'image-converter']);
  });
  it('searches by name and category, ignoring case', () => {
    expect(searchTools('RESIZ').map((t) => t.slug)).toEqual(['image-resizer']);
    expect(searchTools('image').length).toBe(16);
    expect(searchTools('calculator').length).toBe(29);
    expect(searchTools('zzzz')).toEqual([]);
    expect(searchTools('').length).toBe(116);
  });
});
