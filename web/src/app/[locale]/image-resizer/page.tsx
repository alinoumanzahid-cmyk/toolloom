import { ImageResizer } from '@/components/image/ImageResizer';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('image-resizer');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="image-resizer" locale={locale}>
      <ImageResizer />
    </ToolPage>
  );
}
