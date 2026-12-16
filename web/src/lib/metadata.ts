import type { Metadata } from 'next';
import { SITE_NAME } from './site';
import { getTool } from './tools';

export function toolMetadata(slug: string): Metadata {
  const t = getTool(slug);
  if (!t) return {};
  return {
    title: t.title,
    description: t.description,
    alternates: { canonical: `/${t.slug}` },
    openGraph: { type: 'website', title: t.title, description: t.description, url: `/${t.slug}`, siteName: SITE_NAME, images: ['/opengraph-image'] },
    twitter: { card: 'summary_large_image', title: t.title, description: t.description, images: ['/opengraph-image'] },
  };
}
