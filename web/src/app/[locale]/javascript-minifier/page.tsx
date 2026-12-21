import { JsMinifier } from '@/components/DevTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('javascript-minifier');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="javascript-minifier" locale={locale}>
      <JsMinifier />
    </ToolPage>
  );
}
