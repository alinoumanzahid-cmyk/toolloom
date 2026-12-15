import { VideoConverter } from '@/components/VideoTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('webm-to-mp4');

export default function Page() {
  return (
    <ToolPage slug="webm-to-mp4">
      <VideoConverter kind="WebM" accept=".webm,video/webm" exts={[".webm"]} to="mp4" />
    </ToolPage>
  );
}
