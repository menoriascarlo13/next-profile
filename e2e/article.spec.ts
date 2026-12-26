import type { Page } from '@playwright/test';

import getImageSize from '../src/tools/getImageSize';
import projectStory from './content/blog/project-story.json';
import { BRIDGE_SCRIPT, getSite, sendStory } from './support/editor';
import { expect, test } from './support/test';

const PROJECT = '/blog/project-story';
const TECHNICAL = '/blog/technical-post';
const EMPTY = '/blog/empty-article';

const getArticle = (page: Page) => page.getByRole('article');

test('a project story shows its details', async ({ page }) => {
  await page.goto(PROJECT);
  const article = getArticle(page);

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(['Project story title']);
  await expect(article.getByText('Project story', { exact: true })).toBeVisible();
  await expect(article.locator('time')).toHaveText('2 May 2026');
  await expect(article.locator('time')).toHaveAttribute('datetime', '2026-05-02');
  await expect(article.getByText('Project story summary', { exact: true })).toBeVisible();
  await expect(article.locator('dt')).toHaveText(['Client', 'Role']);
  await expect(article.locator('dd')).toHaveText(['Client name', 'Role name']);
  await expect(article.getByRole('link', { name: 'See the website' })).toHaveAttribute(
    'href',
    'https://example.com/project'
  );
  await expect(article.getByRole('img', { name: 'Project story cover' })).toBeVisible();
});

test('an article leads back to the list', async ({ page }) => {
  await page.goto(PROJECT);
  await page.getByRole('link', { name: 'All articles' }).click();

  await expect(page).toHaveURL('/blog');
  await expect(page.getByRole('heading', { level: 1, name: 'Blog title' })).toBeVisible();
});

test('images show their caption and keep their proportions', async ({ page }) => {
  await page.goto(PROJECT);
  const figures = getArticle(page).locator('figure');
  const single = figures.filter({ hasText: 'Image caption' });
  const compare = figures.filter({ hasText: 'Compare caption' });

  await expect(single.locator('figcaption')).toHaveText('Image caption');
  const box = await single.getByRole('img', { name: 'Screenshot of the new shop' }).boundingBox();
  expect((box?.width ?? 0) / (box?.height ?? 1)).toBeCloseTo(1600 / 1190, 1);

  await expect(compare.locator('figcaption')).toHaveText('Compare caption');
  await expect(compare.getByText('Before', { exact: true })).toBeVisible();
  await expect(compare.getByText('After', { exact: true })).toBeVisible();
  await expect(compare.getByRole('img', { name: 'The old shop' })).toBeVisible();
  await expect(compare.getByRole('img', { name: 'The new shop' })).toBeVisible();
});

test('the size of an image comes from its address', () => {
  expect(getImageSize('https://a-us.storyblok.com/f/1/1600x1190/abc/shop.png')).toEqual({ height: 1190, width: 1600 });
  // As for an SVG file, or a missing one
  expect(getImageSize('https://a-us.storyblok.com/f/1/x/abc/shop.svg')).toBeNull();
  expect(getImageSize('https://a-us.storyblok.com/f/1/0x0/abc/shop.svg')).toBeNull();
  expect(getImageSize(undefined)).toBeNull();
});

test('a technical post leaves out the client and the role', async ({ page }) => {
  await page.goto(TECHNICAL);

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(['Technical post title']);
  await expect(page.getByText('Hidden client')).toHaveCount(0);
  await expect(page.getByText('Hidden role')).toHaveCount(0);
  await expect(getArticle(page).locator('dl')).toHaveCount(0);
});

test('rich text becomes the right elements', async ({ page }) => {
  await page.goto(TECHNICAL);
  const article = getArticle(page);

  await expect(article.getByRole('heading', { level: 2 })).toHaveText(['Heading one']);
  await expect(article.getByRole('heading', { level: 3 })).toHaveText(['Heading three']);
  await expect(article.locator('p > strong')).toHaveText(['bold']);
  await expect(article.locator('p > em')).toHaveText(['italic', 'both']);
  await expect(article.locator('em > strong')).toHaveText(['both']);
  await expect(article.locator('p > code')).toHaveText(['const a = 1']);
  await expect(article.locator('p:has(br)')).toHaveText('Line oneLine two');
  await expect(article.locator('ul > li')).toHaveText(['Bullet item']);
  await expect(article.locator('ol > li')).toHaveText(['Numbered item']);
  await expect(article.locator('ol')).toHaveAttribute('start', '3');
  await expect(article.locator('blockquote')).toHaveText('Quoted text');
  await expect(article.getByText('Text in an unknown node', { exact: true })).toBeVisible();
  // Shown as text, not run
  await expect(article.getByText('<script>alert(1)</script>', { exact: true })).toBeVisible();
  expect(await article.locator('p').evaluateAll((all) => all.filter((item) => !item.textContent?.trim()).length)).toBe(
    0
  );
});

test('links in the text lead to safe addresses only', async ({ page }) => {
  await page.goto(TECHNICAL);
  const getLink = (name: string) => getArticle(page).getByRole('link', { exact: true, name });

  await expect(getLink('Story link')).toHaveAttribute('href', '/blog/project-story#result');
  await expect(getLink('Web link')).toHaveAttribute('href', 'https://example.com/docs');
  await expect(getLink('Web link')).toHaveAttribute('target', '_blank');
  await expect(getLink('Web link')).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(getLink('Email link')).toHaveAttribute('href', 'mailto:a@example.com');
  await expect(getArticle(page).getByText('Unsafe link')).toBeVisible();
  await expect(getLink('Unsafe link')).toHaveCount(0);
});

test('an article with empty fields shows its name and no empty elements', async ({ page }) => {
  await page.goto(EMPTY);

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(['Empty article']);
  await expect(getArticle(page).locator('h2, figure, dl, pre, img')).toHaveCount(0);
  const empty = await page
    .locator('main :is(h1, h2, h3, p, a, figcaption, ul)')
    .evaluateAll((all) => all.filter((item) => !item.textContent?.trim()).map((item) => item.outerHTML));
  expect(empty).toEqual([]);
});

[PROJECT, TECHNICAL, '/blog'].forEach((path) => {
  test(`${path} ends with the contact section of the homepage`, async ({ page }) => {
    await page.goto(path);

    await expect(page.locator('#contact')).toHaveCount(1);
    const contact = page.locator('main > section').last();
    await expect(contact).toHaveAttribute('id', 'contact');
    await expect(contact.getByRole('heading', { level: 2, name: 'Contact title' })).toBeVisible();
    await expect(contact.getByRole('link', { name: 'Email me' })).toBeVisible();
  });
});

test('a page with its own contact section shows only that one', async ({ page }) => {
  await page.goto('/own-titles');

  await expect(page.locator('main').getByRole('heading', { name: 'Contact title' })).toHaveCount(1);
});

[PROJECT, TECHNICAL].forEach((path) => {
  [320, 390, 820, 1280].forEach((width) => {
    test(`${path} fits a screen of ${width}px`, async ({ page }) => {
      await page.setViewportSize({ height: 800, width });
      await page.goto(path);

      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      const widths = await getArticle(page)
        .locator('p:not(header p, figure p)')
        .evaluateAll((all) => all.map((item) => item.getBoundingClientRect().width));
      expect(Math.max(...widths)).toBeLessThanOrEqual(720);
    });
  });
});

test('typing in the Storyblok editor changes the article straight away', async ({ page }) => {
  await page.route('https://app.storyblok.com/**', (route) =>
    route.fulfill({ body: BRIDGE_SCRIPT, contentType: 'text/javascript' })
  );
  await page.goto('/robots.txt');
  await page.setContent(
    `<iframe src="${PROJECT}?_storyblok=${projectStory.id}&_storyblok_tk[timestamp]=1" width="1200" height="800"></iframe>`
  );
  const site = await getSite(page);
  await sendStory(site, { ...projectStory, content: { ...projectStory.content, title: 'Changed title' } });

  await expect(site.getByRole('heading', { level: 1 })).toHaveText('Changed title');
});
