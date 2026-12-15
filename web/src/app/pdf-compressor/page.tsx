import { PdfCompressor } from '@/components/PdfCompressor';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('pdf-compressor');

export default function Page() {
  return (
    <ToolPage slug="pdf-compressor">
      <PdfCompressor />
    </ToolPage>
  );
}
