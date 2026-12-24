import { expect, test } from '@playwright/test';

const noSideScroll = (page: import('@playwright/test').Page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

test('hourly to salary', async ({ page }) => {
  await page.goto('/hourly-to-salary-calculator');
  await page.getByLabel('Hourly rate').fill('25');
  await expect(page.getByTestId('pay-yearly')).toHaveText('$52,000.00');
  await expect(page.getByTestId('pay-weekly')).toHaveText('$1,000.00');
  expect(await noSideScroll(page)).toBe(true);
});

test('salary to hourly with days off', async ({ page }) => {
  await page.goto('/salary-to-hourly-calculator');
  await expect(page.getByTestId('pay-hourly')).toHaveText('$25.00');
  await page.getByLabel(/^Paid days off/).fill('15');
  await expect(page.getByTestId('pay-worked')).toHaveText('$26.53');
  expect(await noSideScroll(page)).toBe(true);
});

test('overtime', async ({ page }) => {
  await page.goto('/overtime-calculator');
  await expect(page.getByTestId('pay-total')).toHaveText('$950.00');
  await page.getByLabel('Overtime hours', { exact: true }).fill('500');
  await expect(page.getByText('Check the numbers you entered.')).toBeVisible();
  expect(await noSideScroll(page)).toBe(true);
});

test('time and a half has a rate table', async ({ page }) => {
  await page.goto('/time-and-a-half-calculator');
  await expect(page.getByTestId('pay-half')).toHaveText('$27.00');
  await expect(page.locator('.info-table')).toContainText('37.50');
  expect(await noSideScroll(page)).toBe(true);
});

test('pay raise by new pay, with inflation', async ({ page }) => {
  await page.goto('/pay-raise-calculator');
  await expect(page.getByTestId('pay-next')).toHaveText('$52,500.00');
  await page.getByLabel(/^Inflation rate/).fill('3');
  await expect(page.getByTestId('pay-real')).toHaveText('1.94%');
  await page.getByLabel('Raise given as').selectOption('newPay');
  await page.getByLabel('New pay', { exact: true }).fill('55000');
  await expect(page.getByTestId('pay-percent')).toHaveText('10%');
  expect(await noSideScroll(page)).toBe(true);
});
