import { CurrencyConverter } from '@/components/CurrencyConverter';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('currency-converter');

export default function Page() {
  return (
    <ToolPage slug="currency-converter">
      <CurrencyConverter />
    </ToolPage>
  );
}
