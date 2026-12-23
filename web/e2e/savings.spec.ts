import { expect, test } from '@playwright/test';

const PAGES: [string, string][] = [
  ['savings-calculator', '$36,904.12'],
  ['savings-goal-calculator', '$264.84'],
  ['savings-withdrawal-calculator', '10 years 2 months'],
  ['how-long-to-save-calculator', '2 years 5 months'],
  ['future-value-calculator', '$31,998.32'],
  ['investment-calculator', '$300,850.72'],
];

test('savings calculators show results without errors or overflow', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  for (const [slug, main] of PAGES) {
    await page.goto(`/${slug}`);
    await expect(page.getByTestId('sv-main'), slug).toHaveText(main);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), slug).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});

test('savings supports APY and partial years with a schedule', async ({page}) => {
  await page.goto('/savings-calculator');
  await page.getByLabel('Rate basis').selectOption('apy');
  await page.getByLabel('APY (%)', {exact:true}).fill('0');
  await page.getByLabel('Years', {exact:true}).fill('0');
  await page.getByLabel('Additional months').fill('6');
  await expect(page.getByTestId('sv-main')).toHaveText('$6,200.00');
  await expect(page.getByRole('table').locator('tbody tr')).toHaveCount(6);
  await page.getByLabel('Currency').selectOption('EUR');
  await expect(page.getByTestId('sv-main')).toHaveText('€6,200.00');
});

test('withdrawal distinguishes depletion after a century from indefinite withdrawals', async ({page}) => {
  await page.goto('/savings-withdrawal-calculator');
  await page.getByLabel('Monthly withdrawal').fill('333.34');
  await expect(page.getByTestId('sv-main')).toHaveText('More than 100 years');
  await page.getByLabel('Monthly withdrawal').fill('300');
  await expect(page.getByTestId('sv-main')).toHaveText('Indefinitely');
});
