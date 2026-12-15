import { VideoConverter } from '@/components/VideoTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('flv-to-mp4');

export default function Page() {
  return (
    <ToolPage slug="flv-to-mp4">
      <VideoConverter kind="FLV" accept=".flv,video/x-flv" exts={[".flv"]} to="mp4" engine="ffmpeg" />
    </ToolPage>
  );
}
