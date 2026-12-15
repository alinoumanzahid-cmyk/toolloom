import { PdfPageDeleter } from '@/components/PdfPresets';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('pdf-page-deleter');

export default function Page() {
  return (
    <ToolPage slug="pdf-page-deleter">
      <PdfPageDeleter />
    </ToolPage>
  );
}
