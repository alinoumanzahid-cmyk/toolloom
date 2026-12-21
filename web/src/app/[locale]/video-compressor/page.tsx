import { VideoCompressor } from '@/components/VideoExtras';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('video-compressor');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="video-compressor" locale={locale}>
      <VideoCompressor />
    </ToolPage>
  );
}
