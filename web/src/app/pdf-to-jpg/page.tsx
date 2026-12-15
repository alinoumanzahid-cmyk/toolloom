import { PdfToJpg } from '@/components/PdfToJpg';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('pdf-to-jpg');

export default function Page() {
  return (
    <ToolPage slug="pdf-to-jpg">
      <PdfToJpg />
    </ToolPage>
  );
}
