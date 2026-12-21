import { PdfCompressor } from '@/components/PdfCompressor';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('pdf-compressor');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="pdf-compressor" locale={locale}>
      <PdfCompressor />
    </ToolPage>
  );
}
