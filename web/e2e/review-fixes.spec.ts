import { expect, test } from '@playwright/test';

test('optional boxes can be left empty', async ({ page }) => {
  await page.goto('/mortgage-calculator');
  const total = await page.getByTestId('mort-total').innerText();
  await page.getByLabel('Extra payment each month').fill('');
  await page.getByLabel('Mortgage insurance per month').fill('');
  await expect(page.getByTestId('mort-total')).toHaveText(total);
  await expect(page.locator('main .error')).toHaveCount(0);

  await page.goto('/sip-calculator');
  await page.getByLabel('Expected annual inflation (%)').fill('');
  await expect(page.locator('main .error')).toHaveCount(0);
});

test('extra payments do not change the loan APR', async ({ page }) => {
  await page.goto('/personal-loan-calculator');
  const apr = page.getByTestId('lt-apr');
  const before = await apr.innerText();
  await page.getByLabel('Extra payment each month').fill('500');
  await expect(page.getByTestId('lt-saved')).toBeVisible();
  await expect(apr).toHaveText(before);
});

test('a new empty stock purchase keeps the result', async ({ page }) => {
  await page.goto('/stock-average-calculator');
  const average = await page.getByTestId('gr-main').innerText();
  await page.getByRole('button', { name: 'Add purchase' }).click();
  await expect(page.getByTestId('gr-main')).toHaveText(average);
  await expect(page.locator('main .error')).toHaveCount(0);
});

test('break-even shows profit only once units are entered', async ({ page }) => {
  await page.goto('/break-even-calculator');
  await expect(page.getByTestId('r-units')).toBeVisible();
  await expect(page.getByTestId('r-expectedProfit')).toHaveCount(0);
  await page.getByLabel('Expected units sold').fill('400');
  await expect(page.getByTestId('r-expectedProfit')).toHaveText('1,000.00');
});

import fs from 'fs';

test('annuity payout of zero shows a message', async ({ page }) => {
  await page.goto('/annuity-payout-calculator');
  await page.getByLabel('What to find').selectOption('time');
  await page.getByLabel('Return per year (%)').fill('0');
  await page.getByLabel('Amount you want each time').fill('0');
  await expect(page.getByText('Check the numbers you entered.')).toBeVisible();
});

test('CSV download has translated headings and a byte-order mark', async ({ page }) => {
  await page.goto('/de/depreciation-calculator');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /CSV/ }).click()]);
  const text = fs.readFileSync(await download.path(), 'utf8');
  expect(text.startsWith('\uFEFFJahr,Abschreibung')).toBe(true);
});
