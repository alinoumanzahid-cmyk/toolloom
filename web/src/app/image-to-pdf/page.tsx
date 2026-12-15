import { ImageToPdf } from '@/components/ImageToPdf';
import { ToolPage } from '@/components/ToolPage';
import { toolMetadata } from '@/lib/metadata';

export const metadata = toolMetadata('image-to-pdf');

export default function Page() {
  return (
    <ToolPage slug="image-to-pdf">
      <ImageToPdf />
    </ToolPage>
  );
}
