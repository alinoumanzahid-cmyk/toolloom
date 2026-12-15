import { VideoGifMaker } from '@/components/VideoTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('mp4-to-gif');

export default function Page() {
  return (
    <ToolPage slug="mp4-to-gif">
      <VideoGifMaker kind="MP4" accept=".mp4,video/mp4,.m4v" exts={[".mp4", ".m4v"]} />
    </ToolPage>
  );
}
