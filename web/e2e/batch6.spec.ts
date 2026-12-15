import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { makeImage } from './helpers';

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

test.describe('qr code generator', () => {
  test('makes a code, shows its size and downloads PNG and SVG', async ({ page }) => {
    await page.goto('/qr-code-generator');
    await expect(page.getByText('Enter some text or a link.')).toBeVisible();
    await page.getByLabel('Text or link').fill('https://example.com');
    await expect(page.getByTestId('qr-info')).toHaveText('Version 2 (25 × 25 modules)');
    await expect(page.getByTestId('qr-svg')).toBeVisible();
    const [png] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download PNG' }).click()]);
    expect(png.suggestedFilename()).toBe('qr-code.png');
    expect([...readFileSync((await png.path())!).subarray(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47]);
    const [svg] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download SVG' }).click()]);
    const text = readFileSync((await svg.path())!, 'utf8');
    expect(text.startsWith('<svg ')).toBe(true);
    expect(text).toContain('viewBox="0 0 33 33"');
  });
  test('higher error correction grows the code, and low contrast is flagged', async ({ page }) => {
    await page.goto('/qr-code-generator');
    await page.getByLabel('Text or link').fill('https://example.com');
    await page.getByLabel('Error correction').selectOption('H');
    await expect(page.getByTestId('qr-info')).toHaveText('Version 3 (29 × 29 modules)');
    await page.getByLabel('Code colour').fill('#eeeeee');
    await expect(page.getByText('too similar')).toBeVisible();
  });
  test('non-English text works', async ({ page }) => {
    await page.goto('/qr-code-generator');
    await page.getByLabel('Text or link').fill('مرحبا بالعالم 你好');
    await expect(page.getByTestId('qr-svg')).toBeVisible();
  });
});

test.describe('image cropper', () => {
  test('square crop, zoom, ratio change and download dimensions', async ({ page }) => {
    await page.goto('/image-cropper');
    const buf = await makeImage(page, 'image/png', 1200, 800);
    await page.getByTestId('file-input').setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: buf });
    await expect(page.getByTestId('crop-size')).toContainText('800 × 800 px');
    await page.getByLabel('Zoom').fill('50');
    await expect(page.getByTestId('crop-size')).toContainText('400 × 400 px');
    await page.getByLabel('Aspect ratio').selectOption('16:9');
    await expect(page.getByTestId('crop-size')).toContainText('600 × 338 px');
    await page.getByLabel('Aspect ratio').selectOption('1:1');
    await page.getByLabel('Save as').selectOption('image/png');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download cropped image' }).click()]);
    expect(dl.suggestedFilename()).toBe('photo-cropped.png');
    const bytes = readFileSync((await dl.path())!);
    expect(bytes.readUInt32BE(16)).toBe(400);
    expect(bytes.readUInt32BE(20)).toBe(400);
  });
  test('dragging the preview moves the crop box', async ({ page }) => {
    await page.goto('/image-cropper');
    const buf = await makeImage(page, 'image/jpeg', 1200, 800);
    await page.getByTestId('file-input').setInputFiles({ name: 'photo.jpg', mimeType: 'image/jpeg', buffer: buf });
    await page.getByLabel('Zoom').fill('50');
    const slider = page.getByLabel('Horizontal position');
    await expect(slider).toHaveValue('50');
    const box = (await page.getByTestId('crop-canvas').boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 120, box.y + box.height / 2, { steps: 5 });
    await page.mouse.up();
    expect(Number(await slider.inputValue())).toBeGreaterThan(60);
  });
  test('rejects an unsupported file', async ({ page }) => {
    await page.goto('/image-cropper');
    await page.getByTestId('file-input').setInputFiles({ name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('x') });
    await expect(page.getByRole('alert').filter({ hasText: 'unsupported type' })).toBeVisible();
  });
});

test.describe('image to pdf', () => {
  test('combines images in the chosen order into one PDF', async ({ page }) => {
    await page.goto('/image-to-pdf');
    const a = await makeImage(page, 'image/jpeg', 1200, 800);
    const b = await makeImage(page, 'image/png', 800, 1200);
    await page.getByTestId('file-input').setInputFiles([
      { name: 'first.jpg', mimeType: 'image/jpeg', buffer: a },
      { name: 'second.png', mimeType: 'image/png', buffer: b },
    ]);
    const list = page.getByRole('list', { name: 'Pages in order' });
    await expect(list.getByRole('listitem')).toHaveCount(2);
    await page.getByRole('button', { name: 'Move first.jpg down' }).click();
    await expect(list.getByRole('listitem').first()).toContainText('second.png');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Create PDF/ }).click()]);
    expect(dl.suggestedFilename()).toBe('images.pdf');
    await expect(page.getByTestId('pdf-result')).toContainText('2 page PDF');
    const bytes = readFileSync((await dl.path())!);
    expect(bytes.subarray(0, 8).toString('latin1')).toBe('%PDF-1.4');
    const text = bytes.toString('latin1');
    expect(text).toContain('/Count 2');
    expect(text).toContain('/MediaBox [0 0 595 842]');
    expect(text).toContain('/MediaBox [0 0 842 595]');
    expect(text.indexOf('/Width 800')).toBeLessThan(text.indexOf('/Width 1200'));
  });
  test('removes an image and handles fit to image', async ({ page }) => {
    await page.goto('/image-to-pdf');
    const a = await makeImage(page, 'image/jpeg', 400, 300);
    await page.getByTestId('file-input').setInputFiles({ name: 'one.jpg', mimeType: 'image/jpeg', buffer: a });
    await page.getByLabel('Page size').selectOption('fit');
    await page.getByLabel('Margin').selectOption('0');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Create PDF \(1 page\)/ }).click()]);
    expect(readFileSync((await dl.path())!).toString('latin1')).toContain('/MediaBox [0 0 300 225]');
    await page.getByRole('button', { name: 'Remove one.jpg' }).click();
    await expect(page.getByRole('button', { name: /Create PDF/ })).toHaveCount(0);
  });
});
