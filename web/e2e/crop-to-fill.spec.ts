import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

/** 400 x 200: red outer quarters, green middle half. A square crop from the centre is all green. */
test('crop to fill gives the exact preset size from the centre without stretching', async ({ page }) => {
  page.on('pageerror', (e) => { throw e; });
  await page.goto('/image-resizer');
  const png = Buffer.from(await page.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 400; c.height = 200;
    const g = c.getContext('2d')!;
    g.fillStyle = '#ff0000'; g.fillRect(0, 0, 400, 200);
    g.fillStyle = '#00ff00'; g.fillRect(100, 0, 200, 200);
    const b: Blob = await new Promise((r) => c.toBlob((x) => r(x!), 'image/png'));
    return Array.from(new Uint8Array(await b.arrayBuffer()));
  }));
  await page.getByTestId('file-input').setInputFiles({ name: 'wide.png', mimeType: 'image/png', buffer: png });
  await page.getByRole('tab', { name: 'Presets' }).click();
  await expect(page.getByTestId('after-dims')).toHaveText('1080 × 540');
  await page.getByLabel('If the shape differs').selectOption('crop');
  await expect(page.getByTestId('after-dims')).toHaveText('1080 × 1080');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByTestId('image-card').getByRole('button', { name: 'Download' }).click()]);
  const out = await page.evaluate(async (b64) => {
    const bm = await createImageBitmap(new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))]));
    const c = document.createElement('canvas'); c.width = bm.width; c.height = bm.height;
    const g = c.getContext('2d')!; g.drawImage(bm, 0, 0);
    const green = (x: number, y: number) => { const d = g.getImageData(x, y, 1, 1).data; return d[1] > 200 && d[0] < 60; };
    return [bm.width, bm.height, green(5, 5), green(540, 540), green(1074, 1074)];
  }, readFileSync((await dl.path())!).toString('base64'));
  expect(out).toEqual([1080, 1080, true, true, true]);
});
