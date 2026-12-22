import { HomeDebtTools } from '@/components/HomeDebtTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('credit-card-payoff-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="credit-card-payoff-calculator" locale={locale}>
      <HomeDebtTools variant="card" />
    </ToolPage>
  );
}
