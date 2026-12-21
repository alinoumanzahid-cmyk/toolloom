import { ImageToText } from '@/components/image/ImageToText';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('image-to-text');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="image-to-text" locale={locale}>
      <ImageToText />
    </ToolPage>
  );
}
