import { ImageToBase64 } from '@/components/image/ImageToBase64';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('image-to-base64');

export default function Page() {
  return (
    <ToolPage slug="image-to-base64">
      <ImageToBase64 />
    </ToolPage>
  );
}
