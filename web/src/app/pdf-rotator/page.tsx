import { PdfRotator } from '@/components/PdfRotator';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('pdf-rotator');

export default function Page() {
  return (
    <ToolPage slug="pdf-rotator">
      <PdfRotator />
    </ToolPage>
  );
}
