import { DueDateCalculator } from '@/components/DueDateCalculator';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('due-date-calculator');

export default function Page() {
  return (
    <ToolPage slug="due-date-calculator">
      <DueDateCalculator />
    </ToolPage>
  );
}
