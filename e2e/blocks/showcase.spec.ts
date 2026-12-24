import { expect, test } from '../support/test';

test('showcase with icons shows its text and each icon once', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 2, name: 'Showcase title' })).toBeVisible();
  await expect(page.getByText('Showcase description', { exact: true })).toBeVisible();
  await expect(page.getByRole('img', { name: 'Icon one' })).toHaveCount(1);
  await expect(page.getByRole('img', { name: 'Icon two' })).toHaveCount(1);
  await expect(page.getByRole('img', { name: 'Icon three' })).toHaveCount(1);
});

test('showcase without icons shows its text', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByText('Career title', { exact: true })).toBeVisible();
  await expect(page.getByText('Career description', { exact: true })).toBeVisible();
});
