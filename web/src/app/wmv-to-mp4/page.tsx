import { VideoConverter } from '@/components/VideoTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('wmv-to-mp4');

export default function Page() {
  return (
    <ToolPage slug="wmv-to-mp4">
      <VideoConverter kind="WMV" accept=".wmv,video/x-ms-wmv" exts={[".wmv"]} to="mp4" engine="ffmpeg" />
    </ToolPage>
  );
}
