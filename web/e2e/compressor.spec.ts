import { expect, test } from '@playwright/test';
import { ext, makeImage } from './helpers';

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

test('compresses a JPG, shows sizes and downloads it', async ({ page }) => {
  await page.goto('/image-compressor');
  const buf = await makeImage(page, 'image/jpeg');
  await page.getByTestId('file-input').setInputFiles({ name: 'photo.jpg', mimeType: 'image/jpeg', buffer: buf });
  const card = page.getByTestId('image-card');
  await expect(card).toHaveCount(1);
  await expect(card.getByText(/Saved \d+%/)).toBeVisible();
  const saved = Number((await card.getByText(/Saved \d+%/).textContent())!.match(/\d+/)![0]);
  expect(saved).toBeGreaterThan(5);
  await expect(card.getByText(/Original:/)).toBeVisible();
  await expect(card.getByText(/Compressed:/)).toBeVisible();
  const [dl] = await Promise.all([page.waitForEvent('download'), card.getByRole('button', { name: 'Download' }).click()]);
  expect(dl.suggestedFilename()).toBe('photo-compressed.jpg');
});

test('lower quality gives a smaller file', async ({ page }) => {
  await page.goto('/image-compressor');
  const buf = await makeImage(page, 'image/jpeg');
  await page.getByTestId('file-input').setInputFiles({ name: 'p.jpg', mimeType: 'image/jpeg', buffer: buf });
  const read = async () => Number((await page.getByTestId('image-card').getByText(/Saved \d+%/).textContent())!.match(/\d+/)![0]);
  await expect(page.getByText(/Saved \d+%/)).toBeVisible();
  const at75 = await read();
  await page.getByLabel('Compression quality').fill('20');
  await expect.poll(read).toBeGreaterThan(at75);
});

test('converts PNG to WebP and keeps lossless PNG honest', async ({ page, browserName }) => {
  // Safari cannot encode WebP (the page says so and saves PNG), and Firefox opens a saved WebP instead of reporting a download.
  test.skip(browserName !== 'chromium', 'WebP output is checked in Chrome');
  await page.goto('/image-compressor');
  const buf = await makeImage(page, 'image/png');
  await page.getByTestId('file-input').setInputFiles({ name: 'shot.png', mimeType: 'image/png', buffer: buf });
  await expect(page.getByText(/PNG is lossless/)).toBeVisible();
  await page.getByLabel('Output format').selectOption('image/webp');
  await expect(page.getByText(/Saved [1-9]\d*%/)).toBeVisible();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download', exact: true }).first().click()]);
  expect(dl.suggestedFilename()).toBe('shot-compressed.webp');
});

test('rejects unsupported files and handles several images with a ZIP', async ({ page }) => {
  await page.goto('/image-compressor');
  await page.getByTestId('file-input').setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });
  await expect(page.locator('.error-list')).toContainText('unsupported type');
  await expect(page.getByTestId('image-card')).toHaveCount(0);

  const files = [];
  for (const t of ['image/jpeg', 'image/png', 'image/webp'] as const) {
    files.push({ name: `a.${ext(t)}`, mimeType: t, buffer: await makeImage(page, t, 600, 400) });
  }
  await page.getByTestId('file-input').setInputFiles(files);
  await expect(page.getByTestId('image-card')).toHaveCount(3);
  await expect(page.getByRole('button', { name: 'Download all (ZIP)' })).toBeEnabled();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download all (ZIP)' }).click()]);
  expect(dl.suggestedFilename()).toBe('compressed-images.zip');

  await page.getByRole('button', { name: 'Remove a.jpg' }).click();
  await expect(page.getByTestId('image-card')).toHaveCount(2);
  await page.getByRole('button', { name: 'Clear all' }).click();
  await expect(page.getByTestId('image-card')).toHaveCount(0);
});

test('reports a damaged image instead of crashing', async ({ page }) => {
  await page.goto('/image-compressor');
  await page.getByTestId('file-input').setInputFiles({ name: 'bad.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('not really a jpeg') });
  await expect(page.locator('.error-list')).toContainText('could not be read');
});
