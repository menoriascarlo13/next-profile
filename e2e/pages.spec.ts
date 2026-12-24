import { expect, test } from './support/test';

test('home page renders the CMS story', async ({ page }) => {
  const response = await page.goto('/');

  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1, name: 'Hero title' })).toBeVisible();
});
