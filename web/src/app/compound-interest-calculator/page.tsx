import { CompoundCalculator } from '@/components/CompoundCalculator';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('compound-interest-calculator');

export default function Page() {
  return (
    <ToolPage slug="compound-interest-calculator">
      <CompoundCalculator />
    </ToolPage>
  );
}
