import { notFound } from 'next/navigation';
import { ToolPage } from '@/components/ToolPage';
import { UrlShortener } from '@/components/UrlShortener';
import { getTool } from '@/lib/tools';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('url-shortener');

// Hidden (404) until the spec is set to "published", which is done once storage is connected.
export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  if (!getTool('url-shortener')) notFound();
  return (
    <ToolPage slug="url-shortener" locale={locale}>
      <UrlShortener />
    </ToolPage>
  );
}
