import { ImageCompressor } from '@/components/image/ImageCompressor';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('image-compressor');

export default function Page() {
  return (
    <ToolPage slug="image-compressor">
      <ImageCompressor />
    </ToolPage>
  );
}
