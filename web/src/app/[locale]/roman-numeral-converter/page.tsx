import { RomanNumerals } from '@/components/TextConverters';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('roman-numeral-converter');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="roman-numeral-converter" locale={locale}>
      <RomanNumerals />
    </ToolPage>
  );
}
