import { ImageResizer } from '@/components/image/ImageResizer';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('image-resizer');

export default function Page() {
  return (
    <ToolPage slug="image-resizer">
      <ImageResizer />
    </ToolPage>
  );
}
