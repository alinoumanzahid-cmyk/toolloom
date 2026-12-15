import { BreakEvenCalculator } from '@/components/SellerCalcs';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('break-even-calculator');

export default function Page() {
  return (
    <ToolPage slug="break-even-calculator">
      <BreakEvenCalculator />
    </ToolPage>
  );
}
