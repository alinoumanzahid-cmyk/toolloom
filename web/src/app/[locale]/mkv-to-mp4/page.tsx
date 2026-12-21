import { VideoConverter } from '@/components/VideoTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('mkv-to-mp4');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="mkv-to-mp4" locale={locale}>
      <VideoConverter kind="MKV" accept=".mkv,video/x-matroska" exts={[".mkv"]} to="mp4" />
    </ToolPage>
  );
}
