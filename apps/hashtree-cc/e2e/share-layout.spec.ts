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
