import { PngToJpg } from '@/components/image/ConverterPages';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('png-to-jpg');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="png-to-jpg" locale={locale}>
      <PngToJpg />
    </ToolPage>
  );
}
