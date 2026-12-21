import { PasswordStrength } from '@/components/PasswordStrength';
import { ToolPage } from '@/components/ToolPage';
import type { LocaleParams } from '@/i18n/seo';
import { toolMetadata } from '@/lib/metadata';

export const generateMetadata = toolMetadata('password-strength-checker');

export default async function Page({ params }: LocaleParams) {
  const { locale } = await params;
  return (
    <ToolPage slug="password-strength-checker" locale={locale}>
      <PasswordStrength />
    </ToolPage>
  );
}
