import { FindAndReplace } from '@/components/TextTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('find-and-replace');

export default function Page() {
  return (
    <ToolPage slug="find-and-replace">
      <FindAndReplace />
    </ToolPage>
  );
}
