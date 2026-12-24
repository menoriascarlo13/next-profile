import { expect, test } from './support/test';

test('robots.txt allows crawling and points to the sitemap', async ({ request }) => {
  const response = await request.get('/robots.txt');

  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('text/plain');
  expect(await response.text()).toBe('User-agent: *\nDisallow: /api/\n\nSitemap: https://example.test/sitemap.xml\n');
});

test.describe('sitemap.xml', () => {
  test('is served as XML that shared caches refresh', async ({ request }) => {
    const response = await request.get('/sitemap.xml');

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/xml');
    expect(response.headers()['cache-control']).toContain('s-maxage=3600');
  });

  test('lists the home page at the root address with its publish date', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();

    expect(xml).toContain('<url><loc>https://example.test/</loc><lastmod>2026-03-12T05:49:38.908Z</lastmod></url>');
    expect(xml).not.toContain('https://example.test/home<');
  });

  test('lists nested pages, without a date when there is none', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();

    expect(xml).toContain('<url><loc>https://example.test/work/project</loc></url>');
  });

  test('escapes special characters in addresses', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();

    expect(xml).toContain('<loc>https://example.test/q&amp;a</loc>');
  });

  test('leaves out stories that are not pages', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();

    expect(xml).toContain('<urlset');
    expect(xml).not.toContain('settings');
  });
});
