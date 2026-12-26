import { expect, test } from '@playwright/test';

test('shows a test address at once, filters by state and offers downloads', async ({ page }) => {
  page.on('pageerror', (e) => { throw e; });
  await page.goto('/random-address-generator');
  const cards = page.getByTestId('address');
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText('555-01');
  await expect(page.getByRole('button', { name: /^Copy Street:/ })).toBeVisible();
  await page.getByRole('combobox', { name: 'State or region' }).selectOption('Texas');
  await page.getByRole('combobox', { name: 'City' }).selectOption('Austin');
  await expect(cards).toContainText('TX');
  await expect(cards).toContainText('Austin');
  await page.getByRole('spinbutton').fill('5');
  await page.getByRole('button', { name: 'Generate' }).click();
  await expect(cards).toHaveCount(5);
  await page.getByRole('combobox', { name: 'Country' }).selectOption('DE');
  await expect(cards.first()).toContainText('Germany');
  await expect(page.getByText('No phone number here')).toBeVisible();
  for (const [label, file] of [['Download CSV', 'test-addresses.csv'], ['Download TXT', 'test-addresses.txt']]) {
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: label }).click();
    expect((await download).suggestedFilename()).toBe(file);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  await page.goto('/de/random-address-generator');
  await expect(page.locator('h1')).not.toHaveText('Random Address Generator');
});
