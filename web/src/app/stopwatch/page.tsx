import { Stopwatch } from '@/components/ClockTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('stopwatch');

export default function Page() {
  return (
    <ToolPage slug="stopwatch">
      <Stopwatch />
    </ToolPage>
  );
}
