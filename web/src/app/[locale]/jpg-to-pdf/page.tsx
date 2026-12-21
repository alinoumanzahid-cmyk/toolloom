import { JpgToPdf } from '@/components/PdfPresets';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('jpg-to-pdf');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="jpg-to-pdf" locale={locale}>
      <JpgToPdf />
    </ToolPage>
  );
}
