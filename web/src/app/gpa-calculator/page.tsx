import { GpaCalculator } from '@/components/GpaCalculator';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('gpa-calculator');

export default function Page() {
  return (
    <ToolPage slug="gpa-calculator">
      <GpaCalculator />
    </ToolPage>
  );
}
