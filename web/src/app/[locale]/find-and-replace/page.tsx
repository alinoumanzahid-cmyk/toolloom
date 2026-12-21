import { FindAndReplace } from '@/components/TextTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('find-and-replace');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="find-and-replace" locale={locale}>
      <FindAndReplace />
    </ToolPage>
  );
}
