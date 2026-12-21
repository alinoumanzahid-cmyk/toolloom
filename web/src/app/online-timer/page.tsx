import { OnlineTimer } from '@/components/ClockTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('online-timer');

export default function Page() {
  return (
    <ToolPage slug="online-timer">
      <OnlineTimer />
    </ToolPage>
  );
}
