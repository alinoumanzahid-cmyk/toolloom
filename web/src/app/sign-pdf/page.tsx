import { PdfSign } from '@/components/PdfSign';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('sign-pdf');

export default function Page() {
  return (
    <ToolPage slug="sign-pdf">
      <PdfSign />
    </ToolPage>
  );
}
