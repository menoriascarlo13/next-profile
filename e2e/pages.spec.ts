import { expect, test } from './support/test';

test('home page renders the CMS story', async ({ page }) => {
  const response = await page.goto('/');

  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1, name: 'Hero title' })).toBeVisible();
});

test('blocks with blank fields do not break the page', async ({ page }) => {
  const response = await page.goto('/empty');

  expect(response?.status()).toBe(200);
  await expect(page.getByText(/^Copyright/)).toBeVisible();
});
