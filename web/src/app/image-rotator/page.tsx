import { ImageRotator } from '@/components/image/ImageRotator';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('image-rotator');

export default function Page() {
  return (
    <ToolPage slug="image-rotator">
      <ImageRotator />
    </ToolPage>
  );
}
