import { getStoryblokApi } from '@storyblok/react';

import { BLOG_PAGE } from '@/configs/const';
import { DEFAULT_LANGUAGE, LanguageType } from '@/configs/languages';
import getArticleCard, { ArticleCardType, ArticleStoryType, sortCards } from '@/tools/getArticleCard';
import isMissingStory from '@/tools/isMissingStory';

import loadStory from './loadStory';

type LoadArticlesType = {
  /** Of the dates. The articles themselves are in English only. */
  language: LanguageType;
  version: 'draft' | 'published';
};

/** Every article, the newest first. Throws when Storyblok can't be reached. */
export const loadArticles = async ({ language, version }: LoadArticlesType): Promise<ArticleCardType[]> => {
  const stories: ArticleStoryType[] = await getStoryblokApi().getAll('cdn/stories', {
    content_type: 'article',
    cv: Date.now(),
    excluding_fields: 'body',
    per_page: 100,
    version
  });

  return sortCards(stories.map((story) => getArticleCard(story, language)));
};

/** Whether the page that lists the articles exists. Throws when Storyblok can't be reached. */
export const hasBlogPage = async (version: LoadArticlesType['version']): Promise<boolean> => {
  try {
    await loadStory({ language: DEFAULT_LANGUAGE, slug: BLOG_PAGE, version });

    return true;
  } catch (error) {
    if (isMissingStory(error)) return false;
    throw error;
  }
};
