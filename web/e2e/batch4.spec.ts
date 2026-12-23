import { expect, test } from '@playwright/test';

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

test.describe('roi calculator', () => {
  test('roi and annualized return', async ({ page }) => {
    await page.goto('/roi-calculator');
    await page.getByLabel('Amount invested').fill('1000');
    await page.getByLabel('Final value').fill('1500');
    await expect(page.getByTestId('roi-profit')).toHaveText('$500.00');
    await expect(page.getByTestId('roi-roi')).toHaveText('50%');
    await expect(page.getByTestId('roi-annual')).toHaveCount(0);
    await page.getByLabel(/^Years held/).fill('3');
    await expect(page.getByTestId('roi-annual')).toHaveText('14.47%');
  });
  test('loss and invalid input', async ({ page }) => {
    await page.goto('/roi-calculator');
    await page.getByLabel('Amount invested').fill('5000');
    await page.getByLabel('Final value').fill('4000');
    await expect(page.getByTestId('roi-roi')).toHaveText('-20%');
    await page.getByLabel('Amount invested').fill('0');
    await expect(page.getByText('must be above zero')).toBeVisible();
  });
});

test.describe('fuel cost calculator', () => {
  test('metric trip', async ({ page }) => {
    await page.goto('/fuel-cost-calculator');
    await page.getByLabel(/^Distance(?! unit)/).fill('300');
    await page.getByLabel(/^Fuel economy/).fill('7.5');
    await page.getByLabel(/^Fuel price/).fill('1.5');
    await expect(page.getByTestId('fuel-litres')).toHaveText('22.5 litres');
    await expect(page.getByTestId('fuel-cost')).toHaveText('33.75');
    await expect(page.getByTestId('fuel-per')).toHaveText('0.11');
  });
  test('US miles, MPG and price per gallon', async ({ page }) => {
    await page.goto('/fuel-cost-calculator');
    await page.getByLabel(/^Distance(?! unit)/).fill('250');
    await page.getByLabel(/^Distance unit/).selectOption('mi');
    await page.getByLabel(/^Fuel economy/).fill('30');
    await page.getByLabel(/^Economy unit/).selectOption('mpgus');
    await page.getByLabel(/^Fuel price/).fill('3.5');
    await page.getByLabel(/^Price unit/).selectOption('usgal');
    await expect(page.getByTestId('fuel-cost')).toHaveText('29.17');
    await expect(page.getByText('Cost per mile', { exact: true })).toBeVisible();
    await page.getByLabel(/^Fuel economy/).fill('0');
    await expect(page.getByText('economy must be above zero')).toBeVisible();
  });
});

test.describe('storage calculator', () => {
  test('converts decimal to binary', async ({ page }) => {
    await page.goto('/storage-calculator');
    const c = page.getByRole('region', { name: 'Convert storage sizes' });
    await expect(page.getByTestId('st-converted')).toContainText('476.8371582');
    await c.getByLabel(/^Size/).fill('1');
    await c.getByLabel(/^From unit/).selectOption('GiB');
    await c.getByLabel(/^To unit/).selectOption('MiB');
    await expect(page.getByTestId('st-converted')).toContainText('1,024');
  });
  test('how many files fit', async ({ page }) => {
    await page.goto('/storage-calculator');
    const f = page.getByRole('region', { name: 'How many files fit' });
    await f.getByLabel(/^Drive or card capacity/).fill('64');
    await f.getByLabel(/^Size of one file/).fill('5');
    await expect(page.getByTestId('st-count')).toHaveText('12,800 files fit');
    await f.getByLabel(/^Size of one file/).fill('0');
    await expect(f.getByText('must be above zero')).toBeVisible();
  });
});

test('ROI includes fees and cash income', async ({page}) => {
  await page.goto('/roi-calculator');
  await page.getByLabel('Purchase fee').fill('10');
  await page.getByLabel('Estimated selling fee').fill('20');
  await page.getByLabel('Additional cash income').fill('100');
  await expect(page.getByTestId('roi-profit')).toHaveText('$570.00');
  await expect(page.getByTestId('roi-roi')).toHaveText('56.44%');
});
