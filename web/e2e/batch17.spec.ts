import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import path from 'node:path';

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

const iso = (d: Date) => d.toISOString().slice(0, 10);

test.describe('security tools', () => {
  test('hash generator: text, file and compare', async ({ page }) => {
    await page.goto('/hash-generator');
    await expect(page.getByTestId('hash-SHA-256')).toHaveText('b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9');
    await expect(page.getByTestId('hash-SHA-1')).toHaveText('2aae6c35c94fcfb415dbe95f408b9ce91ee846ed');
    await page.getByLabel('Compare with a hash you were given').fill('B94D27B9934D3E08A52E52D7DA7DABFAC484EFE37A5380EE9088F7ACE2EFCDE9 ');
    await expect(page.getByTestId('hash-compare')).toHaveText('It matches the SHA-256 hash.');
    await page.getByLabel('Compare with a hash you were given').fill('deadbeef');
    await expect(page.getByTestId('hash-compare')).toContainText('does not match');
    await page.getByRole('tab', { name: 'File' }).click();
    await page.getByTestId('file-input').setInputFiles({ name: 'abc.txt', mimeType: 'text/plain', buffer: Buffer.from('abc') });
    await expect(page.getByTestId('hash-SHA-256')).toHaveText('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });
  test('password strength: rates, shows and explains', async ({ page }) => {
    await page.goto('/password-strength-checker');
    await expect(page.getByText('Type something above')).toBeVisible();
    const input = page.getByTestId('pw-input');
    await expect(input).toHaveAttribute('type', 'password');
    await input.fill('password');
    await expect(page.getByTestId('pw-label')).toHaveText('Very weak');
    await expect(page.getByTestId('pw-tips')).toContainText('very common password');
    await input.fill('Xk9#mPq2$vLw7!zR');
    await expect(page.getByTestId('pw-label')).toHaveText('Very strong');
    await page.getByLabel('Show the password').check();
    await expect(input).toHaveAttribute('type', 'text');
  });
});

test.describe('date and time tools', () => {
  test('due date: weeks, trimester and bad dates', async ({ page }) => {
    await page.goto('/due-date-calculator');
    const start = new Date(); start.setUTCDate(start.getUTCDate() - 42);
    await page.getByLabel('First day of your last period').fill(iso(start));
    await expect(page.getByTestId('due-weeks')).toHaveText('6 weeks 0 days');
    await expect(page.getByTestId('due-tri')).toHaveText('The first trimester');
    const due = new Date(start.getTime() + 280 * 86_400_000);
    await expect(page.getByTestId('due-date')).toContainText(`${due.getUTCDate()} ${due.toLocaleString('en-GB', { month: 'long', timeZone: 'UTC' })} ${due.getUTCFullYear()}`);
    await page.getByLabel('Average cycle length (days)').fill('32');
    const due32 = new Date(due.getTime() + 4 * 86_400_000);
    await expect(page.getByTestId('due-date')).toContainText(`${due32.getUTCDate()} ${due32.toLocaleString('en-GB', { month: 'long', timeZone: 'UTC' })}`);
    await page.getByLabel('First day of your last period').fill('2020-01-01');
    await expect(page.getByText('more than 300 days ago')).toBeVisible();
  });
  test('timer: counts down, pauses and rings', async ({ page }) => {
    await page.clock.install();
    await page.goto('/online-timer');
    await page.getByRole('button', { name: '1 min' }).click();
    await page.getByLabel('Minutes').fill('0');
    await page.getByLabel('Seconds').fill('10');
    await page.getByRole('button', { name: 'Start' }).click();
    await page.clock.runFor(3000);
    await expect(page.getByTestId('timer-display')).toHaveText('00:07');
    await page.getByRole('button', { name: 'Pause' }).click();
    await page.clock.runFor(5000);
    await expect(page.getByTestId('timer-display')).toHaveText('00:07');
    await page.getByRole('button', { name: 'Resume' }).click();
    await page.clock.runFor(8000);
    await expect(page.getByTestId('timer-done')).toContainText('Time is up');
    await page.getByRole('button', { name: 'Set a new time' }).click();
    await expect(page.getByLabel('Seconds')).toBeVisible();
  });
  test('timer: refuses zero', async ({ page }) => {
    await page.goto('/online-timer');
    await page.getByLabel('Minutes').fill('0');
    await expect(page.getByText('Enter a time greater than zero')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Start' })).toBeDisabled();
  });
  test('stopwatch: times, laps, resumes and resets', async ({ page }) => {
    await page.clock.install();
    await page.goto('/stopwatch');
    await expect(page.getByTestId('sw-display')).toHaveText('00:00.00');
    await page.getByRole('button', { name: 'Start' }).click();
    await page.clock.runFor(1500);
    await page.getByRole('button', { name: 'Lap' }).click();
    await page.clock.runFor(2000);
    await page.getByRole('button', { name: 'Lap' }).click();
    await page.getByRole('button', { name: 'Stop' }).click();
    await expect(page.getByTestId('sw-display')).toHaveText(/^00:0[34]\.\d\d$/);
    await expect(page.getByTestId('sw-laps').locator('tr')).toHaveCount(2);
    await page.getByRole('button', { name: 'Resume' }).click();
    await page.clock.runFor(1000);
    await page.getByRole('button', { name: 'Stop' }).click();
    await expect(page.getByTestId('sw-display')).toHaveText(/^00:0[45]\.\d\d$/);
    await page.getByRole('button', { name: 'Reset' }).click();
    await expect(page.getByTestId('sw-display')).toHaveText('00:00.00');
    await expect(page.getByTestId('sw-laps')).toHaveCount(0);
  });
});

test.describe('calculators and converters', () => {
  test('calories: result, units and warnings', async ({ page }) => {
    await page.goto('/calorie-calculator');
    await expect(page.getByTestId('cal-bmr')).toHaveText('1,452');
    await expect(page.getByTestId('cal-maintain')).toHaveText('1,996');
    await expect(page.getByTestId('cal-lose')).toHaveText('1,496');
    await page.getByRole('tab', { name: /US/ }).click();
    await page.getByLabel('Weight (lb)').fill('154.3');
    await expect(page.getByTestId('cal-maintain')).toHaveText(/^1,9\d\d$/);
    await page.getByLabel('Age (years)').fill('12');
    await expect(page.getByText('adults aged 15 to 100')).toBeVisible();
  });
  test('colour converter: formats, picker and bad input', async ({ page }) => {
    await page.goto('/color-converter');
    await expect(page.getByTestId('color-hex')).toHaveText('#1E90FF');
    await expect(page.getByTestId('color-rgb')).toHaveText('rgb(30, 144, 255)');
    await expect(page.getByTestId('color-hsl')).toHaveText('hsl(210, 100%, 56%)');
    await expect(page.getByTestId('color-cmyk')).toHaveText('cmyk(88%, 44%, 0%, 0%)');
    await page.getByTestId('color-input').fill('rgb(255, 0, 0)');
    await expect(page.getByTestId('color-hex')).toHaveText('#FF0000');
    await page.getByTestId('color-input').fill('hsl(120, 100%, 25%)');
    await expect(page.getByTestId('color-hex')).toHaveText('#008000');
    await page.getByTestId('color-input').fill('blue');
    await expect(page.getByText('That colour was not understood')).toBeVisible();
  });
  test('number to words: numbers, cheques and British style', async ({ page }) => {
    await page.goto('/number-to-words');
    const out = page.getByTestId('words-out');
    await expect(out).toHaveText('One thousand two hundred thirty-four point five six');
    await page.getByLabel('Number', { exact: true }).fill('1005');
    await page.getByLabel(/British style/).check();
    await expect(out).toHaveText('One thousand and five');
    await page.getByRole('tab', { name: /Money/ }).click();
    await page.getByLabel('Amount').fill('1234.56');
    await page.getByLabel(/British style/).uncheck();
    await expect(out).toHaveText('One thousand two hundred thirty-four dollars and fifty-six cents');
    await page.getByLabel('Currency').selectOption('GBP');
    await page.getByLabel('Amount').fill('0.50');
    await expect(out).toHaveText('Zero pounds and fifty pence');
    await page.getByLabel('Amount').fill('12x');
    await expect(page.getByText('at most two decimal places')).toBeVisible();
  });
  test('roman numerals: both ways and errors', async ({ page }) => {
    await page.goto('/roman-numeral-converter');
    await expect(page.getByTestId('roman-out')).toHaveText('MMXXVI');
    await page.getByTestId('roman-input').fill('mcmxciv');
    await expect(page.getByTestId('roman-out')).toHaveText('1994');
    await page.getByTestId('roman-input').fill('IIII');
    await expect(page.getByText('not a valid Roman numeral')).toBeVisible();
    await page.getByTestId('roman-input').fill('4000');
    await expect(page.locator('.error')).toHaveText('Roman numerals here run from 1 to 3999.');
  });
  test('text to binary: encodes, decodes and explains errors', async ({ page }) => {
    await page.goto('/text-to-binary');
    await expect(page.getByTestId('bin-out')).toHaveValue('01001000 01100101 01101100 01101100 01101111');
    await page.getByLabel('Base').selectOption('16');
    await expect(page.getByTestId('bin-out')).toHaveValue('48 65 6C 6C 6F');
    await page.getByRole('tab', { name: 'Code to text' }).click();
    await page.getByTestId('bin-input').fill('48 69');
    await expect(page.getByTestId('bin-out')).toHaveValue('Hi');
    await page.getByTestId('bin-input').fill('48 ZZ');
    await expect(page.getByText('"ZZ" is not valid hex.')).toBeVisible();
  });
  test('slug generator: options', async ({ page }) => {
    await page.goto('/slug-generator');
    const out = page.getByTestId('slug-out');
    await expect(out).toHaveValue('how-to-make-the-perfect-cup-of-coffee-a-beginners-guide');
    await page.getByLabel(/Remove small words/).check();
    await expect(out).toHaveValue('how-make-perfect-cup-coffee-beginners-guide');
    await page.getByLabel(/Longest slug/).fill('20');
    await expect(out).toHaveValue('how-make-perfect-cup');
    await page.getByLabel('Separator').selectOption('_');
    await expect(out).toHaveValue('how_make_perfect_cup');
    await page.getByTestId('slug-input').fill('Café Münster');
    await expect(out).toHaveValue('cafe_munster');
  });
});

test('avif to jpg: converts a real AVIF file', async ({ page }) => {
  await page.goto('/avif-to-jpg');
  await page.getByTestId('file-input').setInputFiles(path.join(__dirname, 'fixtures', 'test.avif'));
  await expect(page.getByText('200×100')).toBeVisible();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download' }).first().click()]);
  expect(dl.suggestedFilename()).toBe('test.jpg');
  const b = readFileSync((await dl.path())!);
  expect([b[0], b[1]]).toEqual([0xff, 0xd8]);
});
test('avif to jpg: refuses other files', async ({ page }) => {
  await page.goto('/avif-to-jpg');
  await page.getByTestId('file-input').setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: Buffer.from('x') });
  await expect(page.locator('.error-list')).toContainText('this tool takes AVIF images');
});

test.describe('image to text (real OCR)', () => {
  test('reads printed text from a picture', async ({ page }, info) => {
    if (info.project.name !== 'desktop') test.skip();
    test.setTimeout(180_000);
    const outside: string[] = [];
    page.on('request', (r) => { if (!r.url().startsWith('http://localhost') && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) outside.push(r.url()); });
    await page.goto('/image-to-text');
    const b64 = await page.evaluate(() => {
      const c = document.createElement('canvas');
      c.width = 900; c.height = 260;
      const x = c.getContext('2d')!;
      x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
      x.fillStyle = '#000'; x.font = 'bold 64px Arial, Helvetica, sans-serif';
      x.fillText('Hello ToolLoom', 40, 100);
      x.fillText('Invoice 2026', 40, 200);
      return c.toDataURL('image/png').split(',')[1];
    });
    await page.getByTestId('file-input').setInputFiles({ name: 'sample.png', mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') });
    await expect(page.getByTestId('ocr-file')).toContainText('sample.png');
    await page.getByRole('button', { name: 'Extract text' }).click();
    const text = page.getByTestId('ocr-text');
    await expect(text).toBeVisible({ timeout: 150_000 });
    const got = await text.inputValue();
    expect(got).toContain('Hello');
    expect(got).toContain('Invoice');
    expect(got).toContain('2026');
    await expect(page.getByTestId('ocr-confidence')).toContainText('words');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download .txt' }).click()]);
    expect(dl.suggestedFilename()).toBe('sample.txt');
    expect(outside, 'OCR must not call any other site').toEqual([]);
  });
  test('reads Spanish when Spanish is chosen', async ({ page }, info) => {
    if (info.project.name !== 'desktop') test.skip();
    test.setTimeout(180_000);
    await page.goto('/image-to-text');
    const b64 = await page.evaluate(() => {
      const c = document.createElement('canvas'); c.width = 1000; c.height = 260;
      const x = c.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, 1000, 260);
      x.fillStyle = '#000'; x.font = 'bold 64px Arial, Helvetica, sans-serif';
      x.fillText('Mañana comemos pan', 40, 100); x.fillText('El niño está aquí', 40, 200);
      return c.toDataURL('image/png').split(',')[1];
    });
    await page.getByTestId('file-input').setInputFiles({ name: 'es.png', mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') });
    await page.getByTestId('ocr-lang').selectOption('spa');
    await page.getByRole('button', { name: 'Extract text' }).click();
    const text = page.getByTestId('ocr-text');
    await expect(text).toBeVisible({ timeout: 150_000 });
    const got = await text.inputValue();
    expect(got).toContain('Mañana');
    expect(got).toContain('niño');
  });
  test('offers 14 languages', async ({ page }) => {
    await page.goto('/image-to-text');
    await page.getByTestId('file-input').setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: Buffer.from('x') });
    await expect(page.getByTestId('ocr-lang').locator('option')).toHaveCount(14);
  });
  test('even out shadows reads a page with a dark side', async ({ page }, info) => {
    if (info.project.name !== 'desktop') test.skip();
    test.setTimeout(180_000);
    await page.goto('/image-to-text');
    const b64 = await page.evaluate(() => {
      const c = document.createElement('canvas'); c.width = 1000; c.height = 420;
      const x = c.getContext('2d')!; x.fillStyle = '#f4f1e8'; x.fillRect(0, 0, 1000, 420);
      x.fillStyle = '#222'; x.font = 'bold 34px "Courier New", monospace'; x.textBaseline = 'top';
      ['Receipt No. 48213 Date: 14/03/2026', 'Coffee latte x2 ........ 7.50', 'Chocolate croissant ..... 3.20', 'Total due: 10.70 USD'].forEach((l, i) => x.fillText(l, 40, 40 + i * 90));
      const g = x.createLinearGradient(0, 0, 1000, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)');
      x.fillStyle = g; x.fillRect(0, 0, 1000, 420);
      return c.toDataURL('image/png').split(',')[1];
    });
    await page.getByTestId('file-input').setInputFiles({ name: 'shadow.png', mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') });
    await page.getByTestId('ocr-even').check();
    await page.getByRole('button', { name: 'Extract text' }).click();
    const text = page.getByTestId('ocr-text');
    await expect(text).toBeVisible({ timeout: 150_000 });
    const got = await text.inputValue();
    expect(got).toContain('14/03/2026');
    expect(got).toContain('3.20');
    expect(got).toContain('10.70');
  });
  test('says so when there is no text', async ({ page }, info) => {
    if (info.project.name !== 'desktop') test.skip();
    test.setTimeout(180_000);
    await page.goto('/image-to-text');
    const b64 = await page.evaluate(() => {
      const c = document.createElement('canvas'); c.width = 300; c.height = 200;
      const x = c.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, 300, 200);
      return c.toDataURL('image/png').split(',')[1];
    });
    await page.getByTestId('file-input').setInputFiles({ name: 'blank.png', mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') });
    await page.getByRole('button', { name: 'Extract text' }).click();
    await expect(page.getByTestId('ocr-empty')).toContainText('No text was found', { timeout: 150_000 });
  });
  test('refuses an unsupported file', async ({ page }) => {
    await page.goto('/image-to-text');
    await page.getByTestId('file-input').setInputFiles({ name: 'notes.pdf', mimeType: 'application/pdf', buffer: Buffer.from('x') });
    await expect(page.getByTestId('ocr-error')).toContainText('unsupported type');
  });
});
