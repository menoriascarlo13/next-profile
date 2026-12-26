import draftStory from './content-drafts/blog/draft-article.json';
import { openVisualEditor, sendStory } from './support/editor';
import { expect, test } from './support/test';

const SECRET = 'e2e-preview-secret';
const TOKEN = 'e2e-preview';

const getUrl = (slug: string, secret = SECRET) => `/preview?secret=${secret}&slug=${slug}`;

test('a draft article shows in the preview, and nowhere else', async ({ page, request }) => {
  await page.goto(getUrl('blog/draft-article'));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Draft article title');

  expect((await request.get('/blog/draft-article')).status()).toBe(404);
  expect(await (await request.get('/blog')).text()).not.toContain('Draft article title');
  expect(await (await request.get('/sitemap.xml')).text()).not.toContain('draft-article');
});

test('unpublished changes to a published article show in the preview only', async ({ page }) => {
  await page.goto(getUrl('blog/project-story'));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Project story draft title');

  await page.goto('/blog/project-story');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Project story title');
});

test('the blog page lists drafts in the preview', async ({ page }) => {
  await page.goto(getUrl('blog/'));

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Blog title');
  await expect(page.locator('main').getByRole('link', { name: 'Draft article title' })).toBeVisible();
});

['', '/', 'home'].forEach((slug) => {
  test(`the preview of "${slug}" is the homepage`, async ({ page }) => {
    await page.goto(getUrl(slug));

    await expect(page.getByRole('heading', { level: 1, name: 'Hero title' })).toBeVisible();
    await expect(page.locator('link[rel="canonical"], link[rel="alternate"], meta[property="og:url"]')).toHaveCount(0);
  });
});

[
  { name: 'a wrong secret', url: getUrl('home', 'wrong') },
  { name: 'an empty secret', url: getUrl('home', '') },
  { name: 'no secret', url: '/preview?slug=home' },
  { name: 'two secrets', url: `/preview?secret=${SECRET}&secret=${SECRET}&slug=home` },
  { name: 'two slugs', url: `${getUrl('home')}&slug=blog` },
  { name: 'an unknown slug', url: getUrl('nope') },
  { name: 'a slug that leads elsewhere', url: getUrl('blog/..%2fhome') },
  { name: 'a slug with parameters', url: getUrl('home%3Fversion=published') },
  { name: 'another language', url: `/sv${getUrl('home')}` },
  { name: 'a site without a secret', url: `http://localhost:3211${getUrl('home', '')}` }
].forEach(({ name, url }) => {
  test(`the preview is a 404 with ${name}`, async ({ request }) => {
    const response = await request.get(url);

    expect(response.status()).toBe(404);
    expect(await response.text()).not.toContain('Hero title');
  });
});

test('previews are never saved, indexed or passed on', async ({ request }) => {
  const headers = (await request.get(getUrl('blog/draft-article'))).headers();

  expect(headers['cache-control']).toBe('private, no-store');
  expect(headers['referrer-policy']).toBe('no-referrer');
  expect(headers['x-robots-tag']).toBe('noindex');
});

test('the page holds the secret only in its own address, and never the token', async ({ request }) => {
  const html = await (await request.get(getUrl('blog/draft-article'))).text();
  const [, data] = html.match(/<script id="__NEXT_DATA__"[^>]*>(.*?)<\/script>/) ?? [];

  expect(data).toBeTruthy();
  expect(html).not.toContain(`${TOKEN}"`);
  // Next.js adds the address of the page here, which the reader already has
  expect(JSON.stringify(JSON.parse(data).props)).not.toContain(SECRET);
  expect(html.replace(data, '')).not.toContain(SECRET);
});

test.describe('in the Storyblok editor', () => {
  test.use({ permissions: ['local-network-access'] });

  test('a draft changes while typing', async ({ page }) => {
    const { site } = await openVisualEditor(page, getUrl('blog/draft-article'), { storyId: draftStory.id });
    await expect(site.getByRole('heading', { level: 1 })).toHaveText('Draft article title');

    await sendStory(site, { ...draftStory, content: { ...draftStory.content, title: 'Typed title' } });
    await expect(site.getByRole('heading', { level: 1 })).toHaveText('Typed title');
  });
});

// Drafts have no page of their own, so loading their links early gives a 404
test('links in a preview load nothing before they are followed', async ({ page }) => {
  const early: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/_next/data/')) early.push(request.url());
  });
  await page.goto(getUrl('blog/'), { waitUntil: 'load' });
  const card = page.locator('main').getByRole('link', { name: 'Draft article title' });
  await card.scrollIntoViewIfNeeded();
  await card.hover();
  // Next.js loads links once the browser is idle
  await page.waitForTimeout(1500);

  await expect(card).toHaveAttribute('href', '/blog/draft-article');
  expect(early).toEqual([]);
});
