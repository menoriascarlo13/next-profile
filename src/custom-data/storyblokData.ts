/* eslint-disable no-console */
import Consoler from '@/services/consoler';
import parseSlug from '@/tools/parseSlug';
import parseStoryblokError from '@/tools/parseStoryblokError';

import { HOME_PAGE } from '../configs/const';
import { StoryblokDataProps, StoryblokDataReturnType } from '../types/Storyblok';
import loadStory from './loadStory';

/** Drafts are never public, so the live site only loads what is published. */
export const getContentVersion = (query?: StoryblokDataProps['query']) =>
  process.env.NODE_ENV === 'development' || query?._storyblok ? 'draft' : 'published';

const storyblokData = async ({ language, query }: StoryblokDataProps): Promise<StoryblokDataReturnType> => {
  try {
    const slug = parseSlug(query?.slug, { defaultSlug: HOME_PAGE });

    const story = await loadStory({
      language,
      slug,
      version: getContentVersion(query)
    });

    return { key: story.id, story };
  } catch (error) {
    const err = parseStoryblokError(error);

    Consoler({
      err,
      message: `Error Fetching Slug Storyblok Data at storyblokData.ts => Query: ${JSON.stringify(query)}`,
      type: 'error'
    });

    return {
      key: err.status
    };
  }
};

export default storyblokData;
