import { RoasCalculator } from '@/components/RoasCalculator';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('roas-calculator');

export default function Page() {
  return (
    <ToolPage slug="roas-calculator">
      <RoasCalculator />
    </ToolPage>
  );
}
