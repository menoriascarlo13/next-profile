import { expect, test } from '../support/test';

test('headline shows its title, subtitle and paragraph', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Headline title' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Headline subtitle' })).toBeVisible();
  await expect(page.getByText('Headline paragraph', { exact: true })).toBeVisible();
});
