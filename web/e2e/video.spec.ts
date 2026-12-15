import { expect, test, type Page } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const fx = (n: string) => path.join(__dirname, 'fixtures', 'video', n);
const ascii = (b: Buffer, from: number, to: number) => b.subarray(from, to).toString('latin1');

type Case = { slug: string; file: string; ext: string; check: (b: Buffer) => void };
const mp4 = (b: Buffer) => { expect(ascii(b, 4, 8)).toBe('ftyp'); expect(ascii(b, 8, 12)).not.toBe('qt  '); expect(b.includes(Buffer.from('moov'))).toBe(true); };
const mov = (b: Buffer) => { expect(ascii(b, 4, 8)).toBe('ftyp'); expect(ascii(b, 8, 12)).toBe('qt  '); };
const webm = (b: Buffer) => { expect([...b.subarray(0, 4)]).toEqual([0x1a, 0x45, 0xdf, 0xa3]); expect(b.includes(Buffer.from('webm'))).toBe(true); };
const avi = (b: Buffer) => { expect(ascii(b, 0, 4)).toBe('RIFF'); expect(ascii(b, 8, 12)).toBe('AVI '); };
const gif = (b: Buffer) => { expect(ascii(b, 0, 6)).toBe('GIF89a'); expect(b[b.length - 1]).toBe(0x3b); };

const CASES: Case[] = [
  { slug: 'mov-to-mp4', file: 'clip.mov', ext: 'mp4', check: mp4 },
  { slug: 'mp4-to-mov', file: 'clip.mp4', ext: 'mov', check: mov },
  { slug: 'mkv-to-mp4', file: 'clip.mkv', ext: 'mp4', check: mp4 },
  { slug: 'mp4-to-webm', file: 'clip.mp4', ext: 'webm', check: webm },
  { slug: 'webm-to-mp4', file: 'clip.webm', ext: 'mp4', check: mp4 },
  { slug: '3gp-to-mp4', file: 'clip.3gp', ext: 'mp4', check: mp4 },
  { slug: 'mts-to-mp4', file: 'clip.mts', ext: 'mp4', check: mp4 },
  { slug: 'mp4-to-gif', file: 'clip.mp4', ext: 'gif', check: gif },
  { slug: 'mov-to-gif', file: 'clip.mov', ext: 'gif', check: gif },
  // These use FFmpeg (slower; loads about 30 MB of WebAssembly the first time).
  { slug: 'avi-to-mp4', file: 'clip.avi', ext: 'mp4', check: mp4 },
  { slug: 'wmv-to-mp4', file: 'clip.wmv', ext: 'mp4', check: mp4 },
  { slug: 'flv-to-mp4', file: 'clip.flv', ext: 'mp4', check: mp4 },
  { slug: 'mpeg-to-mp4', file: 'clip.mpg', ext: 'mp4', check: mp4 },
  { slug: 'mp4-to-avi', file: 'clip.mp4', ext: 'avi', check: avi },
  { slug: 'mkv-to-avi', file: 'clip.mkv', ext: 'avi', check: avi },
];

async function run(page: Page, c: Case) {
  await page.goto(`/${c.slug}`);
  await page.locator('input[type=file]').setInputFiles(fx(c.file));
  await expect(page.getByTestId('video-file')).toContainText(c.file);
  const button = c.ext === 'gif' ? 'Make GIF' : `Convert to ${c.ext.toUpperCase()}`;
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 200_000 }), page.getByRole('button', { name: button }).click()]);
  const out = process.env.VIDEO_OUT;
  const stem = c.file.replace(/\.[^.]+$/, '');
  expect(dl.suggestedFilename()).toBe(`${stem}.${c.ext}`);
  const p = out ? (mkdirSync(out, { recursive: true }), path.join(out, `${c.slug}.${c.ext}`)) : await dl.path();
  if (out) await dl.saveAs(p!);
  const bytes = readFileSync(p!);
  expect(bytes.length).toBeGreaterThan(1000);
  c.check(bytes);
  await expect(page.getByTestId('video-done')).toContainText('Done');
}

for (const c of CASES) {
  test(`${c.slug}: converts a real video`, async ({ page }, info) => {
    if (info.project.name !== 'desktop') test.skip();
    test.setTimeout(240_000);
    await run(page, c);
  });
}

test('mts-to-mp4: Dolby (AC-3) sound is carried into the MP4', async ({ page }, info) => {
  if (info.project.name !== 'desktop') test.skip();
  await page.goto('/mts-to-mp4');
  await page.locator('input[type=file]').setInputFiles(fx('clip-ac3.mts'));
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 90_000 }), page.getByRole('button', { name: 'Convert to MP4' }).click()]);
  const bytes = readFileSync((await dl.path())!);
  mp4(bytes);
  expect(bytes.includes(Buffer.from('ac-3'))).toBe(true);
  await expect(page.getByTestId('video-done')).toContainText('Done');
});

test('video tools: wrong file type and unreadable files give clear messages', async ({ page }, info) => {
  if (info.project.name !== 'desktop') test.skip();
  await page.goto('/mov-to-mp4');
  await page.locator('input[type=file]').setInputFiles(fx('clip.mkv'));
  await expect(page.locator('.error')).toContainText('Please choose a .mov file');
  await page.locator('input[type=file]').setInputFiles({ name: 'broken.mov', mimeType: 'video/quicktime', buffer: Buffer.from('this is not a video at all') });
  await page.getByRole('button', { name: 'Convert to MP4' }).click();
  await expect(page.locator('.error')).toContainText(/could not be read|cannot be converted|No video/);
});

test('mp4-to-gif: settings are checked', async ({ page }, info) => {
  if (info.project.name !== 'desktop') test.skip();
  await page.goto('/mp4-to-gif');
  await page.locator('input[type=file]').setInputFiles(fx('clip.mp4'));
  await page.getByLabel(/^Length/).fill('45');
  await expect(page.locator('.error')).toContainText('at most 30 seconds');
  await expect(page.getByRole('button', { name: 'Make GIF' })).toBeDisabled();
  await page.getByLabel(/^Length/).fill('1');
  await page.getByLabel(/^Start at/).fill('50');
  await page.getByRole('button', { name: 'Make GIF' }).click();
  await expect(page.locator('.error')).toContainText('after the end of the video');
});
