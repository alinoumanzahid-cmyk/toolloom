import { BarcodeGenerator } from '@/components/GenTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('barcode-generator');

export default function Page() {
  return (
    <ToolPage slug="barcode-generator">
      <BarcodeGenerator />
    </ToolPage>
  );
}
