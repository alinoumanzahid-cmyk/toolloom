import { TextSorter } from '@/components/TextTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('text-sorter');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="text-sorter" locale={locale}>
      <TextSorter />
    </ToolPage>
  );
}
