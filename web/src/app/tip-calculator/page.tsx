import { TipCalculator } from '@/components/TipCalculator';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('tip-calculator');

export default function Page() {
  return (
    <ToolPage slug="tip-calculator">
      <TipCalculator />
    </ToolPage>
  );
}
