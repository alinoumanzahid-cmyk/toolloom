import { ImageConverter } from '@/components/image/ImageConverter';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('image-converter');

export default function Page() {
  return (
    <ToolPage slug="image-converter">
      <ImageConverter />
    </ToolPage>
  );
}
