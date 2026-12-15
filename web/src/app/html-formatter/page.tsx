import { HtmlFormatter } from '@/components/DevTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('html-formatter');

export default function Page() {
  return (
    <ToolPage slug="html-formatter">
      <HtmlFormatter />
    </ToolPage>
  );
}
