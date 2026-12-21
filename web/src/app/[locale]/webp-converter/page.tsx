import { WebpConverter } from '@/components/image/ConverterPages';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('webp-converter');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="webp-converter" locale={locale}>
      <WebpConverter />
    </ToolPage>
  );
}
