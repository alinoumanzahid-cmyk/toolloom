import { RemoveExtraSpaces } from '@/components/TextTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('remove-extra-spaces');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="remove-extra-spaces" locale={locale}>
      <RemoveExtraSpaces />
    </ToolPage>
  );
}
