import { expect, test, type Page } from '@playwright/test';

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});
const fill = (page: Page, label: string | RegExp, v: string) => page.getByLabel(label).fill(v);
const r = (page: Page, id: string) => page.getByTestId(`r-${id}`);

test('etsy fee calculator', async ({ page }) => {
  await page.goto('/etsy-fee-calculator');
  await expect(page.getByLabel(/^Item price/)).toHaveValue('25'); // opens with a worked example
  await expect(r(page, 'profit')).toBeVisible();
  await fill(page, /^Item price/, '25');
  await fill(page, /^Shipping you pay/, '4.5');
  await fill(page, /^Cost of the item/, '7');
  await expect(r(page, 'transaction')).toHaveText('1.63');
  await expect(r(page, 'processing')).toHaveText('1.00');
  await expect(r(page, 'fees')).toHaveText('2.83');
  await expect(r(page, 'profit')).toHaveText('10.67');
  await expect(r(page, 'margin')).toHaveText('42.68%');
  await fill(page, /^Offsite Ads fee \(%\)/, '15');
  await expect(r(page, 'offsite')).toHaveText('3.75');
  await fill(page, /^Offsite Ads fee \(%\)/, '150');
  await expect(page.locator('.error')).toContainText('cannot be more than 100');
});

test('ebay fee calculator', async ({ page }) => {
  await page.goto('/ebay-fee-calculator');
  await fill(page, /^Item price/, '40');
  await fill(page, /^Shipping you charge/, '5');
  await fill(page, /^What the item cost/, '15');
  await fill(page, /^Shipping you pay/, '5');
  await expect(r(page, 'finalValue')).toHaveText('6.12');
  await expect(r(page, 'perOrder')).toHaveText('0.40');
  await expect(r(page, 'profit')).toHaveText('18.48');
  await expect(r(page, 'margin')).toHaveText('41.07%');
});

test('amazon fba calculator', async ({ page }) => {
  await page.goto('/amazon-fba-calculator');
  await fill(page, /^Selling price/, '29.99');
  await fill(page, /^Cost of the product/, '8');
  await fill(page, /^FBA fulfilment fee/, '5.4');
  await fill(page, /^Shipping to Amazon/, '0.5');
  await fill(page, /^Storage fees/, '0.1');
  await fill(page, /^Advertising/, '2');
  await expect(r(page, 'profit')).toHaveText('9.49');
  await expect(r(page, 'margin')).toHaveText('31.64%');
  await expect(r(page, 'roi')).toHaveText('118.63%');
  await expect(r(page, 'breakEven')).toHaveText('18.82');
});

test('shopify profit calculator', async ({ page }) => {
  await page.goto('/shopify-profit-calculator');
  await fill(page, /^Product price/, '49');
  await fill(page, /^Shipping you charge/, '5');
  await fill(page, /^Shipping you pay/, '6');
  await fill(page, /^Product cost/, '18');
  await fill(page, /^Packaging/, '1');
  await fill(page, /^Ad cost per order/, '8');
  await expect(r(page, 'profit')).toHaveText('18.74');
  await expect(r(page, 'monthly')).toHaveText('1,874.00');
});

test('break-even calculator', async ({ page }) => {
  await page.goto('/break-even-calculator');
  await fill(page, /^Fixed costs/, '5000');
  await fill(page, /^Selling price/, '50');
  await fill(page, /^Variable cost/, '30');
  await expect(r(page, 'units')).toHaveText('250');
  await expect(r(page, 'revenue')).toHaveText('12,500.00');
  await fill(page, /^Profit you want/, '2000');
  await expect(r(page, 'units')).toHaveText('350');
  await fill(page, /^Variable cost/, '55');
  await expect(page.locator('.error')).toContainText('must be higher than the variable cost');
});

test('roas break-even calculator', async ({ page }) => {
  await page.goto('/roas-break-even-calculator');
  await fill(page, /^Selling price/, '50');
  await fill(page, /^Product cost/, '15');
  await fill(page, /^Shipping and packaging/, '5');
  await fill(page, /^Payment or marketplace fee/, '2.9');
  await fill(page, /^Fixed fee per order/, '0.3');
  await expect(r(page, 'breakEvenRoas')).toHaveText('1.77x');
  await expect(r(page, 'breakEvenCpa')).toHaveText('28.25');
  await fill(page, /^Profit you want after ads/, '10');
  await expect(r(page, 'targetRoas')).toHaveText('2.15x');
  await expect(r(page, 'targetCpa')).toHaveText('23.25');
  await fill(page, /^Profit you want after ads/, '60');
  await expect(page.locator('.error')).toContainText('higher than the margin before ads');
  await fill(page, /^Product cost/, '48');
  await expect(page.locator('.error')).toContainText('can never break even');
});

test('vat, sales tax and gst calculators', async ({ page }) => {
  await page.goto('/vat-calculator');
  await fill(page, /^Price/, '100');
  await expect(r(page, 'gross')).toHaveText('120.00');
  await page.getByLabel('Remove VAT from a price').check();
  await expect(r(page, 'net')).toHaveText('83.33');
  await expect(r(page, 'tax')).toHaveText('16.67');
  await page.goto('/sales-tax-calculator');
  await fill(page, /^Price/, '19.99');
  await page.getByRole('button', { name: '8.25%' }).click();
  await expect(r(page, 'tax')).toHaveText('1.65');
  await expect(r(page, 'gross')).toHaveText('21.64');
  await page.goto('/gst-calculator');
  await fill(page, /^Price/, '1000');
  await page.getByRole('button', { name: '18%' }).click();
  await page.getByLabel(/Split the tax into CGST and SGST/).check();
  await expect(r(page, 'half1')).toHaveText('90.00');
  await expect(r(page, 'half2')).toHaveText('90.00');
  await expect(r(page, 'gross')).toHaveText('1,180.00');
  await fill(page, /^GST rate/, '101');
  await expect(page.locator('.error')).toContainText('between 0 and 100');
});

test('shipping cost calculator', async ({ page }) => {
  await page.goto('/shipping-cost-calculator');
  await fill(page, /^Length/, '40');
  await fill(page, /^Width/, '30');
  await fill(page, /^Height/, '20');
  await fill(page, /^Weight/, '3');
  await fill(page, /^Base fee/, '4');
  await fill(page, /^Rate per kg/, '2.5');
  await fill(page, /^Handling/, '1');
  await expect(r(page, 'dim')).toHaveText('4.8 kg');
  await expect(r(page, 'chargeable')).toContainText('4.8 kg (volumetric)');
  await expect(r(page, 'billable')).toHaveText('5 kg');
  await expect(r(page, 'charge')).toHaveText('17.50');
  await fill(page, /^Weight/, '9');
  await expect(r(page, 'charge')).toHaveText('27.50');
  await page.getByLabel('Inches and pounds').check();
  await expect(page.getByLabel(/^Length \(in\)/)).toBeVisible();
});

test('merchant currency, cost export and sales volume scenarios', async ({ page }) => {
  await page.goto('/etsy-fee-calculator');
  await expect(r(page,'totalCost')).toBeVisible();
  await page.getByLabel('Currency').selectOption('USD');
  await expect(r(page,'profit')).toContainText('$');
  await expect(page.getByRole('button',{name:/download/i})).toBeVisible();
  await page.goto('/break-even-calculator');
  await page.getByLabel('Expected units sold').fill('400');
  await expect(r(page,'expectedProfit')).toHaveText('1,000.00');
  await page.goto('/shipping-cost-calculator');
  await fill(page,/^Length/,'40');
  await fill(page,/^Width/,'30');
  await fill(page,/^Height/,'20');
  await fill(page,/^Weight/,'3');
  await fill(page,/^Rate per kg/,'2');
  await fill(page,/^Number of parcels/,'3');
  await expect(r(page,'shipmentTotal')).toHaveText('30.00');
});
