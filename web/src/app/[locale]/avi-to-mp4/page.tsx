import { VideoConverter } from '@/components/VideoTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('avi-to-mp4');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="avi-to-mp4" locale={locale}>
      <VideoConverter kind="AVI" accept=".avi,video/x-msvideo" exts={[".avi"]} to="mp4" engine="ffmpeg" />
    </ToolPage>
  );
}
