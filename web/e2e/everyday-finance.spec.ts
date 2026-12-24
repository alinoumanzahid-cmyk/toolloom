import { expect, test } from '@playwright/test';

test('tax quantities, discount quantities, and additional annual pay', async ({page}) => {
  await page.goto('/sales-tax-calculator');
  await page.getByLabel('Quantity',{exact:true}).fill('3');
  await expect(page.getByTestId('r-net')).toHaveText('300.00');
  await expect(page.getByTestId('r-gross')).toHaveText('321.00');
  await page.goto('/discount-calculator');
  await page.getByLabel('Quantity',{exact:true}).fill('2');
  await expect(page.getByTestId('disc-total')).toHaveText('120.00');
  await page.goto('/salary-calculator');
  await page.getByLabel('Annual bonus or additional pay').fill('3000');
  await expect(page.getByTestId('sal-yearly')).toHaveText('55,000.00');
});

test('trip return and passenger sharing, excluded tip amounts, reverse percentage', async ({page}) => {
  await page.goto('/fuel-cost-calculator');
  await page.getByLabel('Round trip',{exact:true}).check();
  await expect(page.getByTestId('fuel-cost')).toHaveText('67.20');
  await page.getByLabel('Number of travellers').fill('2');
  await expect(page.getByText('Cost per traveller',{exact:true})).toBeVisible();
  await page.goto('/tip-calculator');
  await page.getByLabel('Bill amount excluded from tip').fill('5');
  await expect(page.getByTestId('tip-amount')).toHaveText('14.40');
  await page.goto('/percentage-calculator');
  const reverse=page.getByRole('region',{name:'Find the original value before a percentage change'});
  await reverse.getByLabel('New value (Y)').fill('80');
  await reverse.getByLabel('Percent (%)').fill('20');
  await expect(reverse.getByTestId('result')).toHaveText('100');
});

test('currency conversion estimates the amount after fees', async ({page}) => {
  const rates=Object.fromEntries(['USD','PKR','EUR','GBP','INR','AED','SAR','CAD','AUD','JPY','CNY','CHF','TRY','BDT','BRL','MXN','KRW','ZAR','SGD','HKD'].map(code=>[code,code==='PKR'?280:1]));
  await page.route('https://open.er-api.com/v6/latest/USD',route=>route.fulfill({json:{result:'success',base_code:'USD',rates,time_last_update_utc:'test'},headers:{'access-control-allow-origin':'*'}}));
  await page.goto('/currency-converter');
  await expect(page.getByTestId('fx-result')).toContainText('28,000');
  await page.getByLabel('Estimated conversion fee (%)').fill('2');
  await expect(page.getByText('27,440 PKR',{exact:true})).toBeVisible();
});
