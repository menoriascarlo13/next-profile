import { DEFAULT_LANGUAGE, getAlternates, getPath, isTranslated, LANGUAGES } from '@/configs/languages';
import { StoryType } from '@/types/Blok';

import askStoryblok from './askStoryblok';

const loadStories = (contentType: 'article' | 'page'): Promise<StoryType[]> =>
  askStoryblok((api) =>
    api.getAll('cdn/stories', {
      content_type: contentType,
      cv: Date.now(),
      excluding_fields: 'body',
      per_page: 100,
      version: 'published'
    })
  );

/** Every published page and article in each of its languages, as a path on this site. Throws when Storyblok can't be reached. */
const sitemapData = async () => {
  const stories = (await Promise.all([loadStories('page'), loadStories('article')])).flat();

  return stories.flatMap(({ full_slug: fullSlug, published_at: publishedAt }) => {
    // A folder's start page ends with a slash
    const slug = fullSlug.replace(/\/$/, '');

    return LANGUAGES.filter(({ code }) => code === DEFAULT_LANGUAGE || isTranslated(slug)).map(({ code }) => ({
      alternates: getAlternates(slug),
      lastModified: publishedAt ? new Date(publishedAt).toISOString() : undefined,
      path: getPath(slug, code)
    }));
  });
};

export default sitemapData;
