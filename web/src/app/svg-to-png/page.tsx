import { SvgToPng } from '@/components/image/SvgToPng';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('svg-to-png');

export default function Page() {
  return (
    <ToolPage slug="svg-to-png">
      <SvgToPng />
    </ToolPage>
  );
}
