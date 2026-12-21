import { NumberToWords } from '@/components/TextConverters';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('number-to-words');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="number-to-words" locale={locale}>
      <NumberToWords />
    </ToolPage>
  );
}
