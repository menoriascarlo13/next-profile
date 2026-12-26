import { BLOG_PAGE, HOME_PAGE, SETTINGS_STORY } from '@/configs/const';
import { getPath, LANGUAGES } from '@/configs/languages';
import Consoler from '@/services/consoler';

import sitemapData from './sitemapData';

type ChangedPathsType = {
  /** What couldn't be found out, so its pages aren't in `paths`. */
  failed: string[];
  paths: string[];
};

// The slugs in Storyblok's message. A moved story has its old one too, and a folder's start page ends with a slash.
const getSlugs = (body: unknown): string[] => {
  const { full_slug: slug, old_full_slug: oldSlug } = (body ?? {}) as Record<string, unknown>;

  return [slug, oldSlug].flatMap((value) => (typeof value === 'string' ? value.replace(/^\/+|\/+$/g, '') || [] : []));
};

/** The addresses to refresh after a message from Storyblok. The site settings are on every page. */
const getChangedPaths = async (body: unknown): Promise<ChangedPathsType> => {
  const slugs = getSlugs(body);
  const paths = [
    ...LANGUAGES.map(({ code }) => getPath(HOME_PAGE, code)),
    // The settings have no page of their own
    ...[BLOG_PAGE, ...slugs.filter((slug) => slug !== SETTINGS_STORY)].map((slug) => getPath(slug))
  ];
  const failed: string[] = [];

  if (slugs.includes(SETTINGS_STORY)) {
    try {
      paths.push(...(await sitemapData()).map(({ path }) => path));
    } catch (err) {
      Consoler({ err, message: 'Unable to list the pages to refresh at getChangedPaths.ts', type: 'error' });
      failed.push(getPath(SETTINGS_STORY));
    }
  }

  return { failed, paths: Array.from(new Set(paths.map(encodeURI))) };
};

export default getChangedPaths;
