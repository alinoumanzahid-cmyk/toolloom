import { VideoConverter } from '@/components/VideoTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('mp4-to-webm');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="mp4-to-webm" locale={locale}>
      <VideoConverter kind="MP4" accept=".mp4,video/mp4,.m4v" exts={[".mp4", ".m4v"]} to="webm" />
    </ToolPage>
  );
}
