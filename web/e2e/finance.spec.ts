import { expect, test } from '@playwright/test';

test('finance tools show the expected figures without side scrolling', async ({ page }) => {
  for (const [slug, main] of [['finance', '$50,969.84'], ['interest-rate', '7.420%'], ['simple-interest', '$900.00'], ['apr', '6.741%'], ['irr', '15.322%'], ['bond', '$925.61']]) {
    await page.goto(`/${slug}-calculator`);
    await expect(page.getByTestId('ft-main'), slug).toHaveText(main);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), slug).toBeLessThanOrEqual(0);
  }
});

test('finance calculator solves for the payment, and bond yield from price', async ({ page }) => {
  await page.goto('/finance-calculator');
  await page.getByLabel('Find').selectOption('pmt');
  await page.getByLabel('Present value (amount now)', { exact: true }).fill('5000');
  await page.getByLabel('Interest rate per year (%)', { exact: true }).fill('5');
  await page.getByLabel('Number of periods', { exact: true }).fill('60');
  await expect(page.getByTestId('ft-main')).toHaveText('$640.87');
  await page.goto('/bond-calculator');
  await page.getByLabel('What to find').selectOption('yield');
  await page.getByLabel('Term (years)', { exact: true }).fill('5');
  await expect(page.getByTestId('ft-main')).toHaveText('6.178%');
});

test('finance tools are translated', async ({ page }) => {
  await page.goto('/de/irr-calculator');
  await expect(page.getByLabel('Abzinsungssatz je Periode (%)')).toBeVisible();
  await expect(page.getByTestId('ft-main')).toHaveText('15.322%');
});

test('simple interest solves the missing variable and supports day-count conventions', async ({page}) => {
  await page.goto('/simple-interest-calculator');
  await page.getByLabel('Find').selectOption('rate');
  await expect(page.getByTestId('ft-main')).toHaveText('6.000%');
  await page.getByLabel('Find').selectOption('interest');
  await page.getByLabel('Time unit').selectOption('days');
  await page.getByLabel('Time', {exact:true}).fill('180');
  await page.getByLabel('Days per year').selectOption('360');
  await expect(page.getByTestId('ft-main')).toHaveText('$150.00');
});

test('finance calculator applies beginning-of-period contributions', async ({page}) => {
  await page.goto('/finance-calculator');
  await page.getByLabel('Present value (amount now)', {exact:true}).fill('0');
  await page.getByLabel('Payment each period', {exact:true}).fill('100');
  await page.getByLabel('Number of periods', {exact:true}).fill('2');
  await page.getByLabel('Interest rate per year (%)', {exact:true}).fill('12');
  await page.getByLabel('Deposit timing').selectOption('start');
  await expect(page.getByTestId('ft-main')).toHaveText('$203.01');
});
