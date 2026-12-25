import { getStoryblokApi } from '@storyblok/react';

import { DEFAULT_LANGUAGE, getAlternates, getPath, isTranslated, LANGUAGES } from '@/configs/languages';
import { StoryType } from '@/types/Blok';

/** Every published page in each of its languages, as a path on this site. Throws when Storyblok can't be reached. */
const sitemapData = async () => {
  const stories: StoryType[] = await getStoryblokApi().getAll('cdn/stories', {
    content_type: 'page',
    cv: Date.now(),
    excluding_fields: 'body',
    per_page: 100,
    version: 'published'
  });

  return stories.flatMap(({ full_slug: slug, published_at: publishedAt }) =>
    LANGUAGES.filter(({ code }) => code === DEFAULT_LANGUAGE || isTranslated(slug)).map(({ code }) => ({
      alternates: getAlternates(slug),
      lastModified: publishedAt ? new Date(publishedAt).toISOString() : undefined,
      path: getPath(slug, code)
    }))
  );
};

export default sitemapData;
