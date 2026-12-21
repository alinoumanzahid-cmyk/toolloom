import { JsonFormatter } from '@/components/DevTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('json-formatter');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="json-formatter" locale={locale}>
      <JsonFormatter />
    </ToolPage>
  );
}
