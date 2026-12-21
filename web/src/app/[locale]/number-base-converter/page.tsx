import { NumberBase } from '@/components/MoreConverters';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('number-base-converter');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="number-base-converter" locale={locale}>
      <NumberBase />
    </ToolPage>
  );
}
