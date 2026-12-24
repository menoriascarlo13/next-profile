import type { ParsedUrlQuery } from 'querystring';

import type { StoryType } from './Blok';

export type PagePropType = {
  /** Whether the server has a Claude API key, which the `assistant` block needs. */
  hasAssistant: boolean;
  params?: ParsedUrlQuery;
  story: StoryType;
  storyKey?: number;
  year: number;
};
