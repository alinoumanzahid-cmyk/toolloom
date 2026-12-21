import { AudioExtractor } from '@/components/VideoExtras';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('mp4-to-mp3');

export default function Page() {
  return (
    <ToolPage slug="mp4-to-mp3">
      <AudioExtractor />
    </ToolPage>
  );
}
