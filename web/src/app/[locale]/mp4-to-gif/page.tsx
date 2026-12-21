import { VideoGifMaker } from '@/components/VideoTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('mp4-to-gif');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="mp4-to-gif" locale={locale}>
      <VideoGifMaker kind="MP4" accept=".mp4,video/mp4,.m4v" exts={[".mp4", ".m4v"]} />
    </ToolPage>
  );
}
