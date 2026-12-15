import { UtmLinkBuilder } from '@/components/GenTools';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('utm-link-builder');

export default function Page() {
  return (
    <ToolPage slug="utm-link-builder">
      <UtmLinkBuilder />
    </ToolPage>
  );
}
