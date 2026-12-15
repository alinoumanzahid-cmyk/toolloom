import { PasswordGenerator } from '@/components/PasswordGenerator';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('password-generator');

export default function Page() {
  return (
    <ToolPage slug="password-generator">
      <PasswordGenerator />
    </ToolPage>
  );
}
