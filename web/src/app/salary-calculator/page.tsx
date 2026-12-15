import { SalaryCalculator } from '@/components/SalaryCalculator';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('salary-calculator');

export default function Page() {
  return (
    <ToolPage slug="salary-calculator">
      <SalaryCalculator />
    </ToolPage>
  );
}
