import { PdfWatermark } from '@/components/PdfWatermark';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('pdf-watermark');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="pdf-watermark" locale={locale}>
      <PdfWatermark />
    </ToolPage>
  );
}
