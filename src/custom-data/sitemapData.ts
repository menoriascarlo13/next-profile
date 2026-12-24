import { getStoryblokApi } from '@storyblok/react';

import { HOME_PAGE } from '@/configs/const';
import { StoryblokStoryType } from '@/types/Storyblok';

/** Every published page, as a path on this site. Throws when Storyblok can't be reached. */
const sitemapData = async () => {
  const stories: StoryblokStoryType[] = await getStoryblokApi().getAll('cdn/stories', {
    content_type: 'page',
    cv: Date.now(),
    excluding_fields: 'body',
    per_page: 100,
    version: 'published'
  });

  return stories.map(({ full_slug: slug, published_at: publishedAt }) => ({
    lastModified: publishedAt ? new Date(publishedAt).toISOString() : undefined,
    path: slug === HOME_PAGE ? '/' : `/${slug}`
  }));
};

export default sitemapData;
