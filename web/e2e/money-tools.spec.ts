import { expect, test } from '@playwright/test';

test('cash back takes the fee off', async ({ page }) => {
  await page.goto('/cash-back-calculator');
  await expect(page.getByTestId('mt-main')).toHaveText('$205.00');
  await page.getByLabel('Sign-up bonus').fill('200');
  await expect(page.getByTestId('mt-first')).toHaveText('$405.00');
  await page.getByRole('button', { name: 'Add category' }).click();
  await expect(page.getByTestId('mt-main')).toHaveText('$205.00');
});

test('loan payoff shows months and savings, with a CSV', async ({ page }) => {
  await page.goto('/loan-payoff-calculator');
  await expect(page.getByTestId('mt-main')).toHaveText('29');
  await expect(page.getByTestId('mt-months-saved')).toHaveText('12');
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /CSV/ }).click()]);
  expect(file.suggestedFilename()).toBe('loan-payoff.csv');
  await page.getByLabel('Extra each month (optional)').fill('');
  await expect(page.getByTestId('mt-main')).toHaveText('41');
  await page.getByLabel('Monthly payment').fill('50');
  await expect(page.locator('main .error')).toContainText('does not cover');
});

test('money counter adds notes and coins', async ({ page }) => {
  await page.goto('/money-counter-calculator');
  await page.getByLabel('100 note', { exact: true }).fill('3');
  await page.getByLabel('20 note', { exact: true }).fill('5');
  await page.getByLabel('0.25 coin', { exact: true }).fill('8');
  await expect(page.getByTestId('mt-main')).toHaveText('$402.00');
  await expect(page.getByTestId('mt-notes')).toHaveText('8');
  await page.getByLabel('Currency').selectOption('PKR');
  await expect(page.getByLabel('5,000 note', { exact: true })).toBeVisible();
});

test('million converts to billion', async ({ page }) => {
  await page.goto('/million-to-billion-converter');
  await page.getByLabel('Number', { exact: true }).fill('2500');
  await expect(page.getByTestId('mt-main')).toHaveText('2.5');
  await expect(page.getByTestId('mt-crore')).toHaveText('250');
});

test('price per square foot compares two homes', async ({ page }) => {
  await page.goto('/price-per-square-foot-calculator');
  await expect(page.getByTestId('mt-main')).toHaveText('$200.00');
  await expect(page.getByTestId('mt-other')).toHaveText('$2,152.78');
  await page.getByLabel('Price').nth(1).fill('250000');
  await page.getByLabel('Area', { exact: true }).nth(1).fill('1100');
  await expect(page.getByTestId('mt-second')).toHaveText('$227.27');
});
