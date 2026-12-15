import { expect, test } from '@playwright/test';

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

const type = async (page: import('@playwright/test').Page, text: string) => page.getByLabel('Your text').fill(text);
const out = (page: import('@playwright/test').Page) => page.getByTestId('tt-out');

test('remove duplicate lines', async ({ page }) => {
  await page.goto('/remove-duplicate-lines');
  await type(page, 'Apple\napple\nbanana\nApple\n\nbanana');
  await expect(out(page)).toHaveValue('Apple\napple\nbanana\n');
  await expect(page.getByTestId('tt-note')).toHaveText('2 lines removed, 4 left.');
  await page.getByLabel('Ignore capital letters').check();
  await page.getByLabel('Remove empty lines').check();
  await expect(out(page)).toHaveValue('Apple\nbanana');
  await expect(page.getByTestId('tt-note')).toHaveText('4 lines removed, 2 left.');
  await page.getByRole('button', { name: 'Clear' }).click();
  await expect(out(page)).toHaveValue('');
});

test('remove extra spaces fixes odd spaces', async ({ page }) => {
  await page.goto('/remove-extra-spaces');
  await type(page, '  Hello     world​  \n\n\n\nnext\t\tline ');
  await expect(out(page)).toHaveValue('Hello world\n\n\n\nnext line');
  await page.getByLabel('Reduce several blank lines to one').check();
  await expect(out(page)).toHaveValue('Hello world\n\nnext line');
  await page.getByLabel('Fix odd spaces (no-break and zero-width)').uncheck();
  await expect(page.getByTestId('tt-note')).toContainText('characters removed');
});

test('text reverser modes and emoji', async ({ page }) => {
  await page.goto('/text-reverser');
  await type(page, 'Hello World\nsecond line');
  await expect(out(page)).toHaveValue('enil dnoces\ndlroW olleH');
  await page.getByLabel('Reverse word order').check();
  await expect(out(page)).toHaveValue('World Hello\nline second');
  await page.getByLabel('Reverse letters in each word').check();
  await expect(out(page)).toHaveValue('olleH dlroW\ndnoces enil');
  await page.getByLabel('Reverse line order').check();
  await expect(out(page)).toHaveValue('second line\nHello World');
  await page.getByLabel('Reverse characters').check();
  await type(page, 'a👨‍👩‍👧🇵🇰é');
  await expect(out(page)).toHaveValue('é🇵🇰👨‍👩‍👧a');
});

test('text sorter', async ({ page }) => {
  await page.goto('/text-sorter');
  await type(page, 'item10\nitem2\nBanana\napple\nitem1');
  await expect(out(page)).toHaveValue('apple\nBanana\nitem1\nitem10\nitem2');
  await page.getByLabel('Sort by').selectOption('natural');
  await expect(out(page)).toHaveValue('apple\nBanana\nitem1\nitem2\nitem10');
  await page.getByLabel('Descending (Z to A, largest first)').check();
  await expect(out(page)).toHaveValue('item10\nitem2\nitem1\nBanana\napple');
  await page.getByLabel('Sort by').selectOption('number');
  await type(page, '10\n9\n-5\n100\nabc\n1,000');
  await expect(out(page)).toHaveValue('1,000\n100\n10\n9\n-5\nabc'.replace('abc', 'abc'));
  await page.getByLabel('Sort by').selectOption('random');
  await expect(page.getByRole('button', { name: 'Shuffle again' })).toBeVisible();
  const lines = (await out(page).inputValue()).split('\n').sort();
  expect(lines).toEqual(['-5', '10', '100', '1,000', '9', 'abc'].sort());
});

test('find and replace', async ({ page }) => {
  await page.goto('/find-and-replace');
  await type(page, 'cat concat Cat. cat');
  await page.getByLabel('Find', { exact: true }).fill('cat');
  await page.getByLabel('Replace with').fill('dog');
  await expect(out(page)).toHaveValue('dog condog dog. dog');
  await expect(page.getByTestId('tt-note')).toHaveText('4 replacements made.');
  await page.getByLabel('Whole words only').check();
  await expect(out(page)).toHaveValue('dog concat dog. dog');
  await page.getByLabel('Match case').check();
  await expect(out(page)).toHaveValue('dog concat Cat. dog');
  await expect(page.getByTestId('tt-note')).toHaveText('2 replacements made.');
  await page.getByLabel('Regular expression').check();
  await page.getByLabel('Find', { exact: true }).fill('(c)(a)t');
  await page.getByLabel('Replace with').fill('$2$1');
  await expect(out(page)).toHaveValue('ac concat Cat. ac');
  await page.getByLabel('Find', { exact: true }).fill('(');
  await expect(page.locator('.error')).toHaveText('This is not a valid regular expression.');
  await expect(out(page)).toHaveValue('');
});

test('lorem ipsum generator', async ({ page }) => {
  await page.goto('/lorem-ipsum-generator');
  await expect(out(page)).toHaveValue(/^Lorem ipsum dolor sit amet, consectetur adipiscing elit\./);
  expect((await out(page).inputValue()).split('\n\n')).toHaveLength(3);
  await page.getByLabel('Type').selectOption('words');
  await page.getByLabel('Amount').fill('12');
  expect((await out(page).inputValue()).split(' ')).toHaveLength(12);
  await page.getByLabel('Amount').fill('999999');
  expect((await out(page).inputValue()).split(' ')).toHaveLength(5000);
  await page.getByLabel(/Start with/).uncheck();
  const before = await out(page).inputValue();
  await page.getByRole('button', { name: 'New text' }).click();
  expect(await out(page).inputValue()).not.toBe(before);
});

test('text diff checker', async ({ page }) => {
  await page.goto('/text-diff-checker');
  await page.getByLabel('Original text').fill('one\ntwo words here\nthree\nfour');
  await page.getByLabel('New text').fill('one\ntwo changed here\nthree\nfive\nsix');
  await expect(page.getByTestId('df-summary')).toHaveText('3 added, 2 removed, 2 unchanged.');
  const result = page.getByTestId('df-result');
  await expect(result.locator('[data-type="removed"]')).toHaveCount(2);
  await expect(result.locator('[data-type="added"]')).toHaveCount(3);
  await expect(result.locator('[data-type="removed"] mark')).toHaveText(['words', 'four']);
  await expect(result.locator('[data-type="added"] mark').first()).toHaveText('changed');
  await page.getByLabel('Original text').fill('Same\n');
  await page.getByLabel('New text').fill('same\n');
  await expect(page.getByTestId('df-summary')).toContainText('1 added, 1 removed');
  await page.getByLabel('Ignore capital letters').check();
  await expect(page.getByTestId('df-summary')).toContainText('The texts are the same.');
  await page.getByLabel('Original text').fill(Array.from({ length: 3001 }, (_, i) => `l${i}`).join('\n'));
  await expect(page.locator('.error')).toContainText('up to 3000 lines');
});
