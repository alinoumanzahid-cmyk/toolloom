import { UnitConverter } from '@/components/UnitConverter';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('unit-converter');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="unit-converter" locale={locale}>
      <UnitConverter />
    </ToolPage>
  );
}
