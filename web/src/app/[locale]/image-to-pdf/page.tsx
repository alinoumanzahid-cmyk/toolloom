import { ImageToPdf } from '@/components/ImageToPdf';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('image-to-pdf');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="image-to-pdf" locale={locale}>
      <ImageToPdf />
    </ToolPage>
  );
}
