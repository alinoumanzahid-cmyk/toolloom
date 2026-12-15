import { expect, test } from '@playwright/test';
import { makeImage } from './helpers';

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

async function load(page: import('@playwright/test').Page) {
  await page.goto('/image-resizer');
  const buf = await makeImage(page, 'image/jpeg', 1200, 800);
  await page.getByTestId('file-input').setInputFiles({ name: 'pic.jpg', mimeType: 'image/jpeg', buffer: buf });
  await expect(page.getByTestId('image-card')).toHaveCount(1);
}

test('width with aspect ratio sets the height automatically', async ({ page }) => {
  await load(page);
  await page.getByLabel('Width (px)').fill('600');
  await expect(page.getByTestId('after-dims')).toHaveText('600 × 400');
  await expect(page.getByLabel('Height (px)')).toHaveValue('400');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download', exact: true }).first().click()]);
  expect(dl.suggestedFilename()).toBe('pic-600x400.jpg');
});

test('height drives width, and exact size works without aspect ratio', async ({ page }) => {
  await load(page);
  await page.getByLabel('Height (px)').fill('200');
  await expect(page.getByTestId('after-dims')).toHaveText('300 × 200');
  await page.getByLabel('Maintain aspect ratio').uncheck();
  await page.getByLabel('Width (px)').fill('500');
  await page.getByLabel('Height (px)').fill('500');
  await expect(page.getByTestId('after-dims')).toHaveText('500 × 500');
});

test('percentage and preset modes', async ({ page }) => {
  await load(page);
  await page.getByRole('tab', { name: 'Percentage' }).click();
  await page.getByLabel('Resize percentage').fill('25');
  await expect(page.getByTestId('after-dims')).toHaveText('300 × 200');
  await page.getByRole('tab', { name: 'Presets' }).click();
  await expect(page.getByTestId('after-dims')).toHaveText('1080 × 720'); // fits inside 1080 x 1080
  await page.getByLabel('If the shape differs').selectOption('stretch');
  await expect(page.getByTestId('after-dims')).toHaveText('1080 × 1080');
});

test('output format can change and oversize requests are blocked', async ({ page }) => {
  await load(page);
  await page.getByLabel('Output format').selectOption('image/png');
  await page.getByLabel('Width (px)').fill('300');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download', exact: true }).first().click()]);
  expect(dl.suggestedFilename()).toBe('pic-300x200.png');
  await page.getByLabel('Width (px)').fill('20000');
  await expect(page.locator('p.error')).toContainText('at most 16,000');
});

test('batch resize makes a ZIP', async ({ page }) => {
  await page.goto('/image-resizer');
  const files = [
    { name: 'one.jpg', mimeType: 'image/jpeg', buffer: await makeImage(page, 'image/jpeg', 800, 600) },
    { name: 'two.png', mimeType: 'image/png', buffer: await makeImage(page, 'image/png', 400, 400) },
  ];
  await page.getByTestId('file-input').setInputFiles(files);
  await page.getByLabel('Width (px)').fill('200');
  await expect(page.getByTestId('after-dims')).toHaveCount(2);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download all (ZIP)' }).click()]);
  expect(dl.suggestedFilename()).toBe('resized-images.zip');
});
