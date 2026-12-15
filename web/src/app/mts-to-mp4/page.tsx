import { VideoConverter } from '@/components/VideoTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('mts-to-mp4');

export default function Page() {
  return (
    <ToolPage slug="mts-to-mp4">
      <VideoConverter kind="MTS" accept=".mts,.m2ts,.ts,video/mp2t" exts={[".mts", ".m2ts", ".ts"]} to="mp4" />
    </ToolPage>
  );
}
