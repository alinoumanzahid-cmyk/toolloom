import { ShopifyProfitCalculator } from '@/components/SellerCalcs';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('shopify-profit-calculator');

export default function Page() {
  return (
    <ToolPage slug="shopify-profit-calculator">
      <ShopifyProfitCalculator />
    </ToolPage>
  );
}
