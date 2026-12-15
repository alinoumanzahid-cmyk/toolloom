import { describe, it, expect } from 'vitest';
import { getTool, publishedTools, relatedTools, searchTools } from '@/lib/tools';

describe('tool registry', () => {
  it('has all launch tools', () => {
    expect(publishedTools().map((t) => t.slug).sort()).toEqual([
      'age-calculator', 'bmi-calculator', 'case-converter', 'character-counter', 'color-picker', 'compound-interest-calculator', 'countdown-calculator', 'currency-converter', 'date-difference-calculator', 'discount-calculator', 'find-and-replace', 'fuel-cost-calculator', 'heic-to-jpg', 'image-compressor', 'image-converter', 'image-cropper', 'image-resizer', 'image-rotator', 'image-to-base64', 'image-to-pdf', 'jpg-to-pdf', 'jpg-to-png', 'loan-emi-calculator', 'lorem-ipsum-generator', 'password-generator', 'pdf-compressor', 'pdf-merger', 'pdf-metadata-viewer', 'pdf-page-deleter', 'pdf-page-extractor', 'pdf-rotator', 'pdf-splitter', 'pdf-to-jpg', 'pdf-watermark', 'percentage-calculator', 'png-to-jpg', 'profit-margin-calculator', 'qr-code-generator', 'remove-duplicate-lines', 'remove-extra-spaces', 'roas-calculator', 'roi-calculator', 'salary-calculator', 'storage-calculator', 'text-diff-checker', 'text-formatter', 'text-reverser', 'text-sorter', 'time-zone-converter', 'unit-converter', 'webp-converter', 'word-counter',
    ]);
  });
  it('resolves related tools', () => {
    expect(relatedTools(getTool('image-compressor')!).map((t) => t.slug)).toEqual(['image-resizer', 'image-converter']);
  });
  it('searches by name and category, ignoring case', () => {
    expect(searchTools('RESIZ').map((t) => t.slug)).toEqual(['image-resizer']);
    expect(searchTools('image').length).toBe(13);
    expect(searchTools('calculator').length).toBe(14);
    expect(searchTools('zzzz')).toEqual([]);
    expect(searchTools('').length).toBe(52);
  });
});
