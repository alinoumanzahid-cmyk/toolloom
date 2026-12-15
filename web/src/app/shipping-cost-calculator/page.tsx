import { ShippingCostCalculator } from '@/components/SellerCalcs';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('shipping-cost-calculator');

export default function Page() {
  return (
    <ToolPage slug="shipping-cost-calculator">
      <ShippingCostCalculator />
    </ToolPage>
  );
}
