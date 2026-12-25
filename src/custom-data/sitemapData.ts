import { DEFAULT_LANGUAGE, getAlternates, getPath, isTranslated, LANGUAGES } from '@/configs/languages';
import getStoryblokClient from '@/services/storyblok';
import { StoryType } from '@/types/Blok';

/** Every published page story. Storyblok gives at most 100 at a time, and says how many there are in a header. */
const loadStories = async (loaded: StoryType[] = [], page = 1): Promise<StoryType[]> => {
  const { data, response } = await getStoryblokClient().stories.list({
    query: {
      content_type: 'page',
      cv: Date.now(),
      excluding_fields: 'body',
      page,
      per_page: 100,
      version: 'published'
    }
  });
  const stories = [...loaded, ...(data.stories as StoryType[])];
  const isComplete = data.stories.length === 0 || stories.length >= Number(response.headers.get('total'));

  return isComplete ? stories : loadStories(stories, page + 1);
};

/** Every published page in each of its languages, as a path on this site. Throws when Storyblok can't be reached. */
const sitemapData = async () => {
  const stories = await loadStories();

  return stories.flatMap(({ full_slug: slug, published_at: publishedAt }) =>
    LANGUAGES.filter(({ code }) => code === DEFAULT_LANGUAGE || isTranslated(slug)).map(({ code }) => ({
      alternates: getAlternates(slug),
      lastModified: publishedAt ? new Date(publishedAt).toISOString() : undefined,
      path: getPath(slug, code)
    }))
  );
};

export default sitemapData;
