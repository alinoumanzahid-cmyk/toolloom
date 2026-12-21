import { PdfToJpg } from '@/components/PdfToJpg';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('pdf-to-jpg');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="pdf-to-jpg" locale={locale}>
      <PdfToJpg />
    </ToolPage>
  );
}
