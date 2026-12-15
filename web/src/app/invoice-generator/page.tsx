import { InvoiceGenerator } from '@/components/GenTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('invoice-generator');

export default function Page() {
  return (
    <ToolPage slug="invoice-generator">
      <InvoiceGenerator />
    </ToolPage>
  );
}
