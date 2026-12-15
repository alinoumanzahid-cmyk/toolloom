import { FuelCostCalculator } from '@/components/FuelCostCalculator';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('fuel-cost-calculator');

export default function Page() {
  return (
    <ToolPage slug="fuel-cost-calculator">
      <FuelCostCalculator />
    </ToolPage>
  );
}
