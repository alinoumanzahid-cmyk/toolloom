import { PlanningTools } from '@/components/PlanningTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('roth-ira-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="roth-ira-calculator" locale={locale}>
      <PlanningTools variant="roth" />
    </ToolPage>
  );
}
