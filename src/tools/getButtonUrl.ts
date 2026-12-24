import { BlokLinkType } from '@/types/Blok';

import getLinkUrl from './getLinkUrl';

const EMAIL = /^[^\s@/]+@[^\s@/]+$/;

/** The address of a button. Its field can hold a link or a plain email address. */
const getButtonUrl = (link?: BlokLinkType): string | undefined => {
  const email = String(link?.email || link?.cached_url || link?.url || '').trim();

  return EMAIL.test(email) && !/^mailto:/i.test(email) ? `mailto:${email}` : getLinkUrl(link);
};

export default getButtonUrl;
