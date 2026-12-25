import type { ISbStoryData } from '@storyblok/react';

import type { ArticleBlok, PageBlok } from './storyblok/components';
import type { StoryblokAsset } from './storyblok/storyblok';

/** Any block that a page can hold directly. */
export type SectionBlokType = NonNullable<PageBlok['body']>[number];

export type SectionNameType = SectionBlokType['component'];

/** The section with this name in Storyblok. */
export type SectionByNameType<Name extends SectionNameType> = Extract<SectionBlokType, { component: Name }>;

/** What `Page` passes to each section. */
export type BlockPropsType<Blok extends SectionBlokType> = {
  blok: Blok;
  /** Whether a heading block stands in front of it. */
  hasHeading?: boolean;
  headingClassName?: string;
};

/** The parts of an image field that the site uses. */
export type BlokImageType = Partial<Pick<StoryblokAsset, 'alt' | 'filename'>>;

/** The parts of a link field that the site uses. Any of them can be missing or empty. */
export type BlokLinkType = {
  cached_url?: string;
  email?: string;
  url?: string;
};

/** A page or an article. `content.component` tells which. */
export type StoryType = ISbStoryData<ArticleBlok | PageBlok>;
