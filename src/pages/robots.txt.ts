import type { GetServerSideProps } from 'next';

import { SITE_URL } from '@/configs/const';

const Robots = () => null;

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const rules = 'User-agent: *\nDisallow: /api/\nDisallow: /preview\n';

  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  // The sitemap needs the public address, so without one there is nothing to point to
  res.end(SITE_URL ? `${rules}\nSitemap: ${SITE_URL}/sitemap.xml\n` : rules);

  return { props: {} };
};

export default Robots;
