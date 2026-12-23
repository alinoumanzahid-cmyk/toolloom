import { expect, test } from '@playwright/test';

const PAGES: [string, string][] = [
  ['daily-compound-interest-calculator', '10,512.67'],
  ['apy-calculator', '5.12%'],
  ['money-market-account-calculator', '25,402.33'],
  ['sip-calculator', '1,161,695.38'],
  ['stock-average-calculator', '46.67'],
  ['forex-compounding-calculator', '1,795.86'],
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
  await expect(page.getByTestId('gr-main')).toHaveText('38.33');
});
