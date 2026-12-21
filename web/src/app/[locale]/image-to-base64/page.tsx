import { ImageToBase64 } from '@/components/image/ImageToBase64';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('image-to-base64');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="image-to-base64" locale={locale}>
      <ImageToBase64 />
    </ToolPage>
  );
}
