import { describe, it, expect } from 'vitest';
import { getTool, publishedTools, relatedTools, searchTools } from '@/lib/tools';

describe('tool registry', () => {
  it('has all launch tools', () => {
    expect(publishedTools().map((t) => t.slug).sort()).toEqual([
      '3gp-to-mp4', 'age-calculator', 'amazon-fba-calculator', 'avi-to-mp4', 'barcode-generator', 'base64-encoder-decoder', 'bmi-calculator', 'break-even-calculator', 'case-converter', 'character-counter', 'color-picker', 'compound-interest-calculator', 'countdown-calculator', 'css-minifier', 'currency-converter', 'date-difference-calculator', 'discount-calculator', 'ebay-fee-calculator', 'email-signature-generator', 'etsy-fee-calculator', 'find-and-replace', 'flv-to-mp4', 'fuel-cost-calculator', 'gst-calculator', 'heic-to-jpg', 'html-formatter', 'image-compressor', 'image-converter', 'image-cropper', 'image-resizer', 'image-rotator', 'image-to-base64', 'image-to-pdf', 'invoice-generator', 'javascript-minifier', 'jpg-to-pdf', 'jpg-to-png', 'json-formatter', 'json-validator', 'loan-emi-calculator', 'lorem-ipsum-generator', 'mkv-to-avi', 'mkv-to-mp4', 'mov-to-gif', 'mov-to-mp4', 'mp4-to-avi', 'mp4-to-gif', 'mp4-to-mov', 'mp4-to-webm', 'mpeg-to-mp4', 'mts-to-mp4', 'password-generator', 'pdf-compressor', 'pdf-merger', 'pdf-metadata-viewer', 'pdf-page-deleter', 'pdf-page-extractor', 'pdf-rotator', 'pdf-splitter', 'pdf-to-jpg', 'pdf-watermark', 'percentage-calculator', 'png-to-jpg', 'profit-margin-calculator', 'qr-code-generator', 'random-number-generator', 'remove-duplicate-lines', 'remove-extra-spaces', 'roas-break-even-calculator', 'roas-calculator', 'roi-calculator', 'salary-calculator', 'sales-tax-calculator', 'shipping-cost-calculator', 'shopify-profit-calculator', 'storage-calculator', 'text-diff-checker', 'text-formatter', 'text-reverser', 'text-sorter', 'time-zone-converter', 'unit-converter', 'url-encoder-decoder', 'url-shortener', 'utm-link-builder', 'uuid-generator', 'vat-calculator', 'webm-to-mp4', 'webp-converter', 'wmv-to-mp4', 'word-counter',
    ]);
  });
  it('resolves related tools', () => {
    expect(relatedTools(getTool('image-compressor')!).map((t) => t.slug)).toEqual(['image-resizer', 'image-converter']);
  });
  it('searches by name and category, ignoring case', () => {
    expect(searchTools('RESIZ').map((t) => t.slug)).toEqual(['image-resizer']);
    expect(searchTools('image').length).toBe(14);
    expect(searchTools('calculator').length).toBe(24);
    expect(searchTools('zzzz')).toEqual([]);
    expect(searchTools('').length).toBe(91);
  });
});
