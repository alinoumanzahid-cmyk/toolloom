import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

/** A 200 x 100 photo with a red top left corner on blue, turned as the camera note says. */
test('rotating a photo turns the page and keeps the original picture data', async ({ page }) => {
  page.on('pageerror', (e) => { throw e; });
  await page.goto('/jpg-to-pdf');
  const jpg = Buffer.from(await page.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 200; c.height = 100;
    const g = c.getContext('2d')!;
    g.fillStyle = '#0000ff'; g.fillRect(0, 0, 200, 100);
    g.fillStyle = '#ff0000'; g.fillRect(0, 0, 60, 40);
    const b: Blob = await new Promise((r) => c.toBlob((x) => r(x!), 'image/jpeg', 0.95));
    return Array.from(new Uint8Array(await b.arrayBuffer()));
  }));
  await page.getByTestId('file-input').setInputFiles({ name: 'photo.jpg', mimeType: 'image/jpeg', buffer: jpg });
  await page.getByLabel('Page size').selectOption('fit');
  await page.getByLabel('Margin').selectOption('0');
  await page.getByRole('button', { name: 'Rotate photo.jpg' }).click();
  await expect(page.getByText('100 × 200')).toBeVisible();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Create PDF/ }).click()]);
  const pdf = readFileSync((await dl.path())!);
  expect(pdf.includes(jpg.subarray(jpg.length - 300))).toBe(true);

  await page.goto('/pdf-to-jpg');
  await page.getByTestId('file-input').setInputFiles({ name: 'out.pdf', mimeType: 'application/pdf', buffer: pdf });
  await expect(page.getByTestId('p2j-pages')).toBeVisible({ timeout: 30000 });
  await page.getByLabel('Resolution').selectOption('72');
  await page.getByRole('button', { name: 'Convert to JPG' }).click();
  const [shot] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download page 1' }).click()]);
  const colours = await page.evaluate(async (b64) => {
    const bm = await createImageBitmap(new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))]));
    const c = document.createElement('canvas'); c.width = bm.width; c.height = bm.height;
    const g = c.getContext('2d')!; g.drawImage(bm, 0, 0);
    const at = (x: number, y: number) => (g.getImageData(x * bm.width, y * bm.height, 1, 1).data[0] > 128 ? 'red' : 'blue');
    return { tall: bm.height > bm.width, topRight: at(0.9, 0.08), topLeft: at(0.1, 0.08), bottomLeft: at(0.1, 0.92) };
  }, readFileSync((await shot.path())!).toString('base64'));
  expect(colours).toEqual({ tall: true, topRight: 'red', topLeft: 'blue', bottomLeft: 'blue' });
});
