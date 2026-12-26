import AxeBuilder from '@axe-core/playwright';

import { expect, test } from './support/test';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

test.use({ expectErrorPage: true });

[
  '/',
  '/sv',
  '/tl',
  '/own-titles',
  '/steps',
  '/work/project',
  '/blog',
  '/blog/project-story',
  '/blog/technical-post',
  '/blog/empty-article',
  '/nope'
].forEach((url) => {
  (['light', 'dark'] as const).forEach((colorScheme) => {
    test(`${url} has no new accessibility problems in ${colorScheme}`, async ({ page }) => {
      // Text that is still fading in has too little contrast
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.goto(url);
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();

      const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      const problems = violations.flatMap(({ id, nodes }) => nodes.map(({ html }) => ({ html, id })));

      expect(problems).toEqual([]);
    });
  });
});

[
  { menu: 'Menu', path: '/' },
  { menu: 'Meny', path: '/sv' }
].forEach(({ menu, path }) => {
  test(`the open phone drawer on ${path} has no accessibility problems`, async ({ page }) => {
    await page.setViewportSize({ height: 800, width: 390 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    await page.getByRole('button', { exact: true, name: menu }).click();
    await expect(page.getByRole('dialog', { name: menu })).toBeVisible();

    const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(violations.map(({ id }) => id)).toEqual([]);
  });
});

test('the open list of languages has no accessibility problems', async ({ page }) => {
  await page.setViewportSize({ height: 800, width: 1280 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Language: ' }).click();
  await expect(page.getByRole('link', { name: 'Svenska' })).toBeVisible();

  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(violations.map(({ id }) => id)).toEqual([]);
});
