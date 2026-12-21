import { AudioExtractor } from '@/components/VideoExtras';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('mp4-to-mp3');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="mp4-to-mp3" locale={locale}>
      <AudioExtractor />
    </ToolPage>
  );
}
