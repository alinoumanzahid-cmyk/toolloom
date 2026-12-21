import { ImageCropper } from '@/components/ImageCropper';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('image-cropper');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="image-cropper" locale={locale}>
      <ImageCropper />
    </ToolPage>
  );
}
