import { type Page } from '@playwright/test';

import projectStory from './content/blog/project-story.json';
import { expect, test } from './support/test';

const getTag = (page: Page, name: string) => page.locator(`meta[property="${name}"], meta[name="${name}"]`);

[
  { card: '/share/en.jpg', path: '/' },
  { card: '/share/sv.jpg', path: '/sv' },
  { card: '/share/en.jpg', path: '/tl' },
  { card: '/share/en.jpg', path: '/blog' }
].forEach(({ card, path }) => {
  test(`a shared link to ${path} shows the card`, async ({ page }) => {
    await page.goto(path);

    await expect(getTag(page, 'og:image')).toHaveAttribute('content', `https://example.test${card}`);
    await expect(getTag(page, 'og:image:alt')).toHaveAttribute('content', /John Carlo Menorias/);
    await expect(getTag(page, 'og:image:width')).toHaveAttribute('content', '1200');
    await expect(getTag(page, 'og:image:height')).toHaveAttribute('content', '630');
    await expect(getTag(page, 'twitter:card')).toHaveAttribute('content', 'summary_large_image');

    const size = await page.evaluate(async (src) => {
      const image = new Image();
      image.src = src;
      await image.decode();

      return [image.naturalWidth, image.naturalHeight];
    }, card);
    expect(size).toEqual([1200, 630]);
  });
});

test('a shared article gives the size its cover is served in', async ({ request }, { project }) => {
  const slug = `blog/shared-cover-${project.name}`;
  const filename = 'https://a.storyblok.com/f/1/2400x1500/abc/cover.jpg';
  const cover = { ...projectStory.content.cover, filename };
  await request.put(`http://localhost:4010/test/stories/${slug}`, {
    data: { ...projectStory, content: { ...projectStory.content, cover }, full_slug: slug }
  });

  // Only the HTML, since a browser would also ask Storyblok for the cover
  const html = await (await request.get(`/${slug}`)).text();

  expect(html).toContain(`content="${filename}/m/1200x0/filters:quality(75)" property="og:image"`);
  expect(html).toContain('content="1200" property="og:image:width"');
  expect(html).toContain('content="750" property="og:image:height"');
});
