import { expect, test } from 'vitest';
import { LOCALE_CODES } from '@/i18n/config';
import { categorySections } from '@/lib/category-sections';
import { navGroups } from '@/lib/nav';

test('every published tool is assigned to one named section across all locales', () => {
  for (const locale of LOCALE_CODES) {
    for (const group of navGroups(locale)) {
      const sections = categorySections(group, locale);
      expect(sections.length, group.category).toBeGreaterThan(1);
      expect(sections.every(section => section.label && section.id !== 'other'), group.category).toBe(true);
      expect(sections.flatMap(section => section.tools.map(tool => tool.slug)).sort()).toEqual(group.tools.map(tool => tool.slug).sort());
    }
  }
});
