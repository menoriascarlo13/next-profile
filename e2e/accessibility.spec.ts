import AxeBuilder from '@axe-core/playwright';

import { expect, test } from './support/test';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

// Known problems: the Showcase and certificate descriptions are too faint. Remove each one once fixed.
const KNOWN_FAINT_TEXT = ['Showcase description', 'text-[#707586]'];

test.use({ expectErrorPage: true });

['/', '/work/project', '/nope'].forEach((url) => {
  test(`${url} has no new accessibility problems`, async ({ page }) => {
    await page.goto(url);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();

    // Cards stay invisible until scrolled to, and axe skips invisible text
    if (url === '/') await expect(page.getByText('Certificate 1', { exact: true })).toBeAttached();
    await page.addStyleTag({
      content: '[class*="Card_Card"] { opacity: 1 !important; transition: none !important; }'
    });

    const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    const problems = violations
      .flatMap(({ id, nodes }) => nodes.map(({ html }) => ({ html, id })))
      .filter(({ html, id }) => !(id === 'color-contrast' && KNOWN_FAINT_TEXT.some((text) => html.includes(text))));

    expect(problems).toEqual([]);
  });
});
