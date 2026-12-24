import { expect, test } from '../support/test';

test('services shows its title and each service with its drawing', async ({ page }) => {
  await page.goto('/');

  const section = page.locator('#services');
  await expect(section.getByRole('heading', { level: 2, name: 'Services title' })).toBeVisible();
  await expect(section.getByRole('heading', { level: 3 })).toHaveText([
    'Service 1',
    'Service 2',
    'Service 3',
    'Service 4'
  ]);
  await expect(section.getByText('Service text 1', { exact: true })).toBeVisible();
  await expect(section.getByRole('img', { name: 'Service drawing 1' })).toBeVisible();
});

[
  { perRow: 2, width: 390 },
  { perRow: 2, width: 820 },
  { perRow: 4, width: 1280 }
].forEach(({ perRow, width }) => {
  test(`services are ${perRow} per row at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ height: 900, width });
    await page.goto('/');

    const tops = await page
      .locator('#services li')
      .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().top));
    expect(tops.filter((top) => top === tops[0])).toHaveLength(perRow);
  });
});
