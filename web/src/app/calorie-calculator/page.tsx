import { CalorieCalculator } from '@/components/CalorieCalculator';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('calorie-calculator');

export default function Page() {
  return (
    <ToolPage slug="calorie-calculator">
      <CalorieCalculator />
    </ToolPage>
  );
}
