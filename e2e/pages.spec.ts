import { expect, test } from './support/test';

test('home page renders the CMS story', async ({ page }) => {
  const response = await page.goto('/');

  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1, name: 'Hero title' })).toBeVisible();
});

['/empty', '/blank-items'].forEach((url) => {
  test(`blank fields in ${url} do not break the page`, async ({ page }) => {
    const response = await page.goto(url);

    expect(response?.status()).toBe(200);
    await expect(page.getByRole('contentinfo')).toBeVisible();
  });
});

test('home page has its title and meta tags', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('John Carlo Menorias | Frontend Engineer / Developer');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://example.test/');
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', 'https://example.test/');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', '/400.svg');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /\S/);
});

test('nested URL loads its own story', async ({ page }) => {
  await page.goto('/work/project');

  await expect(page.getByRole('heading', { level: 1, name: 'Project headline' })).toBeVisible();
  await expect(page).toHaveTitle('Project | John Carlo Menorias');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://example.test/work/project');
});

test.describe('error pages', () => {
  test.use({ expectErrorPage: true });

  test('unknown URL shows the 404 page', async ({ page }) => {
    const response = await page.goto('/nope');

    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1, name: '404 - Page Not Found' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Back to homepage' })).toHaveAttribute('href', '/');
  });

  test('the site settings have no page', async ({ request }) => {
    expect((await request.get('/settings')).status()).toBe(404);
  });

  test('Storyblok outage shows the 500 page', async ({ page }) => {
    const response = await page.goto('/outage');

    expect(response?.status()).toBe(500);
    await expect(page.getByRole('heading', { level: 1, name: '500 - Something Went Wrong' })).toBeVisible();
  });
});

[320, 360, 390, 820, 1024, 1200, 1280, 1920].forEach((width) => {
  test(`home page does not scroll sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ height: 800, width });
    await page.goto('/');

    await expect(page.getByText('Contact title', { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
});

// Storyblok's address is made from the slug, so these could change what is asked for
['/home%3Fversion=published%23', '/home%23', '/home%253Fa=1', '/work%2F..%2Fhome', '/a%5Cb'].forEach((path) => {
  test(`the address ${path} is a 404`, async ({ request }) => {
    expect((await request.get(path)).status()).toBe(404);
  });
});
