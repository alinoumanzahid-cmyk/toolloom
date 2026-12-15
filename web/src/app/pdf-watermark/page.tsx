import { PdfWatermark } from '@/components/PdfWatermark';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('pdf-watermark');

export default function Page() {
  return (
    <ToolPage slug="pdf-watermark">
      <PdfWatermark />
    </ToolPage>
  );
}
