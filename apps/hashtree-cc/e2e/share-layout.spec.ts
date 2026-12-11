import { test, expect } from './fixtures';

test('sharing controls fit small screens with network stats enabled', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.addInitScript(() => {
    localStorage.setItem('hashtree-cc-settings-v1', JSON.stringify({ ui: { showBandwidthIndicator: true } }));
  });
  await page.goto('/');
  await expect(page.getByTestId('bandwidth-indicator')).toBeVisible();
  await expect(page.getByTestId('text-save')).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('navigation').locator('[aria-current="page"]')).toHaveText('Share Privately');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.getByRole('link', { name: 'For Developers' }).click();
  await expect(page.getByRole('navigation').locator('[aria-current="page"]')).toHaveText('For Developers');
});

test('keyboard users can choose a file or move on to the text editor', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('connectivity-indicator').focus();
  await page.keyboard.press('Tab');
  await expect(page.getByTestId('file-input')).toBeFocused();
  const chooser = page.waitForEvent('filechooser');
  await page.keyboard.press('Enter');
  await (await chooser).setFiles([]);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('textbox', { name: 'Text to share' })).toBeFocused();
});

test('developer instructions stay readable on wide screens and commands wrap on phones', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/#/dev');
  const instructions = page.getByText('macOS/Linux shell bootstrap', { exact: false });
  await expect(instructions).toBeVisible();
  expect(await instructions.evaluate(el => el.clientWidth)).toBeLessThanOrEqual(720);
  expect(await instructions.evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(15);

  await page.setViewportSize({ width: 320, height: 568 });
  const clone = page.locator('code').filter({ hasText: 'git clone htree://' });
  await expect(clone).toBeVisible();
  expect(await clone.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await page.context().grantPermissions(['clipboard-write', 'clipboard-read']);
  await page.getByRole('button', { name: 'Copy command' }).nth(2).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await clone.textContent());
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the Iris Apps link opens the screenshot within an existing developer page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/dev/git-without-github');
  await expect(page.locator('#git-without-github')).toBeInViewport();

  await page.goto('/#/dev/iris-apps');
  await expect(page.getByRole('img', { name: 'Iris Apps launcher' })).toBeInViewport();
  await page.reload();
  await expect(page.locator('#iris-apps')).toBeInViewport();
});
