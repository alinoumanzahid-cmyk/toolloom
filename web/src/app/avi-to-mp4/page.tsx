import { VideoConverter } from '@/components/VideoTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('avi-to-mp4');

export default function Page() {
  return (
    <ToolPage slug="avi-to-mp4">
      <VideoConverter kind="AVI" accept=".avi,video/x-msvideo" exts={[".avi"]} to="mp4" engine="ffmpeg" />
    </ToolPage>
  );
}
