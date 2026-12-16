import { ImageResponse } from 'next/og';
import { SITE_NAME } from '@/lib/site';

export const alt = `${SITE_NAME}: free online tools that keep your files private`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 90, background: '#0b0f14', color: '#e6edf3' }}>
        <div style={{ display: 'flex', fontSize: 44, color: '#2dd4bf' }}>{SITE_NAME}</div>
        <div style={{ display: 'flex', fontSize: 80, lineHeight: 1.15, marginTop: 28, maxWidth: 960 }}>Free online tools that keep your files private</div>
        <div style={{ display: 'flex', fontSize: 34, marginTop: 40, color: '#9aa7b4' }}>PDF · Images · Video · Calculators · Text</div>
      </div>
    ),
    size,
  );
}
