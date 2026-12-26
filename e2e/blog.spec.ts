import type { Page } from '@playwright/test';

import { TEXTS } from '../src/configs/texts';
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

const getTag = (page: Page, name: string) => page.locator(`meta[property="${name}"], meta[name="${name}"]`);

test('an article describes itself to search engines and when shared', async ({ page }) => {
  await page.goto('/blog/project-story');

  await expect(page).toHaveTitle('Project story title | John Carlo Menorias');
  await expect(getTag(page, 'og:title')).toHaveAttribute('content', 'Project story title | John Carlo Menorias');
  await expect(getTag(page, 'description')).toHaveAttribute('content', 'Project story summary');
  await expect(getTag(page, 'og:description')).toHaveAttribute('content', 'Project story summary');
  await expect(getTag(page, 'og:type')).toHaveAttribute('content', 'article');
  await expect(getTag(page, 'article:published_time')).toHaveAttribute('content', '2026-05-02');
  await expect(getTag(page, 'og:image')).toHaveAttribute('content', '/400.svg');
  await expect(getTag(page, 'og:image:alt')).toHaveAttribute('content', 'Project story cover');
  await expect(getTag(page, 'twitter:card')).toHaveAttribute('content', 'summary_large_image');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://example.test/blog/project-story'
  );
  await expect(page.locator('link[rel="alternate"]')).toHaveCount(0);
});

test('an article without a summary or cover uses the shared description and no image', async ({ page }) => {
  await page.goto('/blog/empty-article');

  await expect(page).toHaveTitle('Empty article | John Carlo Menorias');
  await expect(getTag(page, 'description')).toHaveAttribute('content', TEXTS.en.seo.description);
  await expect(getTag(page, 'twitter:card')).toHaveAttribute('content', 'summary');
  await expect(getTag(page, 'og:image')).toHaveCount(0);
  await expect(getTag(page, 'og:image:alt')).toHaveCount(0);
});

test('the blog page has its own description and address', async ({ page }) => {
  await page.goto('/blog');

  await expect(getTag(page, 'description')).toHaveAttribute('content', 'Blog description');
  await expect(getTag(page, 'og:type')).toHaveAttribute('content', 'website');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://example.test/blog');
});
