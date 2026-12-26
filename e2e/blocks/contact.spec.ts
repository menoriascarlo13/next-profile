import { expect, test } from '../support/test';

test('contact shows its text, social links and email button', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByText('Contact title', { exact: true })).toBeVisible();
  await expect(page.getByText('Contact description', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://example.com/github');
  await expect(page.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', 'https://example.com/linkedin');
  await expect(page.getByRole('link', { name: 'Email me' })).toHaveAttribute('href', 'mailto:hello@example.com');
});

test.describe('missing fields', () => {
  test('contact without its lists still shows its title', async ({ page }) => {
    const response = await page.goto('/contact-missing-lists');

    expect(response?.status()).toBe(200);
    await expect(page.getByText('Contact title', { exact: true })).toBeVisible();
  });

  test('social link without an icon keeps its name', async ({ page }) => {
    const response = await page.goto('/contact-social-without-icon');

    expect(response?.status()).toBe(200);
    await expect(page.getByRole('link', { name: 'GitHub' })).toBeVisible();
  });

  test('button without a URL is left out', async ({ page }) => {
    const response = await page.goto('/contact-button-without-url');

    expect(response?.status()).toBe(200);
    await expect(page.getByText('Contact title', { exact: true })).toBeVisible();
    await expect(page.locator('main').getByText('Email me')).toHaveCount(0);
  });
});

test('contact without a heading block uses its own title and turns its links into buttons', async ({ page }) => {
  await page.goto('/own-titles');

  await expect(page.getByRole('heading', { level: 2, name: 'Contact title' })).toBeVisible();
  // The email icon link has the same address as the button, so it isn't repeated
  await expect(page.locator('#contact').getByRole('link')).toHaveText(['Email me', 'LinkedIn']);
});
