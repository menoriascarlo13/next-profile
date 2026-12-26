import { expect, test } from './support/test';

test('robots.txt allows crawling and points to the sitemap', async ({ request }) => {
  const response = await request.get('/robots.txt');

  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('text/plain');
  expect(await response.text()).toBe(
    'User-agent: *\nDisallow: /api/\nDisallow: /preview\n\nSitemap: https://example.test/sitemap.xml\n'
  );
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

    expect(xml).toContain('<url><loc>https://example.test/</loc><lastmod>2026-03-12T05:49:38.908Z</lastmod>');
    expect(xml).not.toContain('https://example.test/home<');
  });

  test('lists each language of a translated page with all its versions', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();
    const versions = [
      '<xhtml:link rel="alternate" hreflang="en" href="https://example.test/"/>',
      '<xhtml:link rel="alternate" hreflang="sv" href="https://example.test/sv"/>',
      '<xhtml:link rel="alternate" hreflang="tl" href="https://example.test/tl"/>',
      '<xhtml:link rel="alternate" hreflang="x-default" href="https://example.test/"/>'
    ].join('');

    expect(xml).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"');
    ['', 'sv', 'tl'].forEach((path) => {
      expect(xml).toContain(
        `<url><loc>https://example.test/${path}</loc><lastmod>2026-03-12T05:49:38.908Z</lastmod>${versions}</url>`
      );
    });
    expect(xml).not.toContain('/sv/work/project');
  });

  test('lists nested pages, without a date when there is none', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();

    expect(xml).toContain('<url><loc>https://example.test/work/project</loc></url>');
  });

  test('lists the blog and its articles, in English only', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();

    expect(xml).toContain('<url><loc>https://example.test/blog</loc></url>');
    expect(xml).toContain(
      '<url><loc>https://example.test/blog/project-story</loc><lastmod>2026-05-03T08:00:00.000Z</lastmod></url>'
    );
    expect(xml).not.toContain('/blog/<');
    expect(xml).not.toContain('/sv/blog');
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
