import { ImageToText } from '@/components/image/ImageToText';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('image-to-text');

export default function Page() {
  return (
    <ToolPage slug="image-to-text">
      <ImageToText />
    </ToolPage>
  );
}
