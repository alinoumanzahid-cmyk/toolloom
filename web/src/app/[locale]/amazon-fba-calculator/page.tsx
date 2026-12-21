import { AmazonFbaCalculator } from '@/components/SellerCalcs';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('amazon-fba-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="amazon-fba-calculator" locale={locale}>
      <AmazonFbaCalculator />
    </ToolPage>
  );
}
