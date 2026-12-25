import { expect, test } from './support/test';

[
  { code: 'en', path: '/', title: 'Hero title' },
  { code: 'sv', path: '/sv', title: 'Hero title (sv)' },
  // The address that Storyblok's editor opens
  { code: 'sv', path: '/sv/home', title: 'Hero title (sv)' },
  { code: 'tl', path: '/tl', title: 'Hero title (tl)' }
].forEach(({ code, path, title }) => {
  test(`${path} shows the page in its language`, async ({ page }) => {
    await page.goto(path);

    await expect(page.locator('html')).toHaveAttribute('lang', code);
    await expect(page.getByRole('heading', { exact: true, level: 1, name: title })).toBeVisible();
  });
});

test('translated text reaches nested blocks, and certificates keep their names', async ({ page }) => {
  await page.goto('/tl');

  await expect(page.getByText('Service text 1 (tl)', { exact: true })).toBeVisible();
  await expect(page.locator('#certificates')).toContainText('Certificate 1');
  await expect(page.locator('#certificates')).not.toContainText('Certificate 1 (tl)');
});

test('missing and empty translations show the English text', async ({ page }) => {
  await page.goto('/sv');
  await expect(page.getByRole('heading', { exact: true, name: 'Services title' })).toBeVisible();
  await expect(page.getByRole('heading', { exact: true, name: 'Projects title' })).toBeVisible();

  await page.goto('/tl');
  await expect(page.getByRole('heading', { exact: true, name: 'Services title' })).toBeVisible();
});

test.describe('a browser set to Swedish', () => {
  test.use({ locale: 'sv-SE' });

  test('stays on the English page', async ({ page }) => {
    await page.goto('/');

    expect(new URL(page.url()).pathname).toBe('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });
});

test('other pages exist in English only', async ({ request }) => {
  const getStatus = async (path: string) => (await request.get(path)).status();

  expect(await getStatus('/work/project')).toBe(200);
  expect(await getStatus('/sv/work/project')).toBe(404);
  expect(await getStatus('/tl/work/project')).toBe(404);
  expect(await getStatus('/tl/nope')).toBe(404);
});

test('an outage is an error in every language, not a missing page', async ({ request }) => {
  expect((await request.get('/sv/outage')).status()).toBe(500);
  expect((await request.get('/tl/outage')).status()).toBe(500);
});
