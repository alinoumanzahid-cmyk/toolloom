import { expect, test } from '@playwright/test';

test('makes test addresses and offers downloads', async ({ page }) => {
  page.on('pageerror', (e) => { throw e; });
  await page.goto('/random-address-generator');
  await page.getByRole('button', { name: 'Generate' }).click();
  await expect(page.getByTestId('address')).toHaveCount(5);
  await expect(page.getByTestId('address').first()).toContainText('555-01');
  await page.getByRole('combobox', { name: 'Country' }).selectOption('GB');
  await page.getByRole('button', { name: 'Generate' }).click();
  await expect(page.getByTestId('address').first()).toContainText('United Kingdom');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download CSV' }).click();
  expect((await download).suggestedFilename()).toBe('test-addresses.csv');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  await page.goto('/de/random-address-generator');
  await expect(page.locator('h1')).not.toHaveText('Random Address Generator');
});
