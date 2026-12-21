import { QrCodeGenerator } from '@/components/QrCodeGenerator';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('qr-code-generator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="qr-code-generator" locale={locale}>
      <QrCodeGenerator />
    </ToolPage>
  );
}
