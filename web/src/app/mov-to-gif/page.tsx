import { VideoGifMaker } from '@/components/VideoTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('mov-to-gif');

export default function Page() {
  return (
    <ToolPage slug="mov-to-gif">
      <VideoGifMaker kind="MOV" accept=".mov,video/quicktime" exts={[".mov"]} />
    </ToolPage>
  );
}
