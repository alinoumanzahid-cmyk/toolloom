import { expect, test } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';

test('shrinks a PDF made of lossless pictures and the result still opens', async ({ page }) => {
  page.on('pageerror', (e) => { throw e; });
  await page.goto('/pdf-compressor');
  const png = await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 1600; c.height = 1200;
    const g = c.getContext('2d')!;
    const data = g.createImageData(c.width, c.height);
    for (let i = 0; i < data.data.length; i += 4) {
      const x = (i / 4) % c.width, y = Math.floor(i / 4 / c.width);
      data.data.set([(x / 7 + Math.random() * 20) & 255, (y / 5 + Math.random() * 20) & 255, 128, 255], i);
    }
    g.putImageData(data, 0, 0);
    return c.toDataURL('image/png').split(',')[1];
  });
  const doc = await PDFDocument.create();
  const img = await doc.embedPng(Buffer.from(png, 'base64'));
  doc.addPage([800, 600]).drawImage(img, { x: 0, y: 0, width: 800, height: 600 });
  const input = Buffer.from(await doc.save());
  await page.getByTestId('file-input').setInputFiles({ name: 'shot.pdf', mimeType: 'application/pdf', buffer: input });
  await page.getByRole('button', { name: 'Compress PDF' }).click();
  await expect(page.getByTestId('pc-saved')).toBeVisible();
  await expect(page.getByText('1 of 1 images were recompressed.')).toBeVisible();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Download/ }).click()]);
  const chunks: Buffer[] = [];
  for await (const c of (await dl.createReadStream())!) chunks.push(c as Buffer);
  const out = Buffer.concat(chunks);
  expect(out.length).toBeLessThan(input.length / 3);
  expect((await PDFDocument.load(out)).getPageCount()).toBe(1);
});
