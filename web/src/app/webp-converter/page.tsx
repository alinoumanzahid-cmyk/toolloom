import { WebpConverter } from '@/components/image/ConverterPages';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('webp-converter');

export default function Page() {
  return (
    <ToolPage slug="webp-converter">
      <WebpConverter />
    </ToolPage>
  );
}
