import { ProfitCalculator } from '@/components/ProfitCalculator';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('profit-margin-calculator');

export default function Page() {
  return (
    <ToolPage slug="profit-margin-calculator">
      <ProfitCalculator />
    </ToolPage>
  );
}
