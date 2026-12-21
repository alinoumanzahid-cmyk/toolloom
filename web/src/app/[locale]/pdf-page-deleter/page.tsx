import { PdfPageDeleter } from '@/components/PdfPresets';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('pdf-page-deleter');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="pdf-page-deleter" locale={locale}>
      <PdfPageDeleter />
    </ToolPage>
  );
}
