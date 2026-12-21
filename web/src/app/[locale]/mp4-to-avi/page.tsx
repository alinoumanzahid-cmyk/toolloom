import { VideoConverter } from '@/components/VideoTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('mp4-to-avi');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="mp4-to-avi" locale={locale}>
      <VideoConverter kind="MP4" accept=".mp4,video/mp4,.m4v" exts={[".mp4", ".m4v"]} to="avi" engine="ffmpeg" />
    </ToolPage>
  );
}
