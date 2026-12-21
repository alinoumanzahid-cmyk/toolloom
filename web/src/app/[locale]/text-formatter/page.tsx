import { TextFormatter } from '@/components/TextFormatter';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('text-formatter');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="text-formatter" locale={locale}>
      <TextFormatter />
    </ToolPage>
  );
}
