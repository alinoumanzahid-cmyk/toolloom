import { GstCalculator } from '@/components/SellerCalcs';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('gst-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="gst-calculator" locale={locale}>
      <GstCalculator />
    </ToolPage>
  );
}
