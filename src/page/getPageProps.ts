import type { ParsedUrlQuery } from 'querystring';

import { BLOG_PAGE, HOME_PAGE } from '@/configs/const';
import { DEFAULT_LANGUAGE, isTranslated, LanguageType } from '@/configs/languages';
import highlightCode from '@/custom-data/highlightCode';
import { hasArticles, hasBlogPage, loadArticles } from '@/custom-data/loadArticles';
import loadHome from '@/custom-data/loadHome';
import loadSettings from '@/custom-data/loadSettings';
import { getArticleDate } from '@/tools/getArticleCard';
import getLimit from '@/tools/getLimit';
import isObject from '@/tools/isObject';
import isSafeSlug from '@/tools/isSafeSlug';
import parseSlug from '@/tools/parseSlug';
import type { StoryType } from '@/types/Blok';
import type { PagePropType } from '@/types/PagePropType';
import type { SourceType } from '@/types/Storyblok';

import pageSettings from './pageSettings';

type GetPagePropsType = {
  language: LanguageType;
  params?: ParsedUrlQuery;
  /** Loads drafts, for a preview. A secret: it must never be in the props. */
  previewToken?: string;
};

const PAGE_TYPES: string[] = ['article', 'page'];

// Drafts are never public, so the live site only loads what is published
const getSource = (previewToken?: string): SourceType => {
  if (previewToken) return { token: previewToken, version: 'draft' };

  return { version: process.env.NODE_ENV === 'development' ? 'draft' : 'published' };
};

// As many articles as the longest list on the page needs
const getArticleCount = ({ content }: StoryType): number =>
  content.component === 'page'
    ? Math.max(0, ...(content.body ?? []).map((blok) => (blok.component === 'article_list' ? getLimit(blok.limit) : 0)))
    : 0;

/** Everything a page needs, from the server. Null for a page that doesn't exist. Throws on any other failure. */
const getPageProps = async ({ language, params, previewToken }: GetPagePropsType): Promise<PagePropType | null> => {
  const slug = parseSlug(params?.slug, { defaultSlug: HOME_PAGE });
  if (!isSafeSlug(slug)) return null;

  const source = getSource(previewToken);
  const { key, story } = await pageSettings({ language, query: params, source });

  if (Number(key) === 404) return null;

  // On any other failure (e.g. Storyblok is down) `story` has no content.
  // Throwing keeps the last good page cached instead of replacing it with an empty one.
  if (!story || !isObject(story.content)) {
    throw new Error(`Unable to load Storyblok story (status: ${key})`);
  }

  // Checked after the story, so an outage stays an error
  if (language !== DEFAULT_LANGUAGE && !isTranslated(slug)) return null;

  // Such as the site settings, which visitors have no page for
  if (!PAGE_TYPES.includes(story.content.component)) return null;

  // Only whether there is a key. The key itself must never reach the browser.
  const hasAssistant = Boolean(process.env.ANTHROPIC_API_KEY);
  const { content } = story;
  const count = getArticleCount(story);
  const [articles, hasArticle, hasPage, highlights, home, settings] = await Promise.all([
    count > 0 ? loadArticles({ language, source }) : [],
    count > 0 ? false : hasArticles(source),
    slug === BLOG_PAGE || hasBlogPage(source),
    content.component === 'article' ? highlightCode(content.body) : {},
    slug === HOME_PAGE ? null : loadHome({ hasAssistant, language, source }),
    loadSettings({ language, source })
  ]);

  return {
    articleDate: content.component === 'article' ? getArticleDate({ ...story, content }, language) : null,
    articles: articles.slice(0, count),
    hasAssistant,
    hasBlog: hasPage && (articles.length > 0 || hasArticle),
    highlights,
    home,
    isPreview: Boolean(previewToken),
    params,
    settings,
    story,
    storyKey: key,
    // Set here, not while rendering, so cached HTML and the browser always agree
    year: new Date().getFullYear()
  };
};

export default getPageProps;
