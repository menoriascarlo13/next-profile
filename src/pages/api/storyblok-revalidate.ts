import type { NextApiRequest, NextApiResponse } from 'next';

import { BLOG_PAGE, HOME_PAGE } from '@/configs/const';
import { getPath, LANGUAGES } from '@/configs/languages';
import Consoler from '@/services/consoler';
import isSecret from '@/tools/isSecret';

type ResponseType = { error: string } | { failed: string[] } | { refreshed: string[] };

// The slugs in Storyblok's message. A moved story has its old one too, and a folder's start page ends with a slash.
const getSlugs = (body: unknown): string[] => {
  const { full_slug: slug, old_full_slug: oldSlug } = (body ?? {}) as Record<string, unknown>;

  return [slug, oldSlug].flatMap((value) => (typeof value === 'string' ? value.replace(/^\/+|\/+$/g, '') || [] : []));
};

/** Storyblok calls this after a story is published, unpublished, moved or deleted. */
const handler = async (req: NextApiRequest, res: NextApiResponse<ResponseType>) => {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  // In the address, because Storyblok signs its messages only in paid plans
  if (!isSecret(req.query.secret, process.env.STORYBLOK_WEBHOOK_SECRET)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const paths = [
    ...LANGUAGES.map(({ code }) => getPath(HOME_PAGE, code)),
    ...[BLOG_PAGE, ...getSlugs(req.body)].map((slug) => encodeURI(getPath(slug)))
  ];
  const uniquePaths = Array.from(new Set(paths));
  const results = await Promise.allSettled(uniquePaths.map((path) => res.revalidate(path)));
  const failed = uniquePaths.filter((_, index) => results[index].status === 'rejected');

  if (failed.length > 0) {
    Consoler({ err: { failed }, message: 'Unable to refresh pages at api/storyblok-revalidate.ts', type: 'error' });

    return res.status(500).json({ failed });
  }

  return res.status(200).json({ refreshed: uniquePaths });
};

export default handler;
