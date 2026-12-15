import { DiscountCalculator } from '@/components/DiscountCalculator';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('discount-calculator');

export default function Page() {
  return (
    <ToolPage slug="discount-calculator">
      <DiscountCalculator />
    </ToolPage>
  );
}
