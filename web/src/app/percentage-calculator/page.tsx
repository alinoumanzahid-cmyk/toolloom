import { PercentageCalculator } from '@/components/PercentageCalculator';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('percentage-calculator');

export default function Page() {
  return (
    <ToolPage slug="percentage-calculator">
      <PercentageCalculator />
    </ToolPage>
  );
}
