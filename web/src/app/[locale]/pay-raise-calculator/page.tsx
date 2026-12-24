import { PayRaiseCalculator } from '@/components/PayTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('pay-raise-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="pay-raise-calculator" locale={locale}>
      <PayRaiseCalculator />
    </ToolPage>
  );
}
