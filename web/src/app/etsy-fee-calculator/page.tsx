import { EtsyFeeCalculator } from '@/components/SellerCalcs';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('etsy-fee-calculator');

export default function Page() {
  return (
    <ToolPage slug="etsy-fee-calculator">
      <EtsyFeeCalculator />
    </ToolPage>
  );
}
