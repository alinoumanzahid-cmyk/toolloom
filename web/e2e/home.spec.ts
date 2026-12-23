import { expect, test } from '@playwright/test';

test('home and debt tools show the expected figures without side scrolling', async ({ page }) => {
  for (const [slug, main] of [['house-affordability', '307,823.74'], ['rent', '1,500.00'], ['real-estate', '2,512.80'], ['lease', '485.07'], ['credit-card-payoff', '4 years 4 months'], ['debt-consolidation', '404.65']]) {
    await page.goto(`/${slug}-calculator`);
    await expect(page.getByTestId('hd-main'), slug).toHaveText(main);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), slug).toBeLessThanOrEqual(0);
  }
  await expect(page.getByTestId('hd-a')).toHaveText('2,547.21');
});

test('card payment for a target, a payment that is too low, and adding a debt', async ({ page }) => {
  await page.goto('/credit-card-payoff-calculator');
  await page.getByLabel('What to find').selectOption('payment');
  await expect(page.getByTestId('hd-main')).toHaveText('259.39');
  await page.getByLabel('What to find').selectOption('time');
  await page.getByLabel('Monthly payment', { exact: true }).fill('50');
  await expect(page.locator('.error')).toContainText('never ends');
  await page.goto('/debt-consolidation-calculator');
  await page.getByRole('button', { name: 'Add a debt' }).click();
  await expect(page.getByLabel('Debt 4: balance')).toHaveValue('1000');
});

test('home and debt tools are translated', async ({ page }) => {
  await page.goto('/fr/rent-calculator');
  await expect(page.getByLabel('Part du revenu pour le loyer (%)')).toBeVisible();
  await expect(page.getByTestId('hd-main')).toHaveText('1,500.00');
});

test('utilities, lease fees and the consolidation fee choice affect results', async ({ page }) => {
  await page.goto('/rent-calculator');
  await page.getByLabel('Monthly utilities', {exact:true}).fill('200');
  await expect(page.getByTestId('hd-main')).toHaveText('1,300.00');
  await page.goto('/lease-calculator');
  await page.getByLabel('Additional upfront lease fees').fill('500');
  await expect(page.getByText('Average monthly cost including upfront costs', {exact:true})).toBeVisible();
  await page.goto('/debt-consolidation-calculator');
  await page.getByLabel('Consolidation fee timing').selectOption('upfront');
  await expect(page.getByTestId('hd-main')).not.toHaveText('404.65');
  await expect(page.getByRole('button', {name: /download/i})).toBeVisible();
});
