import { VideoConverter } from '@/components/VideoTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('mkv-to-avi');

export default function Page() {
  return (
    <ToolPage slug="mkv-to-avi">
      <VideoConverter kind="MKV" accept=".mkv,video/x-matroska" exts={[".mkv"]} to="avi" engine="ffmpeg" />
    </ToolPage>
  );
}
