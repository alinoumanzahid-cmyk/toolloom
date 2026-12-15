import { EmailSignatureGenerator } from '@/components/GenTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('email-signature-generator');

export default function Page() {
  return (
    <ToolPage slug="email-signature-generator">
      <EmailSignatureGenerator />
    </ToolPage>
  );
}
