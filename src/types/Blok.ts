import type { ISbStoryData } from '@storyblok/react';

import type { HighlightType } from '@/custom-data/highlightCode';
import type { ArticleCardType } from '@/tools/getArticleCard';

import type { ArticleBlok, PageBlok } from './storyblok/components';
import type { StoryblokAsset } from './storyblok/storyblok';

/** Any block that a page can hold directly. */
export type SectionBlokType = NonNullable<PageBlok['body']>[number];

export type SectionNameType = SectionBlokType['component'];

/** The section with this name in Storyblok. */
export type SectionByNameType<Name extends SectionNameType> = Extract<SectionBlokType, { component: Name }>;

/** What `Page` passes to each section. */
export type BlockPropsType<Blok extends SectionBlokType> = {
  /** The newest articles, for a list of them. */
  articles?: ArticleCardType[];
  blok: Blok;
  /** Whether a heading block stands in front of it. */
  hasHeading?: boolean;
  headingClassName?: string;
  /** Of the page, without its language. */
  slug?: string;
};

/** Any block inside an article. */
export type ArticleBodyBlokType = NonNullable<ArticleBlok['body']>[number];

/** What `Article` passes to each block. */
export type ArticleBlockPropsType<Blok extends ArticleBodyBlokType> = {
  blok: Blok;
  /** Only for code in a language the site knows. */
  highlight?: HighlightType;
};

/** The parts of an image field that the site uses. */
export type BlokImageType = Partial<Pick<StoryblokAsset, 'alt' | 'filename'>>;

/** The parts of a link field that the site uses. Any of them can be missing or empty. */
export type BlokLinkType = {
  /** A place on the page that a link to a story leads to. */
  anchor?: string;
  cached_url?: string;
  email?: string;
  linktype?: 'asset' | 'email' | 'story' | 'url';
  url?: string;
};

/** A page or an article. `content.component` tells which. */
export type StoryType = ISbStoryData<ArticleBlok | PageBlok>;
