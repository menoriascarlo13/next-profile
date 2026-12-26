import { BLOG_PAGE } from '@/configs/const';
import { DEFAULT_LANGUAGE, LanguageType } from '@/configs/languages';
import getArticleCard, { ArticleCardType, ArticleStoryType, sortCards } from '@/tools/getArticleCard';
import isMissingStory from '@/tools/isMissingStory';
import type { SourceType } from '@/types/Storyblok';

import askStoryblok from './askStoryblok';
import loadStory from './loadStory';

type LoadArticlesType = {
  /** Of the dates. The articles themselves are in English only. */
  language: LanguageType;
  source: SourceType;
};

const getQuery = (source: SourceType) => ({ content_type: 'article', cv: Date.now(), ...source });

/** Every article, the newest first. Throws when Storyblok can't be reached. */
export const loadArticles = async ({ language, source }: LoadArticlesType): Promise<ArticleCardType[]> => {
  const stories: ArticleStoryType[] = await askStoryblok((api) =>
    api.getAll('cdn/stories', { ...getQuery(source), excluding_fields: 'body', per_page: 100 })
  );

  return sortCards(stories.map((story) => getArticleCard(story, language)));
};

/** Whether there is any article. Storyblok allows many more requests for one article than for all of them. */
export const hasArticles = async (source: SourceType): Promise<boolean> => {
  const { data } = await askStoryblok((api) => api.get('cdn/stories', { ...getQuery(source), per_page: 1 }));

  return data.stories.length > 0;
};

/** Whether the page that lists the articles exists. Throws when Storyblok can't be reached. */
export const hasBlogPage = async (source: SourceType): Promise<boolean> => {
  try {
    await loadStory({ language: DEFAULT_LANGUAGE, slug: BLOG_PAGE, source });

    return true;
  } catch (error) {
    if (isMissingStory(error)) return false;
    throw error;
  }
};
