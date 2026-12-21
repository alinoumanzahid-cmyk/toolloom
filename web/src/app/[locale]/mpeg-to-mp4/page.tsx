import { VideoConverter } from '@/components/VideoTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('mpeg-to-mp4');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="mpeg-to-mp4" locale={locale}>
      <VideoConverter kind="MPEG" accept=".mpeg,.mpg,video/mpeg" exts={[".mpeg", ".mpg"]} to="mp4" engine="ffmpeg" />
    </ToolPage>
  );
}
