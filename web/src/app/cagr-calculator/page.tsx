import { CagrCalculator } from '@/components/MathCalculators';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('cagr-calculator');

export default function Page() {
  return (
    <ToolPage slug="cagr-calculator">
      <CagrCalculator />
    </ToolPage>
  );
}
