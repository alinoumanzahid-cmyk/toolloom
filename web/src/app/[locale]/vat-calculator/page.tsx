import { VatCalculator } from '@/components/SellerCalcs';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('vat-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="vat-calculator" locale={locale}>
      <VatCalculator />
    </ToolPage>
  );
}
