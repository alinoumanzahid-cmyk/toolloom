import { LoanTools } from '@/components/LoanTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('auto-loan-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="auto-loan-calculator" locale={locale}>
      <LoanTools variant="auto" />
    </ToolPage>
  );
}
