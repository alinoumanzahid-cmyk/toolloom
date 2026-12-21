import { VideoGifMaker } from '@/components/VideoTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('mov-to-gif');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="mov-to-gif" locale={locale}>
      <VideoGifMaker kind="MOV" accept=".mov,video/quicktime" exts={[".mov"]} />
    </ToolPage>
  );
}
