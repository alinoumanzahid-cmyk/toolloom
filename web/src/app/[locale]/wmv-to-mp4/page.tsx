import { VideoConverter } from '@/components/VideoTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('wmv-to-mp4');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="wmv-to-mp4" locale={locale}>
      <VideoConverter kind="WMV" accept=".wmv,video/x-ms-wmv" exts={[".wmv"]} to="mp4" engine="ffmpeg" />
    </ToolPage>
  );
}
