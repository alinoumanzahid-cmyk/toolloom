import { MarkupCalculator } from '@/components/MathCalculators';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('markup-calculator');

export default function Page() {
  return (
    <ToolPage slug="markup-calculator">
      <MarkupCalculator />
    </ToolPage>
  );
}
