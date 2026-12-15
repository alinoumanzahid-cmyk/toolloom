import { expect, test } from '@playwright/test';

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

test.describe('date difference', () => {
  test('years, months, days and totals', async ({ page }) => {
    await page.goto('/date-difference-calculator');
    await page.getByLabel('Start date').fill('2000-01-15');
    await page.getByLabel('End date').fill('2026-12-15');
    await expect(page.getByTestId('dd-main')).toHaveText('26 years, 11 months, 0 days');
    await expect(page.getByTestId('dd-days')).toHaveText('9,831');
    await expect(page.getByTestId('dd-weeks')).toHaveText('1,404 weeks, 3 days');
    await expect(page.getByTestId('dd-months')).toHaveText('323');
  });
  test('weekdays, swapped dates and singular words', async ({ page }) => {
    await page.goto('/date-difference-calculator');
    await page.getByLabel('Start date').fill('2026-05-04');
    await page.getByLabel('End date').fill('2026-05-18');
    await expect(page.getByTestId('dd-weekdays')).toHaveText('10');
    await page.getByLabel('Start date').fill('2026-12-15');
    await page.getByLabel('End date').fill('2026-12-14');
    await expect(page.getByTestId('dd-main')).toHaveText('0 years, 0 months, 1 day');
    await expect(page.getByText('dates were swapped')).toBeVisible();
  });
});

test.describe('character counter', () => {
  test('counts and checks the limit', async ({ page }) => {
    await page.goto('/character-counter');
    await page.getByLabel('Your text').fill('Hello, world!');
    await expect(page.getByTestId('stat-characters')).toHaveText('13');
    await expect(page.getByTestId('stat-characters-no-spaces-')).toHaveText('12');
    await expect(page.getByTestId('stat-punctuation')).toHaveText('2');
    await expect(page.getByTestId('limit-line')).toHaveText('267 characters left');
    await page.getByLabel('Limit').selectOption('title');
    await page.getByLabel('Your text').fill('x'.repeat(65));
    await expect(page.getByTestId('limit-line')).toHaveText('5 over the limit');
  });
  test('custom limit and clear', async ({ page }) => {
    await page.goto('/character-counter');
    await page.getByLabel('Limit').selectOption('custom');
    await page.getByLabel('Custom limit (characters)').fill('10');
    await page.getByLabel('Your text').fill('abc');
    await expect(page.getByTestId('limit-line')).toHaveText('7 characters left');
    await page.getByLabel('Custom limit (characters)').fill('0');
    await expect(page.getByTestId('limit-line')).toContainText('whole number above zero');
    await page.getByRole('button', { name: 'Clear' }).click();
    await expect(page.getByTestId('stat-characters')).toHaveText('0');
  });
});

test.describe('profit margin calculator', () => {
  test('profit, margin and markup', async ({ page }) => {
    await page.goto('/profit-margin-calculator');
    const c = page.getByRole('region', { name: 'Profit from cost and price' });
    await c.getByLabel('Cost').fill('60');
    await c.getByLabel('Selling price').fill('100');
    await expect(page.getByTestId('pf-profit')).toHaveText('40.00');
    await expect(page.getByTestId('pf-margin')).toHaveText('40%');
    await expect(page.getByTestId('pf-markup')).toHaveText('66.67%');
    await c.getByLabel('Selling price').fill('0');
    await expect(page.getByTestId('pf-margin')).toHaveText('Not defined');
  });
  test('price for a target margin or markup, and invalid margin', async ({ page }) => {
    await page.goto('/profit-margin-calculator');
    const t = page.getByRole('region', { name: 'Price for a target' });
    await t.getByLabel('Cost').fill('60');
    await t.getByLabel('Target margin (%)').fill('40');
    await expect(page.getByTestId('pt-price')).toHaveText('100.00');
    await expect(page.getByTestId('pt-profit')).toHaveText('40.00');
    await t.getByLabel('Target based on').selectOption('markup');
    await t.getByLabel('Target markup (%)').fill('40');
    await expect(page.getByTestId('pt-price')).toHaveText('84.00');
    await t.getByLabel('Target based on').selectOption('margin');
    await t.getByLabel('Target margin (%)').fill('100');
    await expect(t.getByText('below 100%')).toBeVisible();
  });
});
