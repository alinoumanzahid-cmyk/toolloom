import { describe, it, expect } from 'vitest';
import { getTool, publishedTools, relatedTools, searchTools } from '@/lib/tools';

describe('tool registry', () => {
  it('has the two launch tools', () => {
    expect(publishedTools().map((t) => t.slug).sort()).toEqual(['image-compressor', 'image-resizer']);
  });
  it('resolves related tools', () => {
    expect(relatedTools(getTool('image-compressor')!).map((t) => t.slug)).toEqual(['image-resizer']);
  });
  it('searches by name and category, ignoring case', () => {
    expect(searchTools('RESIZ').map((t) => t.slug)).toEqual(['image-resizer']);
    expect(searchTools('image').length).toBe(2);
    expect(searchTools('zzzz')).toEqual([]);
    expect(searchTools('').length).toBe(2);
  });
});
