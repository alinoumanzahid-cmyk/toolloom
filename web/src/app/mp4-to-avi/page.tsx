import { VideoConverter } from '@/components/VideoTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('mp4-to-avi');

export default function Page() {
  return (
    <ToolPage slug="mp4-to-avi">
      <VideoConverter kind="MP4" accept=".mp4,video/mp4,.m4v" exts={[".mp4", ".m4v"]} to="avi" engine="ffmpeg" />
    </ToolPage>
  );
}
