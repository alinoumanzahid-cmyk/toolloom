import { TimestampConverter } from '@/components/TimestampConverter';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('unix-timestamp-converter');

export default function Page() {
  return (
    <ToolPage slug="unix-timestamp-converter">
      <TimestampConverter />
    </ToolPage>
  );
}
