import { describe, it, expect } from 'vitest';
import { getTool, publishedTools, relatedTools, searchTools } from '@/lib/tools';

describe('tool registry', () => {
  it('has all launch tools', () => {
    expect(publishedTools().map((t) => t.slug).sort()).toEqual([
      'image-compressor', 'image-converter', 'image-resizer', 'percentage-calculator', 'word-counter',
    ]);
  });
  it('resolves related tools', () => {
    expect(relatedTools(getTool('image-compressor')!).map((t) => t.slug)).toEqual(['image-resizer', 'image-converter']);
  });
  it('searches by name and category, ignoring case', () => {
    expect(searchTools('RESIZ').map((t) => t.slug)).toEqual(['image-resizer']);
    expect(searchTools('image').length).toBe(3);
    expect(searchTools('calculator').map((t) => t.slug)).toEqual(['percentage-calculator']);
    expect(searchTools('zzzz')).toEqual([]);
    expect(searchTools('').length).toBe(5);
  });
});
