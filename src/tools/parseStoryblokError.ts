import { ClientError } from '@storyblok/api-client';

import { StoryblokErrorType } from '@/types/Storyblok';

/** The message and status of a failed request, so a 404 isn't treated as an outage. Other errors have no status. */
const parseStoryblokError = (err: unknown): StoryblokErrorType => {
  if (err instanceof ClientError) return { message: err.message, status: err.response.status };

  return { message: err instanceof Error ? err.message : String(err) };
};

export default parseStoryblokError;
