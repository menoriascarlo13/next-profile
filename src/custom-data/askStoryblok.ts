import { getStoryblokApi } from '@storyblok/react';

import parseStoryblokError from '@/tools/parseStoryblokError';

type ApiType = ReturnType<typeof getStoryblokApi>;

const TRIES = 4;
const WAIT_MS = 1000;

const wait = (time: number) =>
  new Promise((resolve) => {
    setTimeout(resolve, time);
  });

/**
 * Asks Storyblok for something, and again when it gets too many requests at once. It counts them per second, over all
 * servers together. Its own client never tries again. Throws what the client throws.
 */
const askStoryblok = async <Answer>(ask: (api: ApiType) => Promise<Answer>, tries = TRIES): Promise<Answer> => {
  try {
    return await ask(getStoryblokApi());
  } catch (error) {
    if (tries <= 1 || Number(parseStoryblokError(error)?.status) !== 429) throw error;
    // Not all at the same moment, or they would be refused together again
    await wait(WAIT_MS * (TRIES - tries + 1 + Math.random()));

    return askStoryblok(ask, tries - 1);
  }
};

export default askStoryblok;
