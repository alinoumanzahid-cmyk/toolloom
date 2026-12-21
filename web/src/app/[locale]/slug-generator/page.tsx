import { SlugGenerator } from '@/components/TextConverters';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('slug-generator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="slug-generator" locale={locale}>
      <SlugGenerator />
    </ToolPage>
  );
}
