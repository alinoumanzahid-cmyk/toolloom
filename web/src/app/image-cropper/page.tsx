import { ImageCropper } from '@/components/ImageCropper';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('image-cropper');

export default function Page() {
  return (
    <ToolPage slug="image-cropper">
      <ImageCropper />
    </ToolPage>
  );
}
