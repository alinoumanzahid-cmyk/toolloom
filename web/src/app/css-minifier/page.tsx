import { CssMinifier } from '@/components/DevTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('css-minifier');

export default function Page() {
  return (
    <ToolPage slug="css-minifier">
      <CssMinifier />
    </ToolPage>
  );
}
