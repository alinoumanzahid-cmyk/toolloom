import { expect, test } from '@playwright/test';

test.describe('visitor from Germany', () => {
  test.use({ extraHTTPHeaders: { 'x-vercel-ip-country': 'DE' } });

  test('VAT starts at 19% in euros and a chosen region is remembered', async ({ page }) => {
    await page.goto('/vat-calculator');
    await expect(page.getByTestId('region')).toHaveValue('de');
    await expect(page.getByTestId('r-gross')).toHaveText('€119.00');
    await page.getByTestId('region').selectOption('gb');
    await expect(page.getByTestId('r-gross')).toHaveText('£120.00');
    await page.reload();
    await expect(page.getByTestId('region')).toHaveValue('gb');
  });

  test('every region page shows the menu without overflow or errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    for (const path of ['/vat-calculator', '/gst-calculator', '/sales-tax-calculator', '/salary-calculator', '/mortgage-calculator', '/house-affordability-calculator', '/rent-calculator', '/auto-loan-calculator', '/fuel-cost-calculator', '/bmi-calculator', '/de/mortgage-calculator']) {
      await page.goto(path);
      await expect(page.getByTestId('region'), path).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), path).toBeLessThanOrEqual(0);
    }
    expect(errors).toEqual([]);
  });
});

test.describe('visitor from the United States', () => {
  test.use({ extraHTTPHeaders: { 'x-vercel-ip-country': 'US' } });

  test('fuel uses miles and gallons, BMI uses pounds', async ({ page }) => {
    await page.goto('/fuel-cost-calculator');
    await expect(page.getByTestId('fuel-cost')).toHaveText('$34.29');
    await page.goto('/bmi-calculator');
    await expect(page.getByTestId('bmi-value')).toHaveText('23.6');
  });
});

test('tools without a region have no menu', async ({ page }) => {
  await page.goto('/loan-emi-calculator');
  await expect(page.getByTestId('region')).toHaveCount(0);
});
