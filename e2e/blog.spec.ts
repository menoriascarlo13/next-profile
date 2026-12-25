import type { Page } from '@playwright/test';

import { expect, test } from './support/test';

const getMenu = (page: Page) => page.getByRole('navigation', { name: 'Main' });

const openMenu = async (page: Page, isMobile: boolean) => {
  if (isMobile) await page.getByRole('button', { exact: true, name: 'Menu' }).click();
};

test('the blog page marks its own link in the menu', async ({ isMobile, page }) => {
  await page.goto('/blog');
  await expect(page.getByRole('heading', { level: 1, name: 'Blog title' })).toBeVisible();
  await openMenu(page, isMobile);

  await expect(getMenu(page).locator('[aria-current]')).toHaveText(['Blog']);
  await expect(getMenu(page).getByRole('link', { name: 'Blog' })).toHaveAttribute('aria-current', 'page');
});

test('the name leads home from another page, and to the top on the homepage', async ({ page }) => {
  const name = page.getByRole('link', { name: 'Carlo Menorias' });

  await page.goto('/');
  await expect(name).toHaveAttribute('href', '#top');
  await page.goto('/blog');
  await expect(name).toHaveAttribute('href', '/');
  await name.click();
  await expect(page.getByRole('heading', { level: 1, name: 'Hero title' })).toBeVisible();
});

test('there is no Blog link without a blog page', async ({ isMobile, page }) => {
  // Only this site opens /no-key, since both sites share their saved pages
  await page.goto('http://localhost:3211/no-key');
  await openMenu(page, isMobile);

  await expect(getMenu(page).getByRole('link')).toHaveText(['Services', 'Work', 'Skills', 'Certificates', 'Contact']);
});
