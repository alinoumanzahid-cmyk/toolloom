import { VideoConverter } from '@/components/VideoTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('webm-to-mp4');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="webm-to-mp4" locale={locale}>
      <VideoConverter kind="WebM" accept=".webm,video/webm" exts={[".webm"]} to="mp4" />
    </ToolPage>
  );
}
