import { expect, test } from '../support/test';

test('projects shows its title and each project with its drawing and tools', async ({ page }) => {
  await page.goto('/');

  const section = page.locator('#work');
  await expect(section.getByRole('heading', { level: 2, name: 'Projects title' })).toBeVisible();
  await expect(section.getByRole('heading', { level: 3 })).toHaveCount(6);
  await expect(section.getByText('Stack 1', { exact: true })).toBeVisible();
  await expect(section.getByRole('img', { name: 'Project drawing 1' })).toBeVisible();
});

test('only a project with a link has one, and it is easy to tap', async ({ page }) => {
  await page.goto('/');

  const links = page.locator('#work').getByRole('link');
  await expect(links).toHaveCount(2);
  await expect(links.filter({ hasText: 'See the code' })).toHaveAttribute('href', 'https://example.com/code');
  const boxes = await links.evaluateAll((all) => all.map((link) => link.getBoundingClientRect().height));
  boxes.forEach((height) => expect(height).toBeGreaterThanOrEqual(44));
});

[
  { perRow: 1, width: 390 },
  { perRow: 2, width: 820 },
  { perRow: 3, width: 1280 }
].forEach(({ perRow, width }) => {
  test(`projects are ${perRow} per row at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ height: 900, width });
    await page.goto('/');

    const tops = await page
      .locator('#work li')
      .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().top));
    expect(tops.filter((top) => top === tops[0])).toHaveLength(perRow);
  });
});
