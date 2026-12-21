import { SalesTaxCalculator } from '@/components/SellerCalcs';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('sales-tax-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="sales-tax-calculator" locale={locale}>
      <SalesTaxCalculator />
    </ToolPage>
  );
}
