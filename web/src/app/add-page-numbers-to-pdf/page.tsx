import { PdfPageNumbers } from '@/components/PdfPageNumbers';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('add-page-numbers-to-pdf');

export default function Page() {
  return (
    <ToolPage slug="add-page-numbers-to-pdf">
      <PdfPageNumbers />
    </ToolPage>
  );
}
