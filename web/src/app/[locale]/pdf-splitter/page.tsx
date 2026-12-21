import { PdfSplitter } from '@/components/PdfSplitter';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('pdf-splitter');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="pdf-splitter" locale={locale}>
      <PdfSplitter />
    </ToolPage>
  );
}
