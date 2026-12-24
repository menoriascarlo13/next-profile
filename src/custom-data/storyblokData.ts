/* eslint-disable no-console */
import { getStoryblokApi } from '@storyblok/react';

import Consoler from '@/services/consoler';
import parseSlug from '@/tools/parseSlug';
import parseStoryblokError from '@/tools/parseStoryblokError';

import { HOME_PAGE } from '../configs/const';
import { StoryblokDataProps, StoryblokDataReturnType, StoryblokParamsType } from '../types/Storyblok';

const storyblokData = async ({ query }: StoryblokDataProps): Promise<StoryblokDataReturnType> => {
  try {
    const insideStoryblok = query?._storyblok;
    const slug = parseSlug(query?.slug, { defaultSlug: HOME_PAGE });
    const isDevelopment = process.env.NODE_ENV === 'development';

    const sbParams = {
      cv: Date.now(),
      version: isDevelopment || insideStoryblok ? 'draft' : 'published'
    } as StoryblokParamsType;

    const storyblokApi = getStoryblokApi();

    const { data } = await storyblokApi.get(`cdn/stories/${slug}`, sbParams);

    return {
      key: data.story.id,
      story: data.story
    };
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
