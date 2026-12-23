import { expect, test } from '@playwright/test';

const PAGES: [string, string][] = [
  ['daily-compound-interest-calculator', '$10,512.67'],
  ['apy-calculator', '5.12%'],
  ['money-market-account-calculator', '$25,402.33'],
  ['sip-calculator', '$1,161,695.38'],
  ['stock-average-calculator', '$46.67'],
  ['forex-compounding-calculator', '$1,795.86'],
];

test('growth calculators show results without errors or overflow', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  for (const [slug, main] of PAGES) {
    await page.goto(`/${slug}`);
    await expect(page.getByTestId('gr-main'), slug).toHaveText(main);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), slug).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});

test('stock purchases can be added', async ({ page }) => {
  await page.goto('/stock-average-calculator');
  await page.getByRole('button', { name: 'Add purchase' }).click();
  await page.getByLabel('Shares').nth(2).fill('150');
  await page.getByLabel('Price per share').nth(2).fill('30');
  await expect(page.getByTestId('gr-main')).toHaveText('$38.33');
});

test('forex projection supports recurring contributions and losses', async ({ page }) => {
  await page.goto('/forex-compounding-calculator');
  await page.getByLabel('Return per period (%)', { exact: true }).fill('-10');
  await page.getByLabel('Number of periods').fill('2');
  await page.getByLabel('Recurring deposit').fill('100');
  await expect(page.getByTestId('gr-main')).toHaveText('$1,000.00');
  await page.getByLabel('Deposit timing').selectOption('start');
  await expect(page.getByTestId('gr-main')).toHaveText('$981.00');
  await page.getByLabel('Currency').selectOption('EUR');
  await expect(page.getByTestId('gr-main')).toHaveText('€981.00');
});

test('forex annual rate is independent of compounding frequency and export contains the schedule', async ({ page }) => {
  await page.goto('/forex-compounding-calculator');
  await page.getByLabel('Rate basis').selectOption('annual');
  await page.getByLabel('Effective annual return (%)', { exact: true }).fill('12');
  await expect(page.getByTestId('gr-main')).toHaveText('$1,120.00');
  await page.getByLabel('Compounding frequency').selectOption('4');
  await page.getByLabel('Number of periods').fill('4');
  await expect(page.getByTestId('gr-main')).toHaveText('$1,120.00');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download CSV' }).click();
  expect((await download).suggestedFilename()).toBe('forex-projection.csv');
  await expect(page.getByRole('table').locator('tbody tr')).toHaveCount(4);
});

test('APY converts nominal and effective rates and projects deposits', async ({ page }) => {
  await page.goto('/apy-calculator');
  await expect(page.getByTestId('gr-main')).toHaveText('5.12%');
  await page.getByLabel('Rate basis').selectOption('apy');
  await page.getByLabel('APY (%)', {exact: true}).fill('12');
  await expect(page.getByTestId('deposit-apr')).toHaveText('11.39%');
  await expect(page.getByTestId('deposit-balance')).toHaveText('$11,200.00');
  await page.getByLabel('Compounding frequency').selectOption('1');
  await expect(page.getByTestId('deposit-apr')).toHaveText('12.00%');
  await expect(page.getByTestId('deposit-balance')).toHaveText('$11,200.00');
});

test('money market account supports partial years and flexible deposit frequency', async ({ page }) => {
  await page.goto('/money-market-account-calculator');
  await page.getByLabel('APY (%)', {exact: true}).fill('0');
  await page.getByLabel('Years', {exact: true}).fill('0');
  await page.getByLabel('Additional months').fill('6');
  await page.getByLabel('Deposit frequency').selectOption('3');
  await expect(page.getByTestId('gr-main')).toHaveText('$10,400.00');
  await expect(page.getByRole('table').locator('tbody tr')).toHaveCount(6);
});

test('daily compounding supports weekday calendars and partial reinvestment', async ({page}) => {
  await page.goto('/daily-compound-interest-calculator');
  await page.getByLabel('Starting amount').fill('1000');
  await page.getByLabel('Rate basis').selectOption('daily');
  await page.getByLabel('Daily rate (%)', {exact: true}).fill('10');
  await page.getByLabel('Number of days').fill('3');
  await page.getByLabel('Days to compound').selectOption('weekdays');
  await page.getByLabel('Start date').fill('2026-12-18');
  await page.getByLabel('Reinvest positive earnings (%)').fill('50');
  await expect(page.getByTestId('daily-active-days')).toHaveText('1');
  await expect(page.getByTestId('gr-main')).toHaveText('$1,050.00');
  await expect(page.getByTestId('daily-paid-out')).toHaveText('$50.00');
  await page.getByLabel('Days to compound').selectOption('all');
  await expect(page.getByTestId('gr-main')).toHaveText('$1,157.63');
});

test('finance articles render as localized, visible educational content', async ({ page }) => {
  await page.goto('/forex-compounding-calculator');
  await expect(page.getByRole('heading', {name: 'How forex compounding works'})).toBeVisible();
  await expect(page.getByRole('heading', {name: 'A worked forex projection'})).toBeVisible();
  await page.goto('/es/apy-calculator');
  await expect(page.getByRole('heading', {name: 'Qué mide la rentabilidad anual efectiva'})).toBeVisible();
  await expect(page.getByRole('heading', {name: 'Ejemplo de frecuencia de capitalización'})).toBeVisible();
});

test('SIP supports annual step-ups and purchasing power', async ({page}) => {
  await page.goto('/sip-calculator');
  await page.getByLabel('Regular investment').fill('100');
  await page.getByLabel('Expected return per year (%)').fill('0');
  await page.getByLabel('Years', {exact:true}).fill('2');
  await page.getByLabel('Annual increase in investment (%)').fill('10');
  await expect(page.getByTestId('gr-main')).toHaveText('$2,520.00');
  await expect(page.getByTestId('sip-paid')).toHaveText('$2,520.00');
  await page.getByLabel('Expected annual inflation (%)').fill('5');
  await expect(page.getByTestId('sip-real')).toHaveText('$2,285.71');
});

test('stock position includes purchase and sale costs', async ({page}) => {
  await page.goto('/stock-average-calculator');
  await page.getByLabel('Purchase fee', {exact:true}).nth(0).fill('10');
  await page.getByLabel('Purchase fee', {exact:true}).nth(1).fill('20');
  await page.getByLabel('Estimated fee to sell all shares').fill('15');
  await expect(page.getByTestId('gr-main')).toHaveText('$46.87');
  await expect(page.getByTestId('stock-break-even')).toHaveText('$46.97');
  await page.getByLabel('Current price (optional)').fill('60');
  await expect(page.getByTestId('stock-gain')).toHaveText('$1,955.00');
});
