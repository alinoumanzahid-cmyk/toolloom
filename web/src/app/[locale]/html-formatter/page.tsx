import { HtmlFormatter } from '@/components/DevTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('html-formatter');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="html-formatter" locale={locale}>
      <HtmlFormatter />
    </ToolPage>
  );
}
