import { expect, test } from '@playwright/test';

test('calculator subcategories link to sections and individual tools', async ({ page }) => {
  await page.goto('/tools/calculators');
  await page.getByRole('navigation', { name: 'Calculators', exact: true }).getByRole('link', { name: 'Loans & debt' }).click();
  await expect(page).toHaveURL(/#borrowing$/);
  await expect(page.getByRole('region', { name: 'Loans & debt' }).getByRole('link', { name: /Auto Loan Calculator/ })).toHaveAttribute('href', '/auto-loan-calculator');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => window.innerWidth));
});

test('subcategories and tool links use the page language', async ({ page }) => {
  await page.goto('/ar/tools/calculators');
  await expect(page.getByRole('heading', { name: 'القروض والديون' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'القروض والديون' }).locator('a[href="/ar/auto-loan-calculator"]')).toBeVisible();
});
