import { FractionCalculator } from '@/components/MathCalculators';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('fraction-calculator');

export default function Page() {
  return (
    <ToolPage slug="fraction-calculator">
      <FractionCalculator />
    </ToolPage>
  );
}
