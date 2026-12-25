import parseStoryblokError from './parseStoryblokError';

/** Whether Storyblok said that the story doesn't exist. Any other error is a failure, such as an outage. */
const isMissingStory = (error: unknown): boolean => Number(parseStoryblokError(error)?.status) === 404;

export default isMissingStory;
