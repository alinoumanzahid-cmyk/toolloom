import { BmiCalculator } from '@/components/BmiCalculator';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('bmi-calculator');

export default function Page() {
  return (
    <ToolPage slug="bmi-calculator">
      <BmiCalculator />
    </ToolPage>
  );
}
