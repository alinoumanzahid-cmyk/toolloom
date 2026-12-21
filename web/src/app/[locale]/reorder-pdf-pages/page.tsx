import { PdfReorder } from '@/components/PdfReorder';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('reorder-pdf-pages');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="reorder-pdf-pages" locale={locale}>
      <PdfReorder />
    </ToolPage>
  );
}
