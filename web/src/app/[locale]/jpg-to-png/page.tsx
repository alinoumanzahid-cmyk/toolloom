import { JpgToPng } from '@/components/image/ConverterPages';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('jpg-to-png');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="jpg-to-png" locale={locale}>
      <JpgToPng />
    </ToolPage>
  );
}
