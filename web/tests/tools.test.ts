import { describe, it, expect } from 'vitest';
import { getTool, publishedTools, relatedTools, searchTools } from '@/lib/tools';

describe('tool registry', () => {
  it('has all launch tools', () => {
    expect(publishedTools().map((t) => t.slug).sort()).toEqual([
      'age-calculator', 'bmi-calculator', 'case-converter', 'character-counter', 'compound-interest-calculator', 'countdown-calculator', 'currency-converter', 'date-difference-calculator', 'discount-calculator', 'fuel-cost-calculator', 'image-compressor', 'image-converter', 'image-cropper', 'image-resizer', 'image-to-pdf', 'loan-emi-calculator', 'password-generator', 'pdf-compressor', 'pdf-merger', 'pdf-page-extractor', 'pdf-splitter', 'percentage-calculator', 'profit-margin-calculator', 'qr-code-generator', 'roas-calculator', 'roi-calculator', 'salary-calculator', 'storage-calculator', 'text-formatter', 'time-zone-converter', 'unit-converter', 'word-counter',]);
  });
  it('resolves related tools', () => {
    expect(relatedTools(getTool('image-compressor')!).map((t) => t.slug)).toEqual(['image-resizer', 'image-converter']);
  });
  it('searches by name and category, ignoring case', () => {
    expect(searchTools('RESIZ').map((t) => t.slug)).toEqual(['image-resizer']);
    expect(searchTools('image').length).toBe(5);
    expect(searchTools('calculator').length).toBe(14);
    expect(searchTools('zzzz')).toEqual([]);
    expect(searchTools('').length).toBe(32);
  });
});
