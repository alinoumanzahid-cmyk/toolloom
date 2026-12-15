import { LoanCalculator } from '@/components/LoanCalculator';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('loan-emi-calculator');

export default function Page() {
  return (
    <ToolPage slug="loan-emi-calculator">
      <LoanCalculator />
    </ToolPage>
  );
}
