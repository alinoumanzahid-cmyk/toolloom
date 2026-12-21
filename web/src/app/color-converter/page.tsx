import { ColorConverter } from '@/components/ColorConverter';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('color-converter');

export default function Page() {
  return (
    <ToolPage slug="color-converter">
      <ColorConverter />
    </ToolPage>
  );
}
