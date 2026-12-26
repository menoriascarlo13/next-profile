import type { LanguageType } from '@/configs/languages';

import type { StoryType } from './Blok';

/** Which stories are loaded. */
export type SourceType = {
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
