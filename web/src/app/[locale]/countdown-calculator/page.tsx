import { CountdownCalculator } from '@/components/CountdownCalculator';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('countdown-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="countdown-calculator" locale={locale}>
      <CountdownCalculator />
    </ToolPage>
  );
}
