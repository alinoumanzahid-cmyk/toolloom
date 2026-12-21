import { ImageRotator } from '@/components/image/ImageRotator';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('image-rotator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="image-rotator" locale={locale}>
      <ImageRotator />
    </ToolPage>
  );
}
