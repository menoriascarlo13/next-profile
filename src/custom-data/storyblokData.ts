/* eslint-disable no-console */
import Consoler from '@/services/consoler';
import parseSlug from '@/tools/parseSlug';
import parseStoryblokError from '@/tools/parseStoryblokError';

import { HOME_PAGE } from '../configs/const';
import { StoryblokDataProps, StoryblokDataReturnType } from '../types/Storyblok';
import loadStory from './loadStory';

const storyblokData = async ({ language, query }: StoryblokDataProps): Promise<StoryblokDataReturnType> => {
  try {
    const insideStoryblok = query?._storyblok;
    const slug = parseSlug(query?.slug, { defaultSlug: HOME_PAGE });
    const isDevelopment = process.env.NODE_ENV === 'development';

    const story = await loadStory({
      language,
      slug,
      version: isDevelopment || insideStoryblok ? 'draft' : 'published'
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
