import { PdfToText } from '@/components/PdfToText';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('pdf-to-text');

export default function Page() {
  return (
    <ToolPage slug="pdf-to-text">
      <PdfToText />
    </ToolPage>
  );
}
