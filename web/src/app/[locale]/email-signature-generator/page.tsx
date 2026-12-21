import { EmailSignatureGenerator } from '@/components/GenTools';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('email-signature-generator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="email-signature-generator" locale={locale}>
      <EmailSignatureGenerator />
    </ToolPage>
  );
}
