import { ImageConverter } from '@/components/image/ImageConverter';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('image-converter');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="image-converter" locale={locale}>
      <ImageConverter />
    </ToolPage>
  );
}
