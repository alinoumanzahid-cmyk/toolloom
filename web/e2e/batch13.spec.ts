import { expect, test, type Page } from '@playwright/test';

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

const input = (page: Page, text: string) => page.getByLabel('Your input').fill(text);
const out = (page: Page) => page.getByTestId('dv-out');

test('json formatter: formats, sorts, minifies, keeps big numbers, shows error position', async ({ page }) => {
  await page.goto('/json-formatter');
  await input(page, '{"b":[1,{"c":12345678901234567890}],"a":true}');
  await expect(out(page)).toHaveValue('{\n  "b": [\n    1,\n    {\n      "c": 12345678901234567890\n    }\n  ],\n  "a": true\n}');
  await page.getByLabel('Sort keys A to Z').check();
  expect((await out(page).inputValue()).startsWith('{\n  "a": true,\n  "b"')).toBe(true);
  await page.getByLabel('Indent').selectOption('minify');
  await expect(out(page)).toHaveValue('{"a":true,"b":[1,{"c":12345678901234567890}]}');
  await page.getByLabel('Indent').selectOption('tab');
  expect((await out(page).inputValue()).split('\n')[1]).toBe('\t"a": true,');
  await input(page, '{\n  "a": 1,\n  "b": 2,\n}');
  await expect(page.locator('.error')).toContainText('Line 4, column 1');
  await expect(page.locator('.error')).toContainText('Remove the comma before }');
  await expect(out(page)).toHaveValue('');
});

test('json validator', async ({ page }) => {
  await page.goto('/json-validator');
  const res = page.getByTestId('jv-result');
  await page.getByLabel('Your JSON').fill('{"a":[1,2],"b":null}');
  await expect(res).toContainText('Valid JSON. The top level is an object with 2 keys.');
  await page.getByLabel('Your JSON').fill("{'a':1}");
  await expect(res).toContainText('Not valid. Line 1, column 2');
  await expect(res).toContainText('single quotes');
  await page.getByLabel('Your JSON').fill('[1, 2\n 3]');
  await expect(res).toContainText('Line 2, column 2');
  await page.getByLabel('Your JSON').fill('[1,2,3]');
  await expect(res).toContainText('an array with 3 items');
  await page.getByLabel('Your JSON').fill('{"a": "unclosed}');
  await expect(res).toContainText('not closed');
});

test('base64 encode and decode', async ({ page }) => {
  await page.goto('/base64-encoder-decoder');
  await input(page, 'Hello, héllo 日本 👍?>');
  await expect(out(page)).toHaveValue('SGVsbG8sIGjDqWxsbyDml6XmnKwg8J+RjT8+');
  await page.getByLabel('URL-safe (use - and _)').check();
  await page.getByLabel('Add = padding').uncheck();
  await expect(out(page)).toHaveValue('SGVsbG8sIGjDqWxsbyDml6XmnKwg8J-RjT8-');
  await page.getByRole('radio', { name: 'Decode' }).check();
  await input(page, 'SGVsbG8s\nIFdvcmxk');
  await expect(out(page)).toHaveValue('Hello, World');
  await input(page, 'SGVsbG8*');
  await expect(page.locator('.error')).toContainText('not valid Base64');
  await input(page, '/w==');
  await expect(page.locator('.error')).toContainText('not text');
});

test('url encode and decode', async ({ page }) => {
  await page.goto('/url-encoder-decoder');
  await input(page, 'https://x.com/a b?q=é&r=1#top');
  await expect(out(page)).toHaveValue('https%3A%2F%2Fx.com%2Fa%20b%3Fq%3D%C3%A9%26r%3D1%23top');
  await page.getByLabel(/Full URL/).check();
  await expect(out(page)).toHaveValue('https://x.com/a%20b?q=%C3%A9&r=1#top');
  await page.getByRole('radio', { name: 'Decode' }).check();
  await input(page, 'a+b%2Bc%20d%C3%A9');
  await expect(out(page)).toHaveValue('a+b+c dé');
  await page.getByLabel('Treat + as a space (form data)').check();
  await expect(out(page)).toHaveValue('a b+c dé');
  await input(page, '100%');
  await expect(page.locator('.error')).toContainText('not valid URL encoding');
});

test('html formatter', async ({ page }) => {
  await page.goto('/html-formatter');
  await input(page, '<div><p>Hello <b>big</b>   world</p><ul><li>One</li></ul><pre>a\n  b</pre></div>');
  await expect(out(page)).toHaveValue('<div>\n  <p>Hello <b>big</b> world</p>\n  <ul>\n    <li>One</li>\n  </ul>\n  <pre>a\n  b</pre>\n</div>');
  await page.getByLabel('Indent').selectOption('tab');
  expect((await out(page).inputValue()).split('\n')[1]).toBe('\t<p>Hello <b>big</b> world</p>');
});

test('css minifier', async ({ page }) => {
  await page.goto('/css-minifier');
  await input(page, '/* header */\nbody {\n  margin: 0;\n  width: calc(100% - 10px);\n}\na :hover { color: red; }\n');
  await expect(out(page)).toHaveValue('body{margin:0;width:calc(100% - 10px)}a :hover{color:red}');
  await expect(page.getByTestId('css-saved')).toContainText('Saved');
  await expect(page.getByTestId('css-saved')).toContainText('%');
});

test('uuid generator', async ({ page }) => {
  await page.goto('/uuid-generator');
  await page.getByLabel(/^How many/).fill('20');
  await page.getByRole('button', { name: 'Generate' }).click();
  const ids = (await out(page).inputValue()).split('\n');
  expect(ids).toHaveLength(20);
  for (const u of ids) expect(u).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  expect(new Set(ids).size).toBe(20);
  await page.getByLabel('Upper case').check();
  await page.getByLabel('Hyphens').uncheck();
  for (const u of (await out(page).inputValue()).split('\n')) expect(u).toMatch(/^[0-9A-F]{32}$/);
});

test('random number generator', async ({ page }) => {
  await page.goto('/random-number-generator');
  await page.getByLabel('Smallest').fill('1');
  await page.getByLabel('Largest').fill('10');
  await page.getByLabel('How many').fill('10');
  await page.getByLabel('No repeats').check();
  await page.getByRole('button', { name: 'Generate' }).click();
  const nums = (await out(page).inputValue()).split('\n').map(Number).sort((a, b) => a - b);
  expect(nums).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  await page.getByLabel('How many').fill('11');
  await expect(page.locator('.error')).toContainText('only 10 different numbers');
  await expect(page.getByRole('button', { name: 'Generate' })).toBeDisabled();
  await page.getByLabel('No repeats').uncheck();
  await page.getByLabel('Smallest').fill('-3');
  await page.getByLabel('Largest').fill('3');
  await page.getByLabel('How many').fill('200');
  await page.getByRole('button', { name: 'Generate' }).click();
  const many = (await out(page).inputValue()).split('\n').map(Number);
  expect(many).toHaveLength(200);
  expect(many.every((n) => n >= -3 && n <= 3)).toBe(true);
  expect(new Set(many).size).toBe(7);
  await page.getByLabel('Smallest').fill('7');
  await page.getByLabel('Largest').fill('7');
  await page.getByLabel('How many').fill('1');
  await page.getByRole('button', { name: 'Generate' }).click();
  await expect(page.getByTestId('rn-big')).toHaveText('7');
});

test('javascript minifier: downloads Terser only on Minify and works under the CSP', async ({ page }) => {
  const heavy: string[] = [];
  page.on('response', (r) => { if (/_next\/static.*\.js/.test(r.url()) && Number(r.headers()['content-length'] ?? 0) > 300_000) heavy.push(r.url()); });
  page.on('console', (m) => { if (m.type() === 'error') throw new Error('console error: ' + m.text()); });
  await page.goto('/javascript-minifier');
  await page.waitForLoadState('networkidle');
  expect(heavy).toEqual([]);
  await page.getByLabel('Your JavaScript').fill('// add\nfunction add(firstNumber, secondNumber) {\n  const total = firstNumber + secondNumber;\n  return total;\n}\nconsole.log(add(1, 2));');
  await page.getByRole('button', { name: 'Minify' }).click();
  await expect(out(page)).toHaveValue(/^function add\(\w,\w\)\{return \w\+\w\}console\.log\(add\(1,2\)\);?$/, { timeout: 30000 });
  await expect(page.getByTestId('js-saved')).toContainText('Saved');
  await page.getByLabel('Shorten variable and function names inside functions').uncheck();
  await page.getByRole('button', { name: 'Minify' }).click();
  await expect(out(page)).toHaveValue(/firstNumber/);
  await page.getByLabel('Your JavaScript').fill('const a = ;');
  await page.getByRole('button', { name: 'Minify' }).click();
  await expect(page.locator('.error')).toContainText('Line 1');
  await expect(out(page)).toHaveValue('');
});
