import type { StoryType } from './Blok';

export type StoryblokDataProps = {
  query?: { [key: string]: string | string[] | undefined };
};

export type StoryblokParamsType = {
  cv: number;
  version: 'published' | 'draft' | undefined;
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
