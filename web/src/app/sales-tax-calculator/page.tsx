import { SalesTaxCalculator } from '@/components/SellerCalcs';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('sales-tax-calculator');

export default function Page() {
  return (
    <ToolPage slug="sales-tax-calculator">
      <SalesTaxCalculator />
    </ToolPage>
  );
}
