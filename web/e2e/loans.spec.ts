import { expect, test } from '@playwright/test';

const noSideScroll = async (page: import('@playwright/test').Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

test('loan tools show the expected figures', async ({ page }) => {
  for (const [slug, main] of [['auto-loan', '586.12'], ['payment', '405.53'], ['amortization', '1,264.14'], ['personal-loan', '327.39'], ['business-loan', '1,037.92'], ['student-loan', '333.06']]) {
    await page.goto(`/${slug}-calculator`);
    await expect(page.getByTestId('lt-main'), slug).toHaveText(main);
    await noSideScroll(page);
  }
  await expect(page.getByTestId('lt-payoff')).toHaveText('8 years 4 months');
});

test('payment calculator: time to pay off, and a payment that is too low', async ({ page }) => {
  await page.goto('/payment-calculator');
  await page.getByLabel('What to find').selectOption('payment');
  await expect(page.getByTestId('lt-main')).toHaveText('5 years 2 months');
  await page.getByLabel('Monthly payment you can make').fill('50');
  await expect(page.locator('.error')).toContainText('does not cover the interest');
});

test('loan tools are translated', async ({ page }) => {
  await page.goto('/es/auto-loan-calculator');
  await expect(page.getByLabel('Precio del coche')).toBeVisible();
  await expect(page.getByTestId('lt-financed')).toHaveText('29,600.00');
});
