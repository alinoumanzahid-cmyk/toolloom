import { expect, test } from '@playwright/test';

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

test.describe('age calculator', () => {
  test('exact age, totals and next birthday', async ({ page }) => {
    await page.goto('/age-calculator');
    await page.getByLabel('Date of birth', { exact: true }).fill('2000-01-15');
    await page.getByLabel(/^Age at/).fill('2026-12-15');
    await expect(page.getByTestId('age-main')).toHaveText('26 years, 11 months, 0 days');
    await expect(page.getByTestId('age-days')).toHaveText('9,831');
    await expect(page.getByTestId('age-weeks')).toHaveText('1,404');
    await expect(page.getByTestId('age-months')).toHaveText('323');
    await expect(page.getByTestId('age-next')).toContainText('Friday, January 15, 2027');
    await expect(page.getByTestId('age-next')).toContainText('turning 27');
    await expect(page.getByTestId('age-next')).toContainText('in 31 days');
  });

  test('uses today when the second date is empty, and rejects a future birth date', async ({ page }) => {
    await page.goto('/age-calculator');
    await page.getByLabel('Date of birth', { exact: true }).fill('1990-05-20');
    await expect(page.getByTestId('age-main')).toContainText('years');
    await page.getByLabel('Date of birth', { exact: true }).fill('2999-01-01');
    await expect(page.getByText('must be before')).toBeVisible();
    await expect(page.getByTestId('age-main')).toHaveCount(0);
  });

  test('birthday today', async ({ page }) => {
    await page.goto('/age-calculator');
    await page.getByLabel('Date of birth', { exact: true }).fill('1990-05-20');
    await page.getByLabel(/^Age at/).fill('2026-05-20');
    await expect(page.getByTestId('age-next')).toContainText('Today is the birthday');
  });
});

test.describe('discount calculator', () => {
  test('discount, stacked discount and tax', async ({ page }) => {
    await page.goto('/discount-calculator');
    const c = page.getByRole('region', { name: 'Price after discount' });
    await c.getByLabel('Original price').fill('200');
    await c.getByLabel('Discount (%)', { exact: true }).fill('25');
    await expect(page.getByTestId('disc-after')).toHaveText('150.00');
    await expect(page.getByTestId('disc-saved')).toHaveText('50.00 (25%)');
    await c.getByLabel(/^Extra discount/).fill('10');
    await expect(page.getByTestId('disc-after')).toHaveText('135.00');
    await expect(page.getByTestId('disc-saved')).toHaveText('65.00 (32.5%)');
    await c.getByLabel(/^Sales tax/).fill('8');
    await expect(page.getByTestId('disc-tax')).toHaveText('10.80');
    await expect(page.getByTestId('disc-total')).toHaveText('145.80');
  });

  test('find the percent, and invalid input', async ({ page }) => {
    await page.goto('/discount-calculator');
    const f = page.getByRole('region', { name: 'Find the discount percent' });
    await f.getByLabel('Original price').fill('80');
    await f.getByLabel('Sale price').fill('60');
    await expect(page.getByTestId('disc-found')).toHaveText('25% off');
    await f.getByLabel('Sale price').fill('100');
    await expect(page.getByTestId('disc-found')).toContainText('Price increase of 25%');
    const c = page.getByRole('region', { name: 'Price after discount' });
    await c.getByLabel('Original price').fill('100');
    await c.getByLabel('Discount (%)', { exact: true }).fill('150');
    await expect(c.getByText('between 0 and 100%')).toBeVisible();
  });
});

test.describe('loan emi calculator', () => {
  test('30 year mortgage example and schedule', async ({ page }) => {
    await page.goto('/loan-emi-calculator');
    await page.getByLabel('Loan amount').fill('100000');
    await page.getByLabel('Interest rate per year (%)').fill('6');
    await page.getByLabel('Loan term', { exact: true }).fill('30');
    await expect(page.getByTestId('loan-monthly')).toHaveText('599.55');
    await expect(page.getByTestId('loan-interest')).toHaveText('115,838.45');
    await expect(page.getByTestId('loan-total')).toHaveText('215,838.45');
    await expect(page.locator('.schedule table').first().locator('tbody tr')).toHaveCount(30);
    await page.getByText('Show every monthly payment').click();
    await expect(page.locator('.schedule details table tbody tr')).toHaveCount(360);
  });

  test('months, zero interest, and bad input', async ({ page }) => {
    await page.goto('/loan-emi-calculator');
    await page.getByLabel('Loan amount').fill('12000');
    await page.getByLabel('Interest rate per year (%)').fill('0');
    await page.getByLabel('Loan term', { exact: true }).fill('12');
    await page.getByLabel('Term unit').selectOption('months');
    await expect(page.getByTestId('loan-monthly')).toHaveText('1,000.00');
    await expect(page.getByTestId('loan-interest')).toHaveText('0.00');
    await page.getByLabel('Interest rate per year (%)').fill('150');
    await expect(page.getByText('between 0 and 100%')).toBeVisible();
    await page.getByLabel('Interest rate per year (%)').fill('5');
    await page.getByLabel('Loan term', { exact: true }).fill('999');
    await expect(page.getByText('The term must be between')).toBeVisible();
  });
});
