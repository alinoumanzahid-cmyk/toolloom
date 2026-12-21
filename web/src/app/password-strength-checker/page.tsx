import { PasswordStrength } from '@/components/PasswordStrength';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('password-strength-checker');

export default function Page() {
  return (
    <ToolPage slug="password-strength-checker">
      <PasswordStrength />
    </ToolPage>
  );
}
