import { PlanningTools } from '@/components/PlanningTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('cash-back-or-low-interest-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="cash-back-or-low-interest-calculator" locale={locale}>
      <PlanningTools variant="cashback" />
    </ToolPage>
  );
}
