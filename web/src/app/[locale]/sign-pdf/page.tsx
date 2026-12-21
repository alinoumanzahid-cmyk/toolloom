import { PdfSign } from '@/components/PdfSign';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('sign-pdf');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="sign-pdf" locale={locale}>
      <PdfSign />
    </ToolPage>
  );
}
