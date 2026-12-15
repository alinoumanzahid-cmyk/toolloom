import { UrlTool } from '@/components/DevTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('url-encoder-decoder');

export default function Page() {
  return (
    <ToolPage slug="url-encoder-decoder">
      <UrlTool />
    </ToolPage>
  );
}
