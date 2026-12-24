import { expect, test } from '../support/test';

test('contact shows its text, social links and email button', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByText('Contact title', { exact: true })).toBeVisible();
  await expect(page.getByText('Contact description', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://example.com/github');
  await expect(page.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', 'https://example.com/linkedin');
  await expect(page.getByRole('link', { name: 'Email me' })).toHaveAttribute('href', 'mailto:hello@example.com');
});

test.describe('known bugs', () => {
  test.use({ expectErrorPage: true });

  test('contact without its lists does not break the page', async ({ page }) => {
    // Contact.tsx reads `socials` and `button` without a fallback. Remove this line once fixed.
    test.fail();

    const response = await page.goto('/contact-missing-lists');
    expect(response?.status()).toBe(200);
  });
});
