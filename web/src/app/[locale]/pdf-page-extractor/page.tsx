import { PdfPageExtractor } from '@/components/PdfPageExtractor';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('pdf-page-extractor');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="pdf-page-extractor" locale={locale}>
      <PdfPageExtractor />
    </ToolPage>
  );
}
