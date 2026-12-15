import { PdfPageExtractor } from '@/components/PdfPageExtractor';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('pdf-page-extractor');

export default function Page() {
  return (
    <ToolPage slug="pdf-page-extractor">
      <PdfPageExtractor />
    </ToolPage>
  );
}
