import { PdfRotator } from '@/components/PdfRotator';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('pdf-rotator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="pdf-rotator" locale={locale}>
      <PdfRotator />
    </ToolPage>
  );
}
