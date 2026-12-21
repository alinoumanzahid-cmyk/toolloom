import { BarcodeGenerator } from '@/components/GenTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('barcode-generator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="barcode-generator" locale={locale}>
      <BarcodeGenerator />
    </ToolPage>
  );
}
