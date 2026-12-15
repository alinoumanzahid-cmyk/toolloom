import { VatCalculator } from '@/components/SellerCalcs';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('vat-calculator');

export default function Page() {
  return (
    <ToolPage slug="vat-calculator">
      <VatCalculator />
    </ToolPage>
  );
}
