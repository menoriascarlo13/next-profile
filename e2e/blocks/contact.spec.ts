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

  ['/contact-missing-lists', '/contact-social-without-icon', '/contact-button-without-url'].forEach((url) => {
    test(`${url} does not break the page`, async ({ page }) => {
      const response = await page.goto(url);
      expect(response?.status(), 'The sample content is missing').not.toBe(404);

      // Contact.tsx reads these fields without a fallback. Remove this line once fixed.
      test.fail();

      expect(response?.status()).toBe(200);
      await expect(page.getByText('Contact title', { exact: true })).toBeVisible();
    });
  });
});
