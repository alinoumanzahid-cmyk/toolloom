import { PasswordGenerator } from '@/components/PasswordGenerator';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('password-generator');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="password-generator" locale={locale}>
      <PasswordGenerator />
    </ToolPage>
  );
}
