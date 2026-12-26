import type { Locator, Page } from '@playwright/test';

import highlightCode from '../src/custom-data/highlightCode';
import getImageSize from '../src/tools/getImageSize';
import projectStory from './content/blog/project-story.json';
import technicalPost from './content/blog/technical-post.json';
import { openVisualEditor, sendStory } from './support/editor';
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

const CODE = technicalPost.content.body.flatMap(({ code }) => code ?? []);

const getCode = (page: Page) => getArticle(page).locator('pre code');

const countColours = (code: Locator) =>
  code.evaluate((element) => {
    const parts = Array.from(element.querySelectorAll('span')).filter((span) => span.textContent?.trim());
    return new Set([element, ...parts].map((part) => getComputedStyle(part).color)).size;
  });

test('code shows exactly as written, and code without text is left out', async ({ page }) => {
  await page.goto(TECHNICAL);

  expect(await getCode(page).allTextContents()).toEqual(CODE.filter((code) => code.trim()));
  await expect(getArticle(page).getByText('empty.css')).toHaveCount(0);
});

test('code is coloured only in a language the site knows', async ({ page }) => {
  await page.goto(TECHNICAL);

  expect(await countColours(getCode(page).nth(0))).toBeGreaterThan(3);
  expect(await countColours(getCode(page).nth(1))).toBe(1);
  expect(await countColours(getCode(page).nth(2))).toBe(1);
});

test('long code scrolls inside its block, also by keyboard', async ({ page }) => {
  await page.setViewportSize({ height: 700, width: 320 });
  await page.goto(TECHNICAL);
  const block = page.getByRole('region', { exact: true, name: 'Code: Button.tsx' });

  await block.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => block.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

(
  [
    ['bash', '# Install\nnpm install "shiki" && echo $HOME'],
    ['css', '.button { color: #fff; /* note */ }'],
    ['html', '<a href="/blog">Blog</a><!-- note -->'],
    ['javascript', "const a = () => 'text'; // note"],
    ['json', '{ "name": "blog", "size": 3 }'],
    ['liquid', '{% if product.available %}{{ product.title | upcase }}{% endif %} {% comment %}note{% endcomment %}'],
    ['tsx', "const A = () => <b id='a'>text</b>;"],
    ['typescript', "type A = { b: string }; const c: A = { b: 'text' };"]
  ] as const
).forEach(([language, code]) => {
  test(`${language} gets its colours`, async () => {
    const highlights = await highlightCode([{ _uid: 'a', code, component: 'article_code', language }]);

    expect(highlights.a.code).toBe(code);
    expect(highlights.a.lines.map((line) => line.map(({ text }) => text).join('')).join('\n')).toBe(code);
    expect(new Set(highlights.a.lines.flat().map(({ color }) => color)).size).toBeGreaterThan(1);
  });
});

test.describe('in the Storyblok editor', () => {
  test.use({ permissions: ['local-network-access'] });

  test('typing in the Storyblok editor changes the article straight away', async ({ page }) => {
    const { site } = await openVisualEditor(page, PROJECT, { storyId: projectStory.id });
    await sendStory(site, { ...projectStory, content: { ...projectStory.content, title: 'Changed title' } });

    await expect(site.getByRole('heading', { level: 1 })).toHaveText('Changed title');
  });

  test('code changed in the editor shows its new text, without colours until it is saved', async ({ page }) => {
    const { site } = await openVisualEditor(page, TECHNICAL, { storyId: technicalPost.id });
    const code = site.locator('pre code').first();
    expect(await countColours(code)).toBeGreaterThan(3);

    const body = technicalPost.content.body.map((blok) =>
      blok._uid === 'tp-tsx' ? { ...blok, code: 'const changed = true;' } : blok
    );
    await sendStory(site, { ...technicalPost, content: { ...technicalPost.content, body } });
    await expect(code).toHaveText('const changed = true;');
    expect(await countColours(code)).toBe(1);
  });
});

test('long words stay inside the screen on a small phone', async ({ page, request }, { project }) => {
  const slug = `blog/long-words-${project.name}`;
  const word = `https://example.com/${'long'.repeat(30)}`;
  const story = {
    ...projectStory,
    content: {
      ...projectStory.content,
      body: projectStory.content.body.map((blok) => ('caption' in blok ? { ...blok, caption: word } : blok)),
      client: word,
      link_label: word,
      summary: word,
      title: word
    },
    full_slug: slug
  };
  await request.put(`http://localhost:4010/test/stories/${slug}`, { data: story });
  await page.setViewportSize({ height: 800, width: 320 });
  await page.goto(`/${slug}`);

  await expect(page.locator('figcaption').first()).toHaveText(word);
  const tooWide = await page
    .locator('main :is(h1, p, a, dd, figcaption)')
    .evaluateAll((items) =>
      items
        .filter((item) => item.scrollWidth > item.clientWidth + 1 && item.clientWidth > 0)
        .map((item) => item.tagName)
    );
  expect(tooWide).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
