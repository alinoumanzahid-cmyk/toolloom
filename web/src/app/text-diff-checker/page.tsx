import { TextDiffChecker } from '@/components/TextTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('text-diff-checker');

export default function Page() {
  return (
    <ToolPage slug="text-diff-checker">
      <TextDiffChecker />
    </ToolPage>
  );
}
