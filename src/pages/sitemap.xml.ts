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
  const urls = pages.map(({ lastModified, path }) => {
    const address = escapeXml(new URL(path, SITE_URL).href);

    return `<url><loc>${address}</loc>${lastModified ? `<lastmod>${lastModified}</lastmod>` : ''}</url>`;
  });

  // New pages appear after about an hour. Set after loading, so a failure is never cached.
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.end(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join(
      '\n'
    )}\n</urlset>\n`
  );

  return { props: {} };
};

export default Sitemap;
