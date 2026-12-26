import type { Page } from '@playwright/test';

import { expect, test } from '../support/test';

// The section of the list, found by one of its cards
const getList = (page: Page) => page.locator('main > section', { hasText: 'Technical post title' });
const getCard = (page: Page, title: string) => getList(page).getByRole('listitem').filter({ hasText: title });

test('the homepage shows its newest articles', async ({ page }) => {
  await page.goto('/');

  const list = getList(page);
  await expect(list.getByRole('heading', { level: 2, name: 'Latest articles' })).toBeVisible();
  await expect(list.getByRole('heading', { level: 3 })).toHaveText(['Technical post title', 'Project story title']);
});

test('a card shows the kind, date and summary of its article, and links to it', async ({ page }) => {
  await page.goto('/');

  const card = getCard(page, 'Technical post title');
  await expect(card.getByText('Technical post', { exact: true })).toBeVisible();
  await expect(card.locator('time')).toHaveText('10 Jun 2026');
  await expect(card.locator('time')).toHaveAttribute('datetime', '2026-06-10');
  await expect(card.getByText('Technical post summary', { exact: true })).toBeVisible();
  await expect(card.getByRole('link')).toHaveAttribute('href', '/blog/technical-post');
  await expect(getCard(page, 'Project story title').getByRole('img', { name: 'Project story cover' })).toBeVisible();
});

test('the whole card is the link', async ({ page }) => {
  await page.goto('/');
  const card = getCard(page, 'Project story title');
  await card.scrollIntoViewIfNeeded();

  const href = await card.evaluate((element) => {
    const { left, top } = element.getBoundingClientRect();
    return document
      .elementFromPoint(left + 20, top + 20)
      ?.closest('a')
      ?.getAttribute('href');
  });
  expect(href).toBe('/blog/project-story');
});

test('the blog page shows every article under its own title', async ({ page }) => {
  await page.goto('/blog');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Blog title');
  await expect(getList(page).getByRole('heading', { level: 2 })).toHaveText([
    'Technical post title',
    'Project story title',
    'Empty article'
  ]);
});

test('an article with empty fields shows only its name and date', async ({ page }) => {
  await page.goto('/blog');

  const card = getCard(page, 'Empty article');
  await expect(card).toHaveText('15 Jan 2026Empty article');
  await expect(card.getByRole('img')).toHaveCount(0);
});

test('on the Swedish homepage the articles are marked as English', async ({ page }) => {
  await page.goto('/sv');

  const list = getList(page);
  const card = getCard(page, 'Technical post title');
  await expect(list.getByRole('heading', { level: 2, name: 'Latest articles (sv)' })).toBeVisible();
  await expect(list.getByText('Artiklarna är på engelska.')).toBeVisible();
  await expect(card.getByText('Teknisk artikel', { exact: true })).toBeVisible();
  await expect(card.locator('time')).toHaveText('10 juni 2026');
  await expect(card.locator('[lang="en"]')).toHaveText(['Technical post title', 'Technical post summary']);
  await expect(card.getByRole('link')).toHaveAttribute('href', '/blog/technical-post');
  await expect(card.getByRole('link')).toHaveAttribute('hreflang', 'en');
});

test('without articles the homepage has no list, and another page says so', async ({ page, request }) => {
  const site = 'http://localhost:3211';
  // Saved before the articles go, because e2e/blog.spec.ts needs that page with articles and without a blog page
  expect((await request.get(`${site}/no-key`)).status()).toBe(200);
  await Promise.all(
    ['empty-article', 'project-story', 'technical-post'].map((slug) =>
      request.delete(`http://localhost:4011/test/stories/blog/${slug}`)
    )
  );

  await page.goto(`${site}/no-articles`);
  await expect(page.getByText('No articles yet.', { exact: true })).toBeVisible();

  // The homepage at an address that only this site opens, since both sites share their saved pages
  await page.goto(`${site}/home`);
  await expect(page.getByRole('heading', { level: 1, name: 'Hero title' })).toBeVisible();
  await expect(page.getByText('Latest articles')).toHaveCount(0);
  await expect(page.getByText('No articles yet.')).toHaveCount(0);
});

[
  { perRow: 1, width: 390 },
  { perRow: 2, width: 820 },
  { perRow: 3, width: 1280 }
].forEach(({ perRow, width }) => {
  test(`articles are ${perRow} per row at ${width}px`, async ({ page }) => {
    // Cards that still slide in are at different heights
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ height: 900, width });
    await page.goto('/blog');

    const tops = await getList(page)
      .getByRole('listitem')
      .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().top));
    expect(tops.filter((top) => top === tops[0])).toHaveLength(perRow);
  });
});

test('a long word in a title does not make a phone scroll sideways', async ({ page }) => {
  await page.setViewportSize({ height: 700, width: 320 });
  await page.goto('/blog');
  await getCard(page, 'Technical post title')
    .getByRole('link')
    .evaluate((link) => {
      Object.assign(link, { textContent: 'Tillgänglighetsredogörelsemall'.repeat(3) });
    });

  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
