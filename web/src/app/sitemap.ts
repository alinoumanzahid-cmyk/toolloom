import type { MetadataRoute } from 'next';
import lastmod from '@/generated/lastmod.json';
import { ENGLISH_ONLY, LOCALE_CODES, localeHref } from '@/i18n/config';
import { alternates } from '@/i18n/seo';
import { navGroups } from '@/lib/nav';
import { SITE_URL } from '@/lib/site';
import { publishedTools } from '@/lib/tools';

type Entry = MetadataRoute.Sitemap[number];

/** One entry per language for a page, each listing all the other languages as alternates. */
const everyLanguage = (path: string, changeFrequency: Entry['changeFrequency'], priority: number): Entry[] => {
  const languages = Object.fromEntries(Object.entries(alternates(path, 'en').languages).map(([k, v]) => [k, `${SITE_URL}${v === '' ? '/' : v}`]));
  const lastModified = (lastmod as Record<string, { date: string }>)[path.slice(1)]?.date;
  return LOCALE_CODES.map((l) => ({ url: `${SITE_URL}${localeHref(l, path)}`, lastModified, changeFrequency, priority, alternates: { languages } }));
};

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...everyLanguage('/', 'weekly', 1),
    ...publishedTools().flatMap((t) => everyLanguage(`/${t.slug}`, 'monthly', 0.8)),
    ...navGroups().flatMap((g) => everyLanguage(`/tools/${g.category}`, 'monthly', 0.6)),
    ...ENGLISH_ONLY.map((p) => ({ url: `${SITE_URL}/${p}`, changeFrequency: 'yearly' as const, priority: 0.3 })),
  ];
}
