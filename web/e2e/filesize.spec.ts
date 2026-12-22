import { expect, test } from '@playwright/test';

test('file size: video, audio, picture and own files', async ({ page }) => {
  await page.goto('/file-size-calculator');
  const size = page.getByTestId('fs-size');
  await expect(size).toHaveText('609.6 MB');
  await expect(page.getByTestId('fs-time')).toContainText('0:04:04');
  await page.getByRole('tab', { name: 'Audio' }).click();
  await page.getByLabel('Minutes').fill('3');
  await expect(size).toHaveText('4.32 MB');
  await page.getByRole('tab', { name: 'Picture' }).click();
  await expect(size).toHaveText('36 MB');
  await page.getByRole('tab', { name: 'My files' }).click();
  await page.getByLabel('Choose one or more files').setInputFiles([
    { name: 'a'.repeat(120) + '.txt', mimeType: 'text/plain', buffer: Buffer.alloc(1500) },
    { name: 'b.txt', mimeType: 'text/plain', buffer: Buffer.alloc(500) },
  ]);
  await expect(size).toHaveText('2 KB');
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(extra).toBeLessThanOrEqual(0);
});

test('file size: German page is translated', async ({ page }) => {
  await page.goto('/de/file-size-calculator');
  await expect(page.getByRole('tab', { name: 'Meine Dateien' })).toBeVisible();
  await expect(page.getByTestId('fs-result')).toContainText('Geschätzte Größe');
});
