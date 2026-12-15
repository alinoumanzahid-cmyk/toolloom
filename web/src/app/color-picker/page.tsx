import { ColorPicker } from '@/components/image/ColorPicker';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('color-picker');

export default function Page() {
  return (
    <ToolPage slug="color-picker">
      <ColorPicker />
    </ToolPage>
  );
}
