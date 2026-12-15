import { PdfMerger } from '@/components/PdfMerger';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('pdf-merger');

export default function Page() {
  return (
    <ToolPage slug="pdf-merger">
      <PdfMerger />
    </ToolPage>
  );
}
