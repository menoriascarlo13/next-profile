import { expect, test } from '../support/test';

test('hero shows its title, name and profile image', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1, name: 'Hero title' })).toBeVisible();
  await expect(page.getByText('Hero name', { exact: true })).toBeVisible();

  const portrait = page.getByRole('img', { name: 'Hero portrait' });
  await expect(portrait).toBeVisible();
  await expect.poll(() => portrait.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
});
