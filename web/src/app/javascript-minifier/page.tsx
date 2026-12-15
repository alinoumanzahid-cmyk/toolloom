import { JsMinifier } from '@/components/DevTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('javascript-minifier');

export default function Page() {
  return (
    <ToolPage slug="javascript-minifier">
      <JsMinifier />
    </ToolPage>
  );
}
