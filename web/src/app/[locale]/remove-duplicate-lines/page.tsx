import { RemoveDuplicateLines } from '@/components/TextTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('remove-duplicate-lines');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="remove-duplicate-lines" locale={locale}>
      <RemoveDuplicateLines />
    </ToolPage>
  );
}
