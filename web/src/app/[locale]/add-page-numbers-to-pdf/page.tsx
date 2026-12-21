import { PdfPageNumbers } from '@/components/PdfPageNumbers';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('add-page-numbers-to-pdf');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="add-page-numbers-to-pdf" locale={locale}>
      <PdfPageNumbers />
    </ToolPage>
  );
}
