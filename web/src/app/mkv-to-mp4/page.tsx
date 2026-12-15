import { VideoConverter } from '@/components/VideoTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('mkv-to-mp4');

export default function Page() {
  return (
    <ToolPage slug="mkv-to-mp4">
      <VideoConverter kind="MKV" accept=".mkv,video/x-matroska" exts={[".mkv"]} to="mp4" />
    </ToolPage>
  );
}
