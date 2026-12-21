import { PaceCalculator } from '@/components/MathCalculators';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('pace-calculator');

export default function Page() {
  return (
    <ToolPage slug="pace-calculator">
      <PaceCalculator />
    </ToolPage>
  );
}
