import { TimeZoneConverter } from '@/components/TimeZoneConverter';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('time-zone-converter');

export default function Page() {
  return (
    <ToolPage slug="time-zone-converter">
      <TimeZoneConverter />
    </ToolPage>
  );
}
