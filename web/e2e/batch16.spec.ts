import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { PDFDocument, PDFName, PDFDict, StandardFonts } from 'pdf-lib';

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

const pdf = (name: string, buffer: Buffer) => ({ name, mimeType: 'application/pdf', buffer });
const open = async (p: string) => PDFDocument.load(readFileSync(p));
const dlBtn = (page: Page, name: string) => Promise.all([page.waitForEvent('download'), page.getByRole('button', { name }).click()]);
async function sample(pages: number, texts?: string[]) {
  const d = await PDFDocument.create();
  const font = await d.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= pages; i++) {
    const p = d.addPage([100 + i * 100, 300]);
    if (texts?.[i - 1]) p.drawText(texts[i - 1], { x: 10, y: 150, size: 14, font });
  }
  return Buffer.from(await d.save());
}

test.describe('calculators', () => {
  test('mortgage: worked example, tax and insurance, year table, bad input', async ({ page }) => {
    await page.goto('/mortgage-calculator');
    await expect(page.getByTestId('mort-pi')).toHaveText('2,022.62');
    await expect(page.getByTestId('mort-total')).toHaveText('2,547.62');
    await expect(page.getByTestId('mort-loan')).toContainText('320,000.00 (20% down)');
    await page.getByRole('button', { name: /year-by-year/ }).click();
    await expect(page.getByRole('row')).toHaveCount(31); // header + 30 years
    await page.getByLabel('Down payment').fill('400000');
    await expect(page.getByText('The down payment must be less than the home price.')).toBeVisible();
  });
  test('tip: result, presets, split and rounding up', async ({ page }) => {
    await page.goto('/tip-calculator');
    await expect(page.getByTestId('tip-amount')).toHaveText('15.30');
    await expect(page.getByTestId('tip-total')).toHaveText('100.30');
    await page.getByRole('button', { name: '20%', exact: true }).click();
    await expect(page.getByLabel('Tip (%)')).toHaveValue('20');
    await page.getByLabel('Bill amount', { exact: true }).fill('120');
    await page.getByLabel('Number of people').fill('4');
    await expect(page.getByTestId('tip-each')).toHaveText('36.00');
    await page.getByLabel('Bill amount', { exact: true }).fill('85');
    await page.getByLabel('Tip (%)').fill('18');
    await page.getByLabel('Number of people').fill('3');
    await page.getByLabel(/Round each person/).check();
    await expect(page.getByTestId('tip-each')).toHaveText('34.00');
    await page.getByLabel('Number of people').fill('0');
    await expect(page.getByText(/whole number from 1 to 100/)).toBeVisible();
  });
  test('gpa: weighted GPA, add courses, existing GPA, final grade', async ({ page }) => {
    await page.goto('/gpa-calculator');
    await expect(page.getByTestId('gpa-sem')).toHaveText('3.63'); // A 3, B+ 4, A- 3
    await page.getByRole('button', { name: 'Add a course' }).click();
    await page.getByLabel('Course 4 grade').selectOption('F');
    await expect(page.getByTestId('gpa-sem')).toHaveText('2.79'); // 36.3 points over 13 credits
    await page.getByRole('button', { name: 'Remove course 4' }).click();
    await page.getByText('Add to a GPA you already have').click();
    await page.getByLabel('Current GPA').fill('3');
    await page.getByLabel('Credits so far').fill('30');
    await expect(page.getByTestId('gpa-overall')).toHaveText('3.16'); // (90 + 36.3) / 40
    await page.getByLabel('Current grade (%)').fill('82');
    await page.getByLabel('Grade you want (%)').fill('85');
    await page.getByLabel('Final exam is worth (%)').fill('30');
    await expect(page.getByTestId('final-need')).toContainText('92%');
    await page.getByLabel('Grade you want (%)').fill('99');
    await expect(page.getByTestId('final-need')).toContainText('above 100%');
  });
});

test.describe('picker wheel', () => {
  test('spins to a winner from the list, then removes it', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/random-picker-wheel');
    await page.getByRole('textbox', { name: /Entries/ }).fill('Ann\nBob\nCy');
    await page.getByRole('button', { name: 'Spin the wheel' }).click();
    const winner = page.getByTestId('picker-winner');
    await expect(winner).toBeVisible();
    const name = (await winner.textContent())!;
    expect(['Ann', 'Bob', 'Cy']).toContain(name);
    await page.getByRole('button', { name: 'Remove from the list' }).click();
    const left = (await page.getByRole('textbox', { name: /Entries/ }).inputValue()).split('\n');
    expect(left).toHaveLength(2);
    expect(left).not.toContain(name);
  });
  test('needs two entries', async ({ page }) => {
    await page.goto('/random-picker-wheel');
    await page.getByRole('textbox', { name: /Entries/ }).fill('Only one');
    await expect(page.getByRole('button', { name: 'Spin the wheel' })).toBeDisabled();
    await expect(page.getByText('Add at least two entries')).toBeVisible();
  });
});

test.describe('developer tools', () => {
  test('timestamp: both directions', async ({ page }) => {
    await page.goto('/unix-timestamp-converter');
    await expect(page.getByTestId('ts-iso')).toHaveText('2023-11-14T22:13:20.000Z');
    await expect(page.getByTestId('ts-unit')).toHaveText('seconds');
    await page.getByLabel(/^Unix timestamp/).fill('1700000000000');
    await expect(page.getByTestId('ts-unit')).toHaveText('milliseconds');
    await expect(page.getByTestId('ts-iso')).toHaveText('2023-11-14T22:13:20.000Z');
    await page.getByLabel(/^Unix timestamp/).fill('abc');
    await expect(page.getByText('That is not a valid timestamp')).toBeVisible();
    await expect(page.getByTestId('ts-back-s')).toHaveText('1700000000'); // default date, read as UTC
    await expect(page.getByTestId('ts-back-ms')).toHaveText('1700000000000');
    expect(Number(await page.getByTestId('ts-now-s').textContent())).toBeGreaterThan(1_700_000_000);
  });
  test('jwt: decodes the sample, flags expiry, explains bad input', async ({ page }) => {
    await page.goto('/jwt-decoder');
    await expect(page.getByTestId('jwt-header')).toContainText('"alg": "HS256"');
    await expect(page.getByTestId('jwt-payload')).toContainText('"name": "John Doe"');
    await expect(page.getByTestId('jwt-exp')).toHaveText('2018-01-18T02:30:22.000Z');
    await expect(page.getByTestId('jwt-state')).toContainText('expired');
    await page.getByLabel('Paste a JWT').fill('not a token');
    await expect(page.getByText('A JWT has three parts')).toBeVisible();
    await page.getByLabel('Paste a JWT').fill('');
    await expect(page.getByText('Paste a token to decode it.')).toBeVisible();
  });
});

test.describe('pdf tools', () => {
  test('page numbers: numbers every page, skips the cover, text is readable', async ({ page }) => {
    await page.goto('/add-page-numbers-to-pdf');
    await page.getByTestId('file-input').setInputFiles(pdf('report.pdf', await sample(3)));
    await expect(page.getByTestId('pn-pages')).toHaveText('3 pages');
    await page.getByLabel('Number style').selectOption('page-n-of-total');
    await page.getByLabel(/^Start on page/).fill('2');
    await expect(page.getByTestId('pn-sample')).toContainText('2 pages will be numbered');
    const [dl] = await dlBtn(page, 'Add numbers and download');
    expect(dl.suggestedFilename()).toBe('report-numbered.pdf');
    const file = (await dl.path())!;
    expect((await open(file)).getPageCount()).toBe(3);
    // Read the result back with the PDF to Text tool.
    await page.goto('/pdf-to-text');
    await page.getByTestId('file-input').setInputFiles(pdf('numbered.pdf', readFileSync(file)));
    await expect(page.getByTestId('pt-pages')).toHaveText('3 pages');
    await page.getByLabel(/Add a .Page n. heading/).check();
    const text = await page.getByTestId('pt-out').inputValue();
    expect(text).toContain('--- Page 3 ---\nPage 2 of 2');
    expect(text).toContain('--- Page 2 ---\nPage 1 of 2');
    expect(text).not.toMatch(/--- Page 1 ---\nPage/);
  });
  test('page numbers: rejects a bad start page', async ({ page }) => {
    await page.goto('/add-page-numbers-to-pdf');
    await page.getByTestId('file-input').setInputFiles(pdf('a.pdf', await sample(2)));
    await page.getByLabel(/^Start on page/).fill('9');
    await expect(page.getByText('Start numbering on a page from 1 to 2.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Add numbers and download' })).toBeDisabled();
  });
  test('reorder: moves, removes and saves in the new order', async ({ page }) => {
    await page.goto('/reorder-pdf-pages');
    await page.getByTestId('file-input').setInputFiles(pdf('doc.pdf', await sample(3)));
    await expect(page.getByTestId('ro-count')).toHaveText('3 of 3 pages kept');
    await page.getByRole('button', { name: 'Move page 3 earlier' }).click();
    await page.getByRole('button', { name: 'Move page 3 earlier' }).click();
    expect(await page.getByTestId('ro-list').locator('li').evaluateAll((els) => els.map((e) => e.getAttribute('data-page')))).toEqual(['3', '1', '2']);
    const [dl] = await dlBtn(page, 'Save the new PDF');
    expect(dl.suggestedFilename()).toBe('doc-reordered.pdf');
    expect((await open((await dl.path())!)).getPages().map((p) => p.getWidth())).toEqual([400, 200, 300]);
    await page.getByRole('button', { name: 'Remove page 1' }).click();
    await expect(page.getByTestId('ro-count')).toHaveText('2 of 3 pages kept');
    await page.getByRole('button', { name: 'Reverse the order' }).click();
    const [dl2] = await dlBtn(page, 'Save the new PDF');
    expect((await open((await dl2.path())!)).getPages().map((p) => p.getWidth())).toEqual([300, 400]);
  });
  test('pdf to text: extracts text per page and spots a scan', async ({ page }) => {
    await page.goto('/pdf-to-text');
    await page.getByTestId('file-input').setInputFiles(pdf('t.pdf', await sample(2, ['Hello ToolLoom', 'Second page'])));
    await expect(page.getByTestId('pt-pages')).toHaveText('2 pages');
    const out = page.getByTestId('pt-out');
    await expect(out).toHaveValue(/Hello ToolLoom\n\nSecond page/);
    await page.getByRole('button', { name: 'Choose another PDF' }).click();
    await page.getByTestId('file-input').setInputFiles(pdf('scan.pdf', await sample(1)));
    await expect(page.getByTestId('pt-empty')).toContainText('No text was found');
  });
  test('sign: type a name, place it and save', async ({ page }) => {
    await page.goto('/sign-pdf');
    await page.getByTestId('file-input').setInputFiles(pdf('form.pdf', await sample(1)));
    await page.getByRole('button', { name: 'Type it' }).click();
    await page.getByTestId('sign-typed').fill('Ali Zahid');
    await expect(page.getByTestId('sign-ready')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign and download' })).toBeDisabled();
    const preview = page.getByTestId('sign-preview');
    await expect(preview.locator('canvas')).toBeVisible();
    await preview.click({ position: { x: 120, y: 120 } });
    await expect(page.getByTestId('sign-mark')).toBeVisible();
    const [dl] = await dlBtn(page, 'Sign and download');
    expect(dl.suggestedFilename()).toBe('form-signed.pdf');
    const out = await open((await dl.path())!);
    const res = out.getPage(0).node.Resources()!;
    const xo = res.lookup(PDFName.of('XObject'), PDFDict);
    expect(xo.keys().length).toBeGreaterThan(0);
  });
  test('sign: drawing works with the mouse', async ({ page }, info) => {
    if (info.project.name !== 'desktop') test.skip();
    await page.goto('/sign-pdf');
    await page.getByTestId('file-input').setInputFiles(pdf('form.pdf', await sample(1)));
    const pad = page.getByTestId('sign-pad');
    const box = (await pad.boundingBox())!;
    await page.mouse.move(box.x + 30, box.y + 80);
    await page.mouse.down();
    await page.mouse.move(box.x + 120, box.y + 40, { steps: 8 });
    await page.mouse.move(box.x + 220, box.y + 110, { steps: 8 });
    await page.mouse.up();
    await expect(page.getByTestId('sign-ready')).toBeVisible();
  });
});

const clip = path.join(__dirname, 'fixtures', 'video', 'clip.mp4');
test.describe('video tools (FFmpeg)', () => {
  test('mp4 to mp3: extracts an MP3', async ({ page }, info) => {
    if (info.project.name !== 'desktop') test.skip();
    test.setTimeout(240_000);
    await page.goto('/mp4-to-mp3');
    await page.locator('input[type=file]').setInputFiles(clip);
    await expect(page.getByTestId('video-file')).toContainText('clip.mp4');
    await page.getByLabel('MP3 quality').selectOption('128');
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 200_000 }), page.getByRole('button', { name: 'Extract MP3' }).click()]);
    expect(dl.suggestedFilename()).toBe('clip.mp3');
    const b = readFileSync((await dl.path())!);
    expect(b.length).toBeGreaterThan(1000);
    const id3 = b.subarray(0, 3).toString('latin1') === 'ID3';
    expect(id3 || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0)).toBe(true);
    await expect(page.getByTestId('video-done')).toContainText('Done');
  });
  test('video compressor: saves a smaller MP4', async ({ page }, info) => {
    if (info.project.name !== 'desktop') test.skip();
    test.setTimeout(240_000);
    await page.goto('/video-compressor');
    await page.locator('input[type=file]').setInputFiles(clip);
    await page.getByRole('radio', { name: /Strong/ }).check();
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 200_000 }), page.getByRole('button', { name: 'Compress video' }).click()]);
    expect(dl.suggestedFilename()).toBe('clip-compressed.mp4');
    const b = readFileSync((await dl.path())!);
    expect(b.subarray(4, 8).toString('latin1')).toBe('ftyp');
    expect(b.includes(Buffer.from('moov'))).toBe(true);
    await expect(page.getByTestId('video-done')).toContainText('Done');
  });
});
