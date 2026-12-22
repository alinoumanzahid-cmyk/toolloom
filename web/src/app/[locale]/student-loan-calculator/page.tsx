import { LoanTools } from '@/components/LoanTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('student-loan-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="student-loan-calculator" locale={locale}>
      <LoanTools variant="student" />
    </ToolPage>
  );
}
