import { ScaleConverter } from '@/components/MoneyTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('million-to-billion-converter');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="million-to-billion-converter" locale={locale}>
      <ScaleConverter />
    </ToolPage>
  );
}
