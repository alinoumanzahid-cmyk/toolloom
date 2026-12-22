import { HomeDebtTools } from '@/components/HomeDebtTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('lease-calculator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="lease-calculator" locale={locale}>
      <HomeDebtTools variant="lease" />
    </ToolPage>
  );
}
