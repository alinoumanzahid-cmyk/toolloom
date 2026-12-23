import { expect, test } from '@playwright/test';

test('planning tools show the expected figures without side scrolling', async ({ page }) => {
  for (const [slug, main] of [['depreciation', '1,800.00'], ['budget', '750.00'], ['cash-back-or-low-interest', 'Take the low rate'], ['annuity-payout', '2,922.95'], ['roth-ira', '642,887.27']]) {
    await page.goto(`/${slug}-calculator`);
    await expect(page.getByTestId('pl-main'), slug).toHaveText(main);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), slug).toBeLessThanOrEqual(0);
  }
});

test('depreciation methods and payout duration', async ({ page }) => {
  await page.goto('/depreciation-calculator');
  await page.getByLabel('Method').selectOption('declining200');
  await expect(page.getByTestId('pl-main')).toHaveText('4,000.00');
  await expect(page.locator('tbody tr')).toHaveCount(5);
  await page.goto('/annuity-payout-calculator');
  await page.getByLabel('What to find').selectOption('time');
  await expect(page.getByTestId('pl-main')).toHaveText('23 years 9 months');
  await page.getByLabel('Amount you want each time').fill('1000');
  await expect(page.getByTestId('pl-main')).toHaveText('Indefinitely');
});

test('planning tools are translated', async ({ page }) => {
  await page.goto('/ja/budget-calculator');
  await expect(page.getByLabel('毎月の手取り収入')).toBeVisible();
  await expect(page.getByTestId('pl-main')).toHaveText('750.00');
});

test('planning enhancements respond to fees and contribution timing', async ({page}) => {
  await page.goto('/cash-back-or-low-interest-calculator');
  await page.getByLabel('Fees with cash back').fill('1000');
  await expect(page.getByText('Total cost with cash back',{exact:true})).toBeVisible();
  await page.goto('/roth-ira-calculator');
  await page.getByLabel('Deposit timing').selectOption('start');
  await expect(page.getByTestId('pl-main')).not.toHaveText('642,887.27');
  await expect(page.locator('tbody tr')).toHaveCount(30);
  await expect(page.getByRole('button',{name:/download/i})).toBeVisible();
  await page.goto('/annuity-payout-calculator');
  await page.getByLabel('What to find').selectOption('time');
  await expect(page.getByText('Final partial payout',{exact:true})).toBeVisible();
});
