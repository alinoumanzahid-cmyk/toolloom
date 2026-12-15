import { PdfSplitter } from '@/components/PdfSplitter';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('pdf-splitter');

export default function Page() {
  return (
    <ToolPage slug="pdf-splitter">
      <PdfSplitter />
    </ToolPage>
  );
}
