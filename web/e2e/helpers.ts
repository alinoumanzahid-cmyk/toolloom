import type { Page } from '@playwright/test';

/** Makes a noisy test image inside the browser so no binary fixtures are needed. */
export async function makeImage(page: Page, type: 'image/jpeg' | 'image/png' | 'image/webp', w = 1200, h = 800) {
  const b64 = await page.evaluate(
    ([t, w, h]) => {
      const c = document.createElement('canvas');
      c.width = w as number;
      c.height = h as number;
      const ctx = c.getContext('2d')!;
      const img = ctx.createImageData(c.width, c.height);
      for (let i = 0; i < img.data.length; i += 4) {
        const x = (i / 4) % c.width;
        const y = Math.floor(i / 4 / c.width);
        img.data[i] = (x * 255) / c.width + Math.random() * 40;
        img.data[i + 1] = (y * 255) / c.height + Math.random() * 40;
        img.data[i + 2] = 128 + Math.random() * 60;
        img.data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      return c.toDataURL(t as string, 0.95).split(',')[1];
    },
    [type, w, h] as const,
  );
  return Buffer.from(b64, 'base64');
}

export const ext = (t: string) => (t === 'image/jpeg' ? 'jpg' : t.split('/')[1]);
