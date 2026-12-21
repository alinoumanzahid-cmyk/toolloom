import { PickerWheel } from '@/components/PickerWheel';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('random-picker-wheel');

export default function Page() {
  return (
    <ToolPage slug="random-picker-wheel">
      <PickerWheel />
    </ToolPage>
  );
}
