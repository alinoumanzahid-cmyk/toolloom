import { CaseConverter } from '@/components/CaseConverter';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('case-converter');

export default function Page() {
  return (
    <ToolPage slug="case-converter">
      <CaseConverter />
    </ToolPage>
  );
}
