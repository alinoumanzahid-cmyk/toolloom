import type { Metadata } from 'next';
import { OG_LOCALES } from '@/i18n/config';
import { asLocale, localizeTool } from '@/i18n';
import { alternates, type LocaleParams } from '@/i18n/seo';
import { SITE_NAME } from './site';
import { getTool } from './tools';

export function toolMetadata(slug: string) {
  return async ({ params }: LocaleParams): Promise<Metadata> => {
    const base = getTool(slug);
    if (!base) return {};
    const locale = asLocale((await params).locale);
    const t = localizeTool(base, locale);
    const alt = alternates(`/${t.slug}`, locale);
    return {
      title: t.title,
      description: t.description,
      alternates: alt,
      openGraph: { type: 'website', title: t.title, description: t.description, url: alt.canonical, siteName: SITE_NAME, locale: OG_LOCALES[locale], images: ['/opengraph-image'] },
      twitter: { card: 'summary_large_image', title: t.title, description: t.description, images: ['/opengraph-image'] },
    };
  };
}
