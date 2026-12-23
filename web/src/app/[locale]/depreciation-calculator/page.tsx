import { PlanningTools } from '@/components/PlanningTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('depreciation-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="depreciation-calculator" locale={locale}>
      <PlanningTools variant="depreciation" />
    </ToolPage>
  );
}
