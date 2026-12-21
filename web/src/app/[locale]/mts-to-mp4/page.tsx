import { VideoConverter } from '@/components/VideoTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('mts-to-mp4');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="mts-to-mp4" locale={locale}>
      <VideoConverter kind="MTS" accept=".mts,.m2ts,.ts,video/mp2t" exts={[".mts", ".m2ts", ".ts"]} to="mp4" />
    </ToolPage>
  );
}
