import '@/services/storyblok';

import type { NextApiRequest, NextApiResponse } from 'next';

import getChangedPaths from '@/custom-data/getChangedPaths';
import Consoler from '@/services/consoler';
import isSecret from '@/tools/isSecret';

type ResponseType = { error: string } | { failed: string[] } | { refreshed: string[] };

// Each page asks Storyblok for several things, and it allows only so many requests per second
const PAGES_AT_ONCE = 5;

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

  const { failed, paths } = await getChangedPaths(req.body);

  const refresh = async (group: string[], rest: string[]): Promise<void> => {
    const results = await Promise.allSettled(group.map((path) => res.revalidate(path)));
    failed.push(...group.filter((_, index) => results[index].status === 'rejected'));
    if (rest.length > 0) await refresh(rest.slice(0, PAGES_AT_ONCE), rest.slice(PAGES_AT_ONCE));
  };
  await refresh(paths.slice(0, PAGES_AT_ONCE), paths.slice(PAGES_AT_ONCE));

  if (failed.length > 0) {
    Consoler({ err: { failed }, message: 'Unable to refresh pages at api/storyblok-revalidate.ts', type: 'error' });

    return res.status(500).json({ failed });
  }

  return res.status(200).json({ refreshed: paths });
};

export default handler;
