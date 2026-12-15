import { VideoConverter } from '@/components/VideoTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('3gp-to-mp4');

export default function Page() {
  return (
    <ToolPage slug="3gp-to-mp4">
      <VideoConverter kind="3GP" accept=".3gp,.3g2,video/3gpp" exts={[".3gp", ".3g2"]} to="mp4" />
    </ToolPage>
  );
}
