import { CurrencyConverter } from '@/components/CurrencyConverter';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('currency-converter');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="currency-converter" locale={locale}>
      <CurrencyConverter />
    </ToolPage>
  );
}
