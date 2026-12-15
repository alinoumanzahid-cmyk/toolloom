import { DateDifference } from '@/components/DateDifference';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('date-difference-calculator');

export default function Page() {
  return (
    <ToolPage slug="date-difference-calculator">
      <DateDifference />
    </ToolPage>
  );
}
