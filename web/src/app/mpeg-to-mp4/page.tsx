import { VideoConverter } from '@/components/VideoTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('mpeg-to-mp4');

export default function Page() {
  return (
    <ToolPage slug="mpeg-to-mp4">
      <VideoConverter kind="MPEG" accept=".mpeg,.mpg,video/mpeg" exts={[".mpeg", ".mpg"]} to="mp4" engine="ffmpeg" />
    </ToolPage>
  );
}
