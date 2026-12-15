import { AgeCalculator } from '@/components/AgeCalculator';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('age-calculator');

export default function Page() {
  return (
    <ToolPage slug="age-calculator">
      <AgeCalculator />
    </ToolPage>
  );
}
