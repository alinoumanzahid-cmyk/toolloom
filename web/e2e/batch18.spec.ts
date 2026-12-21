import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

test.describe('calculators', () => {
  test('average: all statistics and errors', async ({ page }) => {
    await page.goto('/average-calculator');
    await expect(page.getByTestId('avg-mean')).toHaveText('18.666667');
    await expect(page.getByTestId('avg-median')).toHaveText('16.5');
    await expect(page.getByTestId('avg-mode')).toHaveText('15');
    await page.getByTestId('avg-input').fill('1 2 3 4 5');
    await expect(page.getByTestId('avg-mean')).toHaveText('3');
    await expect(page.getByTestId('avg-mode')).toContainText('None');
    await expect(page.getByTestId('avg-range')).toContainText('4');
    await expect(page.getByTestId('avg-ssd')).toHaveText('1.581139');
    await page.getByTestId('avg-input').fill('1, two');
    await expect(page.getByText('"two" is not a number.')).toBeVisible();
  });
  test('fraction: add, mixed number and divide by zero', async ({ page }) => {
    await page.goto('/fraction-calculator');
    await expect(page.getByTestId('fr-result')).toHaveText('9/4');
    await expect(page.getByTestId('fr-mixed')).toHaveText('2 1/4');
    await expect(page.getByTestId('fr-decimal')).toHaveText('2.25');
    await page.getByTestId('fr-a').fill('1/2');
    await page.getByTestId('fr-b').fill('1/3');
    await expect(page.getByTestId('fr-result')).toHaveText('5/6');
    await page.getByTestId('fr-op').selectOption('÷');
    await page.getByTestId('fr-b').fill('0');
    await expect(page.getByText('You cannot divide by zero.')).toBeVisible();
    await page.getByTestId('fr-b').fill('1/4');
    await expect(page.getByTestId('fr-result')).toHaveText('2');
  });
  test('markup: three ways in', async ({ page }) => {
    await page.goto('/markup-calculator');
    await expect(page.getByTestId('mk-price')).toContainText('70.00');
    await page.getByLabel('Markup (%)').fill('40');
    await page.getByLabel('Cost', { exact: true }).fill('50');
    await expect(page.getByTestId('mk-price')).toContainText('70.00');
    await expect(page.getByTestId('mk-profit')).toContainText('20.00');
    await expect(page.getByTestId('mk-margin')).toHaveText('28.57%');
    await page.getByRole('tab', { name: 'Cost and price' }).click();
    await page.getByLabel('Cost', { exact: true }).fill('80');
    await page.getByLabel('Selling price').fill('100');
    await expect(page.getByTestId('mk-markup')).toHaveText('25%');
    await expect(page.getByTestId('mk-margin')).toHaveText('20%');
    await page.getByRole('tab', { name: 'Price and margin' }).click();
    await page.getByLabel('Selling price').fill('100');
    await page.getByLabel('Margin you want (%)').fill('30');
    await expect(page.getByTestId('mk-cost')).toContainText('70.00');
    await page.getByLabel('Margin you want (%)').fill('100');
    await expect(page.getByText('The margin must be under 100%.')).toBeVisible();
  });
  test('cagr: rate and validation', async ({ page }) => {
    await page.goto('/cagr-calculator');
    await page.getByLabel('Starting value').fill('10000');
    await page.getByLabel('Ending value').fill('15000');
    await page.getByLabel('Number of years').fill('3');
    await expect(page.getByTestId('cagr-rate')).toHaveText('14.47%');
    await expect(page.getByTestId('cagr-total')).toHaveText('50%');
    await page.getByLabel('Starting value').fill('0');
    await expect(page.getByText('The starting value must be more than 0.')).toBeVisible();
  });
  test('pace: pace, speed and predictions', async ({ page }) => {
    await page.goto('/pace-calculator');
    await expect(page.getByTestId('pace-km')).toContainText('5:00');
    await expect(page.getByTestId('pace-mi')).toHaveText('8:03');
    await expect(page.getByTestId('pace-speed')).toContainText('12 km/h');
    await expect(page.getByTestId('pace-predict')).toContainText('Marathon');
    await page.getByRole('button', { name: '5K', exact: true }).click();
    await expect(page.getByTestId('pace-km')).toContainText('10:00');
    await page.getByRole('tab', { name: 'Miles' }).click();
    await page.getByLabel('Distance (mi)').fill('0');
    await expect(page.getByText('Enter a distance greater than 0.')).toBeVisible();
  });
});

test.describe('data converters', () => {
  test('csv to json: quotes, types and bad input', async ({ page }) => {
    await page.goto('/csv-to-json');
    await expect(page.getByTestId('csv-count')).toHaveText('3 rows converted.');
    const out = await page.getByTestId('csv-output').inputValue();
    const data = JSON.parse(out);
    expect(data[0]).toEqual({ name: 'Ada', age: 36, city: 'London' });
    expect(data[1]).toEqual({ name: 'Grace "Amazing" Hopper', age: 85, city: 'New York, NY' });
    expect(data[2].city).toBeNull();
    await page.getByTestId('csv-types').uncheck();
    expect(JSON.parse(await page.getByTestId('csv-output').inputValue())[0].age).toBe('36');
    await page.getByTestId('csv-input').fill('a;b\n1;2');
    expect(JSON.parse(await page.getByTestId('csv-output').inputValue())).toEqual([{ a: '1', b: '2' }]);
    await page.getByTestId('csv-input').fill('a,b\n"1,2');
    await expect(page.getByText('A quoted value is never closed')).toBeVisible();
  });
  test('csv to json: download', async ({ page }) => {
    await page.goto('/csv-to-json');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download .json' }).click()]);
    expect(dl.suggestedFilename()).toBe('data.json');
    expect(JSON.parse(readFileSync((await dl.path())!, 'utf8'))).toHaveLength(3);
  });
  test('json to csv: columns, quoting, download and errors', async ({ page }) => {
    await page.goto('/json-to-csv');
    await expect(page.getByTestId('json-count')).toHaveText('2 rows converted.');
    const csv = await page.getByTestId('json-output').inputValue();
    expect(csv.split('\n')[0]).toBe('name,age,city,tags');
    expect(csv).toContain('"New York, NY"');
    expect(csv).toContain('"[""admiral""]"');
    await page.getByTestId('json-delim').selectOption(';');
    expect((await page.getByTestId('json-output').inputValue()).split('\n')[0]).toBe('name;age;city;tags');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download .csv' }).click()]);
    expect(dl.suggestedFilename()).toBe('data.csv');
    expect(readFileSync((await dl.path())!, 'utf8').charCodeAt(0)).toBe(0xfeff);
    await page.getByTestId('json-input').fill('[{"a":');
    await expect(page.getByText('This is not valid JSON')).toBeVisible();
  });
});

test.describe('converters and text', () => {
  test('number base: all bases, prefixes, big numbers and errors', async ({ page }) => {
    await page.goto('/number-base-converter');
    await expect(page.getByTestId('base-2')).toHaveText('11111111');
    await expect(page.getByTestId('base-8')).toHaveText('377');
    await expect(page.getByTestId('base-16')).toHaveText('ff');
    await expect(page.getByTestId('base-custom')).toHaveText('73');
    await page.getByTestId('base-from').selectOption('16');
    await page.getByTestId('base-input').fill('0xFF');
    await expect(page.getByTestId('base-10')).toHaveText('255');
    await page.getByTestId('base-from').selectOption('10');
    await page.getByTestId('base-input').fill('18446744073709551616');
    await expect(page.getByTestId('base-16')).toHaveText('10000000000000000');
    await page.getByTestId('base-custom-n').fill('99');
    await expect(page.getByText('Use 2 to 36.')).toBeVisible();
    await page.getByTestId('base-from').selectOption('2');
    await page.getByTestId('base-input').fill('102');
    await expect(page.getByText('"2" is not a valid base 2 digit.')).toBeVisible();
  });
  test('morse: both directions, unknown characters and sound button', async ({ page }) => {
    await page.goto('/morse-code-translator');
    await expect(page.getByTestId('morse-output')).toHaveValue('... --- ... / .... . .-.. .--.');
    await page.getByTestId('morse-input').fill('hi €');
    await expect(page.getByTestId('morse-output')).toHaveValue('.... ..');
    await expect(page.getByTestId('morse-unknown')).toContainText('€');
    await page.getByRole('tab', { name: 'Morse to text' }).click();
    await page.getByTestId('morse-input').fill('... --- ... / .... .');
    await expect(page.getByTestId('morse-output')).toHaveValue('SOS HE');
    await page.getByTestId('morse-input').fill('... abc');
    await expect(page.getByText('"abc" is not Morse code.')).toBeVisible();
    await page.getByTestId('morse-input').fill('...');
    await expect(page.getByTestId('morse-play')).toBeEnabled();
  });
  test('fancy text: styles update as you type', async ({ page }) => {
    await page.goto('/fancy-text-generator');
    await expect(page.getByTestId('fancy-bold')).toHaveText('𝐇𝐞𝐥𝐥𝐨 𝐓𝐨𝐨𝐥𝐋𝐨𝐨𝐦');
    await page.getByTestId('fancy-input').fill('Hello');
    await expect(page.getByTestId('fancy-double-struck')).toHaveText('ℍ𝕖𝕝𝕝𝕠');
    await expect(page.getByTestId('fancy-upside-down')).toHaveText('ollǝɥ');
    await expect(page.getByTestId('fancy-list').locator('li')).toHaveCount(19);
    await page.getByTestId('fancy-input').fill('');
    await expect(page.getByTestId('fancy-bold')).toHaveText('𝐘𝐨𝐮𝐫 𝐭𝐞𝐱𝐭');
  });
});

test.describe('dice and SVG', () => {
  test('dice roller: roll, notation errors, quick buttons and coins', async ({ page }) => {
    await page.goto('/dice-roller');
    await page.getByRole('button', { name: 'Roll', exact: true }).click();
    const total = Number(await page.getByTestId('dice-total').textContent());
    expect(total).toBeGreaterThanOrEqual(2);
    expect(total).toBeLessThanOrEqual(12);
    await expect(page.getByTestId('dice-rolls')).toContainText('2d6:');
    await page.getByTestId('dice-input').fill('3d8+2');
    await page.getByRole('button', { name: 'Roll', exact: true }).click();
    const t2 = Number(await page.getByTestId('dice-total').textContent());
    expect(t2).toBeGreaterThanOrEqual(5);
    expect(t2).toBeLessThanOrEqual(26);
    await page.getByTestId('dice-input').fill('hello');
    await expect(page.getByText('Write dice like d20, 2d6 or 3d8+2.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Roll', exact: true })).toBeDisabled();
    await page.getByRole('button', { name: 'd20', exact: true }).click();
    await expect(page.getByTestId('dice-rolls')).toContainText('1d20:');
    await page.getByTestId('coin-count').fill('10');
    await page.getByRole('button', { name: 'Flip' }).click();
    await expect(page.getByTestId('coin-result')).toContainText('heads');
    await expect(page.getByTestId('dice-history').locator('li').first()).toContainText('10 coins');
  });
  test('svg to png: size, preview and download', async ({ page }) => {
    await page.goto('/svg-to-png');
    await expect(page.getByTestId('svg-size')).toContainText('400 × 200');
    await expect(page.getByRole('img', { name: 'Your SVG' })).toBeVisible();
    await page.getByTestId('svg-scale').selectOption('3');
    await expect(page.getByTestId('svg-size')).toContainText('600 × 300');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download PNG' }).click()]);
    expect(dl.suggestedFilename()).toBe('image.png');
    const buf = readFileSync((await dl.path())!);
    expect(buf.subarray(1, 4).toString()).toBe('PNG');
    expect(buf.readUInt32BE(16)).toBe(600);
    expect(buf.readUInt32BE(20)).toBe(300);
    await page.getByTestId('svg-format').selectOption('image/jpeg');
    const [jd] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download JPG' }).click()]);
    expect(jd.suggestedFilename()).toBe('image.jpg');
  });
  test('svg to png: file upload and invalid code', async ({ page }) => {
    await page.goto('/svg-to-png');
    await page.getByTestId('file-input').setInputFiles({ name: 'logo.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="50" height="20"><rect width="50" height="20" fill="red"/></svg>') });
    await expect(page.getByTestId('svg-size')).toContainText('100 × 40');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download PNG' }).click()]);
    expect(dl.suggestedFilename()).toBe('logo.png');
    await page.getByTestId('svg-code').fill('<html></html>');
    await expect(page.getByText('This does not look like SVG code.')).toBeVisible();
  });
});
