import { FinanceTools } from '@/components/FinanceTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('finance-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="finance-calculator" locale={locale}>
      <FinanceTools variant="finance" />
    </ToolPage>
  );
}
