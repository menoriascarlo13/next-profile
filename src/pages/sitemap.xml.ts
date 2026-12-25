import '@/services/storyblok';

import type { GetServerSideProps } from 'next';

import { SITE_URL } from '@/configs/const';
import sitemapData from '@/custom-data/sitemapData';

const escapeXml = (text: string) => text.replace(/&/g, '&amp;').replace(/'/g, '&apos;');

const Sitemap = () => null;

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  // Sitemaps only allow full addresses
  if (!SITE_URL) return { notFound: true };

  const pages = await sitemapData();
  const getAddress = (path: string) => escapeXml(new URL(path, SITE_URL).href);
  const urls = pages.map(({ alternates, lastModified, path }) => {
    const links = alternates.map(
      (item) => `<xhtml:link rel="alternate" hreflang="${item.language}" href="${getAddress(item.path)}"/>`
    );

    return [
      `<url><loc>${getAddress(path)}</loc>`,
      lastModified ? `<lastmod>${lastModified}</lastmod>` : '',
      ...links,
      '</url>'
    ].join('');
  });

  // New pages appear after about an hour. Set after loading, so a failure is never cached.
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.end(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join(
      '\n'
    )}\n</urlset>\n`
  );

  return { props: {} };
};

export default Sitemap;
