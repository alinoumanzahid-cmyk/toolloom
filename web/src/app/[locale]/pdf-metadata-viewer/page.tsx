import { PdfMetadata } from '@/components/PdfMetadata';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('pdf-metadata-viewer');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="pdf-metadata-viewer" locale={locale}>
      <PdfMetadata />
    </ToolPage>
  );
}
