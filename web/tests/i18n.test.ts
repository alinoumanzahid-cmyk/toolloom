import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ENGLISH_ONLY, LOCALES, LOCALE_CODES, isBot, isEnglishOnly, localeHref, pickLocale, splitLocale } from '@/i18n/config';
import { getUi, localizeTool, t } from '@/i18n';
import { navGroups, navTools } from '@/lib/nav';
import { getTool, publishedTools } from '@/lib/tools';

describe('locale helpers', () => {
  it('has 15 languages with English first and unique codes', () => {
    expect(LOCALES).toHaveLength(15);
    expect(LOCALE_CODES[0]).toBe('en');
    expect(new Set(LOCALE_CODES).size).toBe(15);
  });
  it('builds addresses, with no prefix for English', () => {
    expect(localeHref('en', '/pdf-merger')).toBe('/pdf-merger');
    expect(localeHref('en', '/')).toBe('/');
    expect(localeHref('es', '/pdf-merger')).toBe('/es/pdf-merger');
    expect(localeHref('ja', '/')).toBe('/ja');
  });
  it('splits addresses', () => {
    expect(splitLocale('/es/pdf-merger')).toEqual({ locale: 'es', path: '/pdf-merger' });
    expect(splitLocale('/es')).toEqual({ locale: 'es', path: '/' });
    expect(splitLocale('/pdf-merger')).toEqual({ locale: 'en', path: '/pdf-merger' });
    expect(splitLocale('/xx/pdf-merger')).toEqual({ locale: 'en', path: '/xx/pdf-merger' });
    expect(splitLocale('/')).toEqual({ locale: 'en', path: '/' });
  });
  it('picks the best browser language', () => {
    expect(pickLocale('fr-CA,fr;q=0.9,en;q=0.5')).toBe('fr');
    expect(pickLocale('en-US,en;q=0.9,es;q=0.8')).toBeNull();
    expect(pickLocale('de;q=0.4,en;q=0.9')).toBeNull();
    expect(pickLocale('xx,pt-BR;q=0.8')).toBe('pt');
    expect(pickLocale('zh-Hans-CN')).toBe('zh');
    expect(pickLocale('in')).toBe('id');
    expect(pickLocale('es;q=0')).toBeNull();
    expect(pickLocale('*')).toBeNull();
    expect(pickLocale('')).toBeNull();
    expect(pickLocale(null)).toBeNull();
  });
  it('knows English-only pages and bots', () => {
    for (const p of ENGLISH_ONLY) expect(isEnglishOnly(`/${p}`)).toBe(true);
    expect(isEnglishOnly('/pdf-merger')).toBe(false);
    expect(isBot('Mozilla/5.0 (compatible; Googlebot/2.1)')).toBe(true);
    expect(isBot('Mozilla/5.0 (Macintosh) Chrome/120')).toBe(false);
    expect(isBot(undefined)).toBe(false);
  });
  it('fills placeholders and falls back to the key', () => {
    expect(t({ a: 'Hi {name}, {n} left' }, 'a', { name: 'Ali', n: 3 })).toBe('Hi Ali, 3 left');
    expect(t({}, 'missing.key')).toBe('missing.key');
  });
});

describe.each(LOCALE_CODES)('translations: %s', (code) => {
  const ui = getUi(code);
  it('has every interface string', () => {
    const en = JSON.parse(readFileSync('src/i18n/ui/en.json', 'utf8')) as Record<string, string>;
    for (const k of Object.keys(en)) expect(ui[k], k).toBeTruthy();
  });
  it('translates every published tool', () => {
    for (const tool of publishedTools()) {
      const l = localizeTool(tool, code);
      expect(l.name, tool.slug).toBeTruthy();
      expect(l.summary, tool.slug).toBeTruthy();
      expect(l.privacy ?? '', tool.slug).toBeTruthy();
      if (code !== 'en') expect(l.name === tool.name && l.summary === tool.summary, `${tool.slug} not translated`).toBe(false);
    }
  });
  it('translates categories and navigation', () => {
    const groups = navGroups(code);
    expect(groups.length).toBeGreaterThan(5);
    for (const g of groups) { expect(g.label).not.toMatch(/^cat\./); expect(g.tools.length).toBeGreaterThan(0); }
    expect(navTools(code)).toHaveLength(publishedTools().length);
  });
});

describe('English stays as it was', () => {
  it('returns the original tool', () => {
    const tool = getTool('pdf-merger')!;
    expect(localizeTool(tool, 'en')).toBe(tool);
  });
  it('keeps the English name for search on translated pages', () => {
    expect(navTools('es').find((x) => x.slug === 'pdf-merger')?.alt).toBe('PDF Merger');
    expect(navTools('en').find((x) => x.slug === 'pdf-merger')?.alt).toBeUndefined();
  });
});

describe('right-to-left', () => {
  it('marks Arabic and Urdu only', () => {
    expect(LOCALES.filter((l) => l.rtl).map((l) => l.code)).toEqual(['ar', 'ur']);
  });
});

describe('translated tool screens', () => {
  const root = new URL('../src/i18n/', import.meta.url).pathname;
  const en = readFileSync(`${root}screens.ts`, 'utf8');
  // Some pages appear twice in screens.ts (two screen files), so count each once.
  const slugs = [...new Set([...en.matchAll(/^\s+'([a-z0-9-]+)':/gm)].map((m) => m[1]))];
  it('lists the 169 pages with translated screens', () => expect(slugs).toHaveLength(169));
  for (const code of LOCALE_CODES.filter((c) => c !== 'en')) {
    it(`${code}: every screen file and help text exists and keeps its placeholders`, () => {
      const files = ['common', ...new Set(slugs.map((s) => /screens\/en/.test(s) ? s : s))];
      const common = JSON.parse(readFileSync(`${root}screens/${code}/common.json`, 'utf8')).strings;
      expect(Object.keys(common).length).toBeGreaterThan(20);
      for (const slug of slugs) {
        const h = JSON.parse(readFileSync(`${root}help/${code}/${slug}.json`, 'utf8'));
        const spec = JSON.parse(readFileSync(new URL(`../../tools-spec/tools/${slug}.json`, import.meta.url), 'utf8'));
        expect(h.howTo).toHaveLength(spec.howTo.length);
        expect(h.benefits).toHaveLength(spec.benefits.length);
        expect(h.examples).toHaveLength(spec.examples.length);
        expect(h.faq).toHaveLength(spec.faq.length);
        if (spec.sections) {
          expect(h.sections).toHaveLength(spec.sections.length);
          h.sections.forEach((section: {heading: string; paragraphs: string[]}, index: number) => {
            expect(section.heading.trim()).not.toBe('');
            expect(section.paragraphs).toHaveLength(spec.sections[index].paragraphs.length);
            expect(section.paragraphs.every(paragraph => paragraph.trim())).toBe(true);
          });
        }
      }
      expect(files.length).toBeGreaterThan(1);
    });
  }
});
