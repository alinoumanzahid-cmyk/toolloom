import { notFound } from 'next/navigation';
import { ToolPage } from '@/components/ToolPage';
import { UrlShortener } from '@/components/UrlShortener';
import { getTool } from '@/lib/tools';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('url-shortener');

// Hidden (404) until the spec is set to "published", which is done once storage is connected.
export default function Page() {
  if (!getTool('url-shortener')) notFound();
  return (
    <ToolPage slug="url-shortener">
      <UrlShortener />
    </ToolPage>
  );
}
