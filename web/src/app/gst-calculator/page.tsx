import { GstCalculator } from '@/components/SellerCalcs';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('gst-calculator');

export default function Page() {
  return (
    <ToolPage slug="gst-calculator">
      <GstCalculator />
    </ToolPage>
  );
}
