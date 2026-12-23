import { SavingsTools } from '@/components/SavingsTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('savings-goal-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="savings-goal-calculator" locale={locale}>
      <SavingsTools variant="goal" />
    </ToolPage>
  );
}
