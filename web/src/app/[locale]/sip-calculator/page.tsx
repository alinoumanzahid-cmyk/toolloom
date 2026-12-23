import { GrowthTools } from '@/components/GrowthTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('sip-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="sip-calculator" locale={locale}>
      <GrowthTools variant="sip" />
    </ToolPage>
  );
}
