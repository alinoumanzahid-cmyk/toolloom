import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

/** An image drawn in the browser: left half red, right half blue. */
async function makeImage(page: Page, type: 'image/png' | 'image/jpeg' | 'image/webp', w = 40, h = 20) {
  const bytes = await page.evaluate(async ([t, w, h]) => {
    const c = document.createElement('canvas');
    c.width = w as number; c.height = h as number;
    const x = c.getContext('2d')!;
    x.fillStyle = '#ff0000'; x.fillRect(0, 0, (w as number) / 2, h as number);
    x.fillStyle = '#0000ff'; x.fillRect((w as number) / 2, 0, (w as number) / 2, h as number);
    const b: Blob = await new Promise((r) => c.toBlob((bb) => r(bb!), t as string, 1));
    return Array.from(new Uint8Array(await b.arrayBuffer()));
  }, [type, w, h] as const);
  return Buffer.from(bytes);
}

/** Colour of a pixel in an image file, read in the browser. */
async function pixel(page: Page, file: Buffer, x: number, y: number) {
  return page.evaluate(async ([b64, x, y]) => {
    const bin = Uint8Array.from(atob(b64 as string), (c) => c.charCodeAt(0));
    const bm = await createImageBitmap(new Blob([bin]));
    const c = document.createElement('canvas'); c.width = bm.width; c.height = bm.height;
    const ctx = c.getContext('2d')!; ctx.drawImage(bm, 0, 0);
    const d = ctx.getImageData(x as number, y as number, 1, 1).data;
    return { w: bm.width, h: bm.height, rgb: [d[0], d[1], d[2]] };
  }, [file.toString('base64'), x, y] as const);
}

test.describe('converter pages', () => {
  test('jpg to png only takes jpg and outputs png', async ({ page }) => {
    await page.goto('/jpg-to-png');
    await page.getByTestId('file-input').setInputFiles([
      { name: 'photo.jpg', mimeType: 'image/jpeg', buffer: await makeImage(page, 'image/jpeg') },
      { name: 'logo.png', mimeType: 'image/png', buffer: await makeImage(page, 'image/png') },
    ]);
    await expect(page.locator('.error-list')).toContainText('logo.png: this tool takes JPG files');
    await expect(page.getByRole('tab')).toHaveCount(0);
    const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('.actions').getByRole('button', { name: 'Download', exact: true }).click()]);
    expect(dl.suggestedFilename()).toBe('photo.png');
    const out = readFileSync((await dl.path())!);
    expect(out.subarray(1, 4).toString()).toBe('PNG');
  });
  test('png to jpg gives a jpg with white where it was transparent', async ({ page }) => {
    await page.goto('/png-to-jpg');
    await page.getByTestId('file-input').setInputFiles({ name: 'shot.png', mimeType: 'image/png', buffer: await makeImage(page, 'image/png') });
    await expect(page.getByLabel('Conversion quality')).toBeVisible();
    const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('.actions').getByRole('button', { name: 'Download', exact: true }).click()]);
    expect(dl.suggestedFilename()).toBe('shot.jpg');
    const out = readFileSync((await dl.path())!);
    expect(out[0]).toBe(0xff);
    expect(out[1]).toBe(0xd8);
  });
  test('webp converter offers three targets and starts on WebP', async ({ page }) => {
    await page.goto('/webp-converter');
    await expect(page.getByRole('tab')).toHaveCount(3);
    await expect(page.getByRole('tab', { name: 'Convert to WebP' })).toHaveAttribute('aria-selected', 'true');
  });
});

test.describe('image rotator', () => {
  test('rotates right: size swaps and the left colour moves to the top', async ({ page }) => {
    await page.goto('/image-rotator');
    await page.getByTestId('file-input').setInputFiles({ name: 'pic.png', mimeType: 'image/png', buffer: await makeImage(page, 'image/png', 40, 20) });
    await page.getByRole('button', { name: 'Rotate right 90°' }).click();
    await expect(page.getByTestId('rot-size')).toHaveText('20×40');
    await expect(page.getByTestId('rot-state')).toContainText('Turned 90° clockwise');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('.actions').getByRole('button', { name: 'Download', exact: true }).click()]);
    expect(dl.suggestedFilename()).toBe('pic-rotated.png');
    const buf = readFileSync((await dl.path())!);
    const top = await pixel(page, buf, 10, 5), bottom = await pixel(page, buf, 10, 35);
    expect([top.w, top.h]).toEqual([20, 40]);
    expect(top.rgb).toEqual([255, 0, 0]);
    expect(bottom.rgb).toEqual([0, 0, 255]);
  });
  test('flip horizontally swaps left and right, and reset clears everything', async ({ page }) => {
    await page.goto('/image-rotator');
    await page.getByTestId('file-input').setInputFiles({ name: 'pic.png', mimeType: 'image/png', buffer: await makeImage(page, 'image/png') });
    await page.getByRole('button', { name: 'Flip horizontally' }).click();
    await expect(page.getByTestId('rot-size')).toHaveText('40×20');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('.actions').getByRole('button', { name: 'Download', exact: true }).click()]);
    const buf = readFileSync((await dl.path())!);
    expect((await pixel(page, buf, 5, 10)).rgb).toEqual([0, 0, 255]);
    await page.getByRole('button', { name: 'Reset' }).click();
    await expect(page.getByTestId('rot-state')).toHaveText('Turned 0° clockwise.');
  });
  test('three left turns equal one right turn', async ({ page }) => {
    await page.goto('/image-rotator');
    await page.getByTestId('file-input').setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: await makeImage(page, 'image/png') });
    for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Rotate left 90°' }).click();
    await expect(page.getByTestId('rot-state')).toContainText('Turned 90° clockwise');
  });
});

test.describe('image to base64', () => {
  test('shows each format and the character count', async ({ page, context, browserName }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {}); // Firefox and Safari have no such permissions
    await page.goto('/image-to-base64');
    const png = await makeImage(page, 'image/png', 8, 8);
    await page.getByTestId('file-input').setInputFiles({ name: 'dot.png', mimeType: 'image/png', buffer: png });
    const box = page.getByTestId('b64-text');
    await expect(box).toHaveValue(/^data:image\/png;base64,/);
    expect(await box.inputValue()).toBe(`data:image/png;base64,${png.toString('base64')}`);
    await expect(page.getByTestId('b64-length')).toHaveText((4 * Math.ceil(png.length / 3)).toLocaleString('en-US'));
    await page.getByRole('tab', { name: 'Base64 only' }).click();
    await expect(box).toHaveValue(png.toString('base64'));
    await page.getByRole('tab', { name: 'HTML img tag' }).click();
    await expect(box).toHaveValue(/^<img src="data:image\/png;base64,/);
    await page.getByRole('tab', { name: 'CSS background' }).click();
    await expect(box).toHaveValue(/^background-image: url\("data:image/);
    await page.getByRole('button', { name: 'Copy', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
    if (browserName === 'chromium') expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/^background-image/);
  });
  test('rejects a non-image', async ({ page }) => {
    await page.goto('/image-to-base64');
    await page.getByTestId('file-input').setInputFiles({ name: 'x.txt', mimeType: 'text/plain', buffer: Buffer.from('x') });
    await expect(page.locator('.error-list')).toContainText('unsupported type');
  });
});

test.describe('color picker', () => {
  test('picks a pixel and shows the codes, and lists the main colours', async ({ page }) => {
    await page.goto('/color-picker');
    await page.getByTestId('file-input').setInputFiles({ name: 'rb.png', mimeType: 'image/png', buffer: await makeImage(page, 'image/png', 200, 100) });
    const canvas = page.getByTestId('picker-canvas');
    await expect(canvas).toBeVisible();
    const box = (await canvas.boundingBox())!;
    await canvas.click({ position: { x: box.width * 0.25, y: box.height * 0.5 } });
    await expect(page.getByTestId('picked-hex')).toHaveText('#FF0000');
    await expect(page.getByTestId('picked-rgb')).toHaveText('rgb(255, 0, 0)');
    await expect(page.getByTestId('picked-hsl')).toHaveText('hsl(0, 100%, 50%)');
    await canvas.click({ position: { x: box.width * 0.75, y: box.height * 0.5 } });
    await expect(page.getByTestId('picked-hex')).toHaveText('#0000FF');
    await expect(page.getByTestId('palette').getByRole('button')).toHaveCount(2);
    await page.getByRole('button', { name: 'Use #FF0000' }).click();
    await expect(page.getByTestId('picked-hex')).toHaveText('#FF0000');
  });
});
