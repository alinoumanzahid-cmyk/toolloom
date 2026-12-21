import { MortgageCalculator } from '@/components/MortgageCalculator';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('mortgage-calculator');

export default function Page() {
  return (
    <ToolPage slug="mortgage-calculator">
      <MortgageCalculator />
    </ToolPage>
  );
}
