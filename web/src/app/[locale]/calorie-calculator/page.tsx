import { CalorieCalculator } from '@/components/CalorieCalculator';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('calorie-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="calorie-calculator" locale={locale}>
      <CalorieCalculator />
    </ToolPage>
  );
}
