import { VideoConverter } from '@/components/VideoTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('3gp-to-mp4');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="3gp-to-mp4" locale={locale}>
      <VideoConverter kind="3GP" accept=".3gp,.3g2,video/3gpp" exts={[".3gp", ".3g2"]} to="mp4" />
    </ToolPage>
  );
}
