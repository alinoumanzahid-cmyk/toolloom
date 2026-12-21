import { PdfReorder } from '@/components/PdfReorder';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('reorder-pdf-pages');

export default function Page() {
  return (
    <ToolPage slug="reorder-pdf-pages">
      <PdfReorder />
    </ToolPage>
  );
}
