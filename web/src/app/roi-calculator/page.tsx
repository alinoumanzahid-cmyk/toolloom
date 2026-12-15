import { RoiCalculator } from '@/components/RoiCalculator';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('roi-calculator');

export default function Page() {
  return (
    <ToolPage slug="roi-calculator">
      <RoiCalculator />
    </ToolPage>
  );
}
