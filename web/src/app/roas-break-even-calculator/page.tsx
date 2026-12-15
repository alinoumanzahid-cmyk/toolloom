import { RoasBreakEvenCalculator } from '@/components/SellerCalcs';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('roas-break-even-calculator');

export default function Page() {
  return (
    <ToolPage slug="roas-break-even-calculator">
      <RoasBreakEvenCalculator />
    </ToolPage>
  );
}
