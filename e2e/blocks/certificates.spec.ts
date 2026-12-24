import type { Page } from '@playwright/test';

import { expect, test } from '../support/test';

const getCards = (page: Page) => page.locator('[class*="Card_Card"]');
const getLoadMore = (page: Page) => page.getByRole('button', { name: /Certificates$/ });

test('certificates load in steps until all are shown', async ({ page }) => {
  await page.goto('/');

  // Two or four at a time, depending on the screen and on when the page finished loading
  await expect(getLoadMore(page)).toHaveText(/^[24]\/5 Certificates$/);
  await expect(page.getByText('Certificate 5', { exact: true })).toHaveCount(0);

  await expect(async () => {
    if (await getLoadMore(page).isVisible()) await getLoadMore(page).click();
    await expect(getLoadMore(page)).toBeHidden({ timeout: 100 });
  }).toPass();

  await expect(getCards(page)).toHaveCount(5);

  // Cards fade in once they are scrolled to
  await page.getByText('Certificate 5', { exact: true }).scrollIntoViewIfNeeded();
  await expect(getCards(page).last()).toHaveCSS('opacity', '1');
  await expect(getCards(page).last()).toContainText('Description 5');
});

test('certificates link only when they have a URL', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('link', { name: 'Certificate 1' })).toHaveAttribute(
    'href',
    'https://example.com/certificate-1'
  );
  await expect(page.getByText('Certificate 2', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Certificate 2' })).toHaveCount(0);
});

test.describe('known bugs', () => {
  // Below 1024px the step is always two, so the result doesn't depend on timing
  test.use({ expectErrorPage: true, viewport: { height: 900, width: 800 } });

  test('load more goes away once every certificate is shown', async ({ page }) => {
    await page.goto('/certificates-even');
    await expect(getLoadMore(page)).toHaveText('2/4 Certificates');
    await getLoadMore(page).click();
    await expect(getCards(page)).toHaveCount(4);

    // The button stays when the total equals the current limit. Remove this line once fixed.
    test.fail();

    await expect(getLoadMore(page)).toBeHidden({ timeout: 1000 });
  });

  test('certificates without their list do not break the page', async ({ page }) => {
    const response = await page.goto('/certificates-missing-list');
    expect(response?.status(), 'The sample content is missing').not.toBe(404);

    // Certificates.tsx reads `certificate` without a fallback. Remove this line once fixed.
    test.fail();

    expect(response?.status()).toBe(200);
    await expect(page.getByText(/^Copyright/)).toBeVisible();
  });
});
