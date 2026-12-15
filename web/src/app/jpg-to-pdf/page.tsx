import { JpgToPdf } from '@/components/PdfPresets';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('jpg-to-pdf');

export default function Page() {
  return (
    <ToolPage slug="jpg-to-pdf">
      <JpgToPdf />
    </ToolPage>
  );
}
