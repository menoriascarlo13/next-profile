import getLinkUrl from '../src/tools/getLinkUrl';
import { expect, test } from './support/test';

type LinkType = Parameters<typeof getLinkUrl>[0];

/* eslint-disable no-script-url */
const LINKS: [LinkType, string | undefined][] = [
  [{ cached_url: 'blog/my-post', linktype: 'story' }, '/blog/my-post'],
  [{ cached_url: 'blog/', linktype: 'story' }, '/blog'],
  [{ cached_url: 'home', linktype: 'story' }, '/'],
  // As in rich text
  [{ cached_url: '/blog/my-post', linktype: 'story' }, '/blog/my-post'],
  [{ anchor: 'code', cached_url: 'blog/my-post', linktype: 'story' }, '/blog/my-post#code'],
  [{ anchor: 'work', cached_url: 'home', linktype: 'story' }, '/#work'],
  // An empty link field
  [{ cached_url: '', linktype: 'story' }, undefined],
  [{ email: 'a@example.com', linktype: 'email' }, 'mailto:a@example.com'],
  [{ email: 'mailto:a@example.com', linktype: 'email' }, 'mailto:a@example.com'],
  [{ email: '', linktype: 'email' }, undefined],
  [{ cached_url: 'https://example.com', linktype: 'url' }, 'https://example.com'],
  // Without a scheme, as people type it
  [{ cached_url: 'www.example.com', linktype: 'url' }, 'https://www.example.com'],
  [{ cached_url: 'example.com/page?a=1', linktype: 'url' }, 'https://example.com/page?a=1'],
  // Only links to stories get a slash in front
  [{ cached_url: 'blog/my-post', linktype: 'url' }, undefined],
  [{ cached_url: 'javascript:alert(1)', linktype: 'url' }, undefined],
  [{ cached_url: 'javascript:alert(1)', linktype: 'story' }, undefined],
  [{ cached_url: '//evil.example', linktype: 'story' }, undefined],
  // Browsers read a backslash as a slash
  [{ cached_url: '\\evil.example', linktype: 'story' }, undefined],
  [undefined, undefined]
];

/* eslint-enable no-script-url */

LINKS.forEach(([link, address]) => {
  test(`the address of ${JSON.stringify(link)} is ${address}`, () => {
    expect(getLinkUrl(link)).toBe(address);
  });
});

['/', '/sv'].forEach((path) => {
  test(`links on ${path} lead to the English address of a page without translations`, async ({ page }) => {
    await page.goto(path);
    const main = page.locator('main');

    await expect(main.getByRole('link', { name: 'Read the story' })).toHaveAttribute('href', '/blog/project-story');
    await expect(main.getByRole('link', { name: 'Read the blog' })).toHaveAttribute('href', '/blog');
  });
});

test('a link from the Swedish homepage opens the English page', async ({ page }) => {
  await page.goto('/sv');
  await page.locator('main').getByRole('link', { name: 'Read the blog' }).click();

  await expect(page).toHaveURL('/blog');
  await expect(page.getByRole('heading', { level: 1, name: 'Blog title' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});
