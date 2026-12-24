import AxeBuilder from '@axe-core/playwright';

import { expect, test } from './support/test';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

test.use({ expectErrorPage: true });

['/', '/work/project', '/nope'].forEach((url) => {
  test(`${url} has no new accessibility problems`, async ({ page }) => {
    await page.goto(url);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();

    const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    const problems = violations
      .flatMap(({ id, nodes }) => nodes.map(({ html }) => ({ html, id })))
      // Known problem: the Showcase description is too faint. Remove this line once fixed.
      .filter(({ html, id }) => !(id === 'color-contrast' && html.includes('opacity-30')));

    expect(problems).toEqual([]);
  });
});
