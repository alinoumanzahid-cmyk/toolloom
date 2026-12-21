import { CsvToJson } from '@/components/DataConverters';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('csv-to-json');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="csv-to-json" locale={locale}>
      <CsvToJson />
    </ToolPage>
  );
}
