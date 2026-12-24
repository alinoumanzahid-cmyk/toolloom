import { expect, test } from '@playwright/test';

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

test.describe('bmi calculator', () => {
  test('metric and imperial', async ({ page }) => {
    await page.goto('/bmi-calculator');
    await page.getByLabel('Weight (kg)').fill('70');
    await page.getByLabel('Height (cm)').fill('175');
    await expect(page.getByTestId('bmi-value')).toHaveText('22.9');
    await expect(page.getByTestId('bmi-category')).toHaveText('Normal weight');
    await expect(page.getByTestId('bmi-range')).toHaveText('56.7 to 76.3 kg');
    await page.getByRole('button', { name: /Imperial/ }).click();
    await page.getByLabel('Weight (lb)').fill('200');
    await page.getByLabel('Height (ft)').fill('6');
    await page.getByLabel('Height (in)').fill('0');
    await expect(page.getByTestId('bmi-value')).toHaveText('27.1');
    await expect(page.getByTestId('bmi-category')).toHaveText('Overweight');
  });
  test('rejects impossible numbers', async ({ page }) => {
    await page.goto('/bmi-calculator');
    await page.getByLabel('Weight (kg)').fill('70');
    await page.getByLabel('Height (cm)').fill('0');
    await expect(page.getByText('Height must be above zero')).toBeVisible();
    await page.getByLabel('Height (cm)').fill('17');
    await expect(page.getByText('look too large or too small')).toBeVisible();
  });
});

test.describe('compound interest calculator', () => {
  test('grows a balance and shows the yearly table', async ({ page }) => {
    await page.goto('/compound-interest-calculator');
    await page.getByLabel('Starting amount').fill('1000');
    await page.getByLabel(/^Interest rate/).fill('5');
    await page.getByLabel('Number of years').fill('10');
    await expect(page.getByTestId('ci-final')).toHaveText('$1,647.01');
    await expect(page.getByTestId('ci-contributed')).toHaveText('$1,000.00');
    await expect(page.getByTestId('ci-interest')).toHaveText('$647.01');
    await expect(page.locator('tbody tr')).toHaveCount(10);
    await page.getByLabel(/^Monthly deposit/).fill('100');
    await expect(page.getByTestId('ci-contributed')).toHaveText('$13,000.00');
  });
  test('extra options: withdrawals, inflation, rate comparison and doubling time', async ({ page }) => {
    await page.goto('/compound-interest-calculator');
    await page.getByLabel('Starting amount').fill('1200');
    await page.getByLabel(/^Interest rate/).fill('0');
    await page.getByLabel('Number of years').fill('2');
    await page.locator('.more-options > summary').click();
    await page.getByLabel(/^Recurring withdrawal/).fill('100');
    await expect(page.getByTestId('ci-final')).toHaveText('$0.00');
    await expect(page.getByTestId('ci-withdrawn')).toHaveText('$1,200.00');
    await expect(page.getByTestId('ci-empty')).toContainText('1 years 1 months');
    await page.getByLabel(/^Recurring withdrawal/).fill('');
    await page.getByLabel(/^Inflation rate/).fill('100');
    await expect(page.getByTestId('ci-real')).toHaveText('$300.00');
    await page.getByLabel(/^Interest rate/).fill('7');
    await expect(page.getByTestId('ci-double')).toHaveText('10 years 0 months');
    await page.getByLabel(/^Compare rates/).fill('2');
    await expect(page.locator('dt', { hasText: 'Final balance at 9.00%' })).toBeVisible();
    await page.getByLabel('Show').selectOption('month');
    await expect(page.locator('tbody tr')).toHaveCount(24);
  });
  test('validates input', async ({ page }) => {
    await page.goto('/compound-interest-calculator');
    await page.getByLabel('Starting amount').fill('1000');
    await page.getByLabel(/^Interest rate/).fill('150');
    await page.getByLabel('Number of years').fill('5');
    await expect(page.getByText('between 0 and 100')).toBeVisible();
  });
});

test.describe('roas calculator', () => {
  test('roas, break-even and profit', async ({ page }) => {
    await page.goto('/roas-calculator');
    await page.getByLabel('Ad spend').fill('2000');
    await page.getByLabel('Revenue from ads').fill('5000');
    await expect(page.getByTestId('roas-roas')).toHaveText('2.5x');
    await expect(page.getByTestId('roas-return')).toHaveText('250%');
    await expect(page.getByTestId('roas-acos')).toHaveText('40%');
    await expect(page.getByTestId('roas-breakeven')).toHaveCount(0);
    await page.getByLabel(/^Profit margin/).fill('40');
    await expect(page.getByTestId('roas-breakeven')).toHaveText('2.5x');
    await expect(page.getByTestId('roas-profit')).toHaveText('0.00');
  });
  test('zero spend is rejected', async ({ page }) => {
    await page.goto('/roas-calculator');
    await page.getByLabel('Ad spend').fill('0');
    await page.getByLabel('Revenue from ads').fill('100');
    await expect(page.getByText('Ad spend must be above zero')).toBeVisible();
  });
});

test.describe('salary calculator', () => {
  test('converts pay and estimates take-home', async ({ page }) => {
    await page.goto('/salary-calculator');
    await page.getByLabel('Pay amount').fill('25');
    await page.getByRole('combobox').filter({ has: page.locator('option[value="hour"]') }).selectOption('hour');
    await expect(page.getByTestId('sal-yearly')).toHaveText('52,000.00');
    await expect(page.getByTestId('sal-monthly')).toHaveText('4,333.33');
    await expect(page.getByTestId('sal-weekly')).toHaveText('1,000.00');
    await expect(page.getByTestId('sal-daily')).toHaveText('200.00');
    await page.getByLabel('Hours per week').fill('20');
    await expect(page.getByTestId('sal-yearly')).toHaveText('26,000.00');
    await page.getByLabel('Hours per week').fill('40');
    await page.getByLabel(/^Tax rate/).fill('20');
    await page.getByLabel(/^Other deductions/).fill('5');
    await expect(page.getByTestId('take-tax')).toHaveText('10,400.00');
    await expect(page.getByTestId('take-deductions')).toHaveText('2,600.00');
    await expect(page.getByTestId('take-net')).toHaveText('39,000.00');
    await expect(page.getByTestId('take-monthly')).toHaveText('3,250.00');
  });
  test('validates schedule and rates', async ({ page }) => {
    await page.goto('/salary-calculator');
    await page.getByLabel('Pay amount').fill('1000');
    await page.getByLabel('Days per week').fill('9');
    await expect(page.getByText('Days per week must be above 0')).toBeVisible();
    await page.getByLabel('Days per week').fill('5');
    await page.getByLabel(/^Tax rate/).fill('70');
    await page.getByLabel(/^Other deductions/).fill('40');
    await expect(page.getByText('cannot be more than 100 percent')).toBeVisible();
  });
});
