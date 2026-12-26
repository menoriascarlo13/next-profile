import type { ParsedUrlQuery } from 'querystring';

import type { PageSectionType } from '@/configs/menu';
import type { HighlightType } from '@/custom-data/highlightCode';
import type { ArticleCardType, ArticleDateType } from '@/tools/getArticleCard';

import type { StoryType } from './Blok';
import type { ContactBlok } from './storyblok/components';

/** What other pages show of the homepage. */
export type HomeType = {
  contact: ContactBlok | null;
  sections: PageSectionType[];
};

export type PagePropType = {
  /** The date of an article. Null on a page. */
  articleDate: ArticleDateType | null;
  /** The newest articles, as many as the lists on this page need. */
  articles: ArticleCardType[];
  /** Whether the server has a Claude API key, which the `assistant` block needs. */
  hasAssistant: boolean;
  /** Whether there is a published article and a blog page to link to. */
  hasBlog: boolean;
  /** The code examples of an article in colour, by the block's `_uid`. */
  highlights: Record<string, HighlightType>;
  /** Null on the homepage itself, and when there is none. */
  home: HomeType | null;
  /** Whether it shows what is saved in Storyblok instead of what is published. */
  isPreview: boolean;
  params?: ParsedUrlQuery;
  story: StoryType;
  storyKey?: number;
  year: number;
};
