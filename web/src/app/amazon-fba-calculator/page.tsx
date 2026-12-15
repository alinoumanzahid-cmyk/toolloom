import { AmazonFbaCalculator } from '@/components/SellerCalcs';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('amazon-fba-calculator');

export default function Page() {
  return (
    <ToolPage slug="amazon-fba-calculator">
      <AmazonFbaCalculator />
    </ToolPage>
  );
}
