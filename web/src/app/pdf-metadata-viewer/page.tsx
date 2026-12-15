import { PdfMetadata } from '@/components/PdfMetadata';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('pdf-metadata-viewer');

export default function Page() {
  return (
    <ToolPage slug="pdf-metadata-viewer">
      <PdfMetadata />
    </ToolPage>
  );
}
