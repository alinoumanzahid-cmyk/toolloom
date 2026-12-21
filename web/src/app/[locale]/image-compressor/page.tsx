import { ImageCompressor } from '@/components/image/ImageCompressor';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('image-compressor');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="image-compressor" locale={locale}>
      <ImageCompressor />
    </ToolPage>
  );
}
