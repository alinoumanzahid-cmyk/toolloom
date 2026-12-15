import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';
import { publishedTools } from '@/lib/tools';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: 'weekly', priority: 1 },
    ...publishedTools().map((t) => ({ url: `${SITE_URL}/${t.slug}`, changeFrequency: 'monthly' as const, priority: 0.8 })),
    ...['about', 'contact', 'privacy', 'terms', 'open-source'].map((p) => ({ url: `${SITE_URL}/${p}`, changeFrequency: 'yearly' as const, priority: 0.3 })),
  ];
}
