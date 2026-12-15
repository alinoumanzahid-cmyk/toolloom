import { QrCodeGenerator } from '@/components/QrCodeGenerator';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('qr-code-generator');

export default function Page() {
  return (
    <ToolPage slug="qr-code-generator">
      <QrCodeGenerator />
    </ToolPage>
  );
}
