import { JsonToCsv } from '@/components/DataConverters';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('json-to-csv');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="json-to-csv" locale={locale}>
      <JsonToCsv />
    </ToolPage>
  );
}
