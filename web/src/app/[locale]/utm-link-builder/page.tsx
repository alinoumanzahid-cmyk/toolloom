import { UtmLinkBuilder } from '@/components/GenTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('utm-link-builder');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="utm-link-builder" locale={locale}>
      <UtmLinkBuilder />
    </ToolPage>
  );
}
