import { JpgToPng } from '@/components/image/ConverterPages';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('jpg-to-png');

export default function Page() {
  return (
    <ToolPage slug="jpg-to-png">
      <JpgToPng />
    </ToolPage>
  );
}
