import { FinanceTools } from '@/components/FinanceTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('irr-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="irr-calculator" locale={locale}>
      <FinanceTools variant="irr" />
    </ToolPage>
  );
}
