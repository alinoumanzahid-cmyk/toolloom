import { EbayFeeCalculator } from '@/components/SellerCalcs';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('ebay-fee-calculator');

export default function Page() {
  return (
    <ToolPage slug="ebay-fee-calculator">
      <EbayFeeCalculator />
    </ToolPage>
  );
}
