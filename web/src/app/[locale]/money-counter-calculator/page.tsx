import { MoneyCounter } from '@/components/MoneyTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('money-counter-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="money-counter-calculator" locale={locale}>
      <MoneyCounter />
    </ToolPage>
  );
}
