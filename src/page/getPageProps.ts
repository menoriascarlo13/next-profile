import type { ParsedUrlQuery } from 'querystring';

import { HOME_PAGE } from '@/configs/const';
import { DEFAULT_LANGUAGE, isTranslated, LanguageType } from '@/configs/languages';
import highlightCode from '@/custom-data/highlightCode';
import { hasBlogPage, loadArticles } from '@/custom-data/loadArticles';
import loadHome from '@/custom-data/loadHome';
import { getContentVersion } from '@/custom-data/storyblokData';
import { getArticleDate } from '@/tools/getArticleCard';
import getLimit from '@/tools/getLimit';
import isObject from '@/tools/isObject';
import parseSlug from '@/tools/parseSlug';
import type { StoryType } from '@/types/Blok';
import type { PagePropType } from '@/types/PagePropType';

import pageSettings from './pageSettings';

type GetPagePropsType = {
  language: LanguageType;
  params?: ParsedUrlQuery;
};

// As many articles as the longest list on the page needs
const getArticleCount = ({ content }: StoryType): number =>
  content.component === 'page'
    ? Math.max(0, ...(content.body ?? []).map((blok) => (blok.component === 'article_list' ? getLimit(blok.limit) : 0)))
    : 0;

/** Everything a page needs, from the server. Null for a page that doesn't exist. Throws on any other failure. */
const getPageProps = async ({ language, params }: GetPagePropsType): Promise<PagePropType | null> => {
  const { key, story } = await pageSettings({ language, query: params });

  if (Number(key) === 404) return null;

  // On any other failure (e.g. Storyblok is down) `story` has no content.
  // Throwing keeps the last good page cached instead of replacing it with an empty one.
  if (!story || !isObject(story.content)) {
    throw new Error(`Unable to load Storyblok story (status: ${key})`);
  }

  const slug = parseSlug(params?.slug, { defaultSlug: HOME_PAGE });
  // Checked after the story, so an outage stays an error
  if (language !== DEFAULT_LANGUAGE && !isTranslated(slug)) return null;

  // Only whether there is a key. The key itself must never reach the browser.
  const hasAssistant = Boolean(process.env.ANTHROPIC_API_KEY);
  const version = getContentVersion(params);
  const { content } = story;
  const [articles, hasPage, highlights, home] = await Promise.all([
    loadArticles({ language, version }),
    hasBlogPage(version),
    content.component === 'article' ? highlightCode(content.body) : {},
    slug === HOME_PAGE ? null : loadHome({ hasAssistant, language, version })
  ]);

  return {
    articleDate: content.component === 'article' ? getArticleDate({ ...story, content }, language) : null,
    articles: articles.slice(0, getArticleCount(story)),
    hasAssistant,
    hasBlog: hasPage && articles.length > 0,
    highlights,
    home,
    params,
    story,
    storyKey: key,
    // Set here, not while rendering, so cached HTML and the browser always agree
    year: new Date().getFullYear()
  };
};

export default getPageProps;
