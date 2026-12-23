import { expect, test } from '@playwright/test';

const PAGES: [string, string][] = [
  ['savings-calculator', '36,904.12'],
  ['savings-goal-calculator', '264.83'],
  ['savings-withdrawal-calculator', '10 years 2 months'],
  ['how-long-to-save-calculator', '2 years 5 months'],
  ['future-value-calculator', '31,998.32'],
  ['investment-calculator', '300,850.72'],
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
