import { VideoConverter } from '@/components/VideoTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('mov-to-mp4');

export default function Page() {
  return (
    <ToolPage slug="mov-to-mp4">
      <VideoConverter kind="MOV" accept=".mov,video/quicktime" exts={[".mov"]} to="mp4" />
    </ToolPage>
  );
}
