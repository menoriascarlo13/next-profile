import type { LanguageType } from '@/configs/languages';

import type { StoryType } from './Blok';

/** Where stories are loaded from. */
export type SourceType = {
  /** Only for previews. Without one, the token that is public loads the stories. */
  token?: string;
  version: 'draft' | 'published';
};

export type StoryblokDataProps = {
  language: LanguageType;
  query?: { [key: string]: string | string[] | undefined };
  source: SourceType;
};

export type StoryblokDataReturnType = {
  /** The id of the story, or the status of the error. */
  key?: number;
  /** Missing when Storyblok gave an error. */
  story?: StoryType;
};

export type StoryblokErrorType = {
  message?: string;
  status?: number;
};
