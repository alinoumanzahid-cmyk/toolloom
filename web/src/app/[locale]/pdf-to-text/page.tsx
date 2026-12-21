import { PdfToText } from '@/components/PdfToText';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('pdf-to-text');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="pdf-to-text" locale={locale}>
      <PdfToText />
    </ToolPage>
  );
}
