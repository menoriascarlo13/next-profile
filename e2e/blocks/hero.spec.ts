import { expect, test } from '../support/test';

test('hero shows its title, name and profile image', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1, name: 'Hero title' })).toBeVisible();
  await expect(page.getByText('Hero name', { exact: true })).toBeVisible();

  const portrait = page.getByRole('img', { name: 'Hero portrait' });
  await expect(portrait).toBeVisible();
  await expect.poll(() => portrait.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
});

test('hero shows its intro and only the links with a URL', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByText('Hero intro', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Write to me' })).toHaveAttribute('href', 'mailto:hello@example.com');
  await expect(page.getByRole('link', { name: 'Hero profile' })).toHaveAttribute('href', 'https://example.com/profile');
  await expect(page.getByText('Hero without URL')).toHaveCount(0);
});

test('hero leaves out a name that its title already says', async ({ page }) => {
  await page.goto('/own-titles');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText("I'm Carlo, a frontend engineer");
  await expect(page.getByText("I'm Carlo", { exact: true })).toHaveCount(0);
});
