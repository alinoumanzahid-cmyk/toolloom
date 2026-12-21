import { PdfMerger } from '@/components/PdfMerger';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('pdf-merger');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="pdf-merger" locale={locale}>
      <PdfMerger />
    </ToolPage>
  );
}
