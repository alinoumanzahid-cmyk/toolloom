import { TextBinary } from '@/components/TextConverters';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('text-to-binary');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="text-to-binary" locale={locale}>
      <TextBinary />
    </ToolPage>
  );
}
