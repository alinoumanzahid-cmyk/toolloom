import { ShippingCostCalculator } from '@/components/SellerCalcs';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('shipping-cost-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="shipping-cost-calculator" locale={locale}>
      <ShippingCostCalculator />
    </ToolPage>
  );
}
