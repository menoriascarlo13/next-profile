import { BlokLinkType } from '@/types/Blok';

const SAFE_URL = /^(https?:|mailto:|tel:|\/|#)/i;

/** The address of a Storyblok link, or undefined when it is empty or unsafe (e.g. `javascript:`). */
const getLinkUrl = (link?: BlokLinkType): string | undefined => {
  const url = String(link?.cached_url || link?.url || '').trim();

  return SAFE_URL.test(url) ? url : undefined;
};

export default getLinkUrl;
