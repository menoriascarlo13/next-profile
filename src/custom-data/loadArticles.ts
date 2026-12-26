import { getStoryblokApi } from '@storyblok/react';

import { BLOG_PAGE } from '@/configs/const';
import { DEFAULT_LANGUAGE, LanguageType } from '@/configs/languages';
import getArticleCard, { ArticleCardType, ArticleStoryType, sortCards } from '@/tools/getArticleCard';
import isMissingStory from '@/tools/isMissingStory';
import type { SourceType } from '@/types/Storyblok';

import loadStory from './loadStory';

type LoadArticlesType = {
  /** Of the dates. The articles themselves are in English only. */
  language: LanguageType;
  source: SourceType;
};

/** Every article, the newest first. Throws when Storyblok can't be reached. */
export const loadArticles = async ({ language, source }: LoadArticlesType): Promise<ArticleCardType[]> => {
  const stories: ArticleStoryType[] = await getStoryblokApi().getAll('cdn/stories', {
    content_type: 'article',
    cv: Date.now(),
    excluding_fields: 'body',
    per_page: 100,
    ...source
  });

  return sortCards(stories.map((story) => getArticleCard(story, language)));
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
