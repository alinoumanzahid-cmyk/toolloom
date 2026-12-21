import { VideoCompressor } from '@/components/VideoExtras';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('video-compressor');

export default function Page() {
  return (
    <ToolPage slug="video-compressor">
      <VideoCompressor />
    </ToolPage>
  );
}
