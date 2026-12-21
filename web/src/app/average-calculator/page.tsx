import { AverageCalculator } from '@/components/MathCalculators';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('average-calculator');

export default function Page() {
  return (
    <ToolPage slug="average-calculator">
      <AverageCalculator />
    </ToolPage>
  );
}
