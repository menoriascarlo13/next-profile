import { DEFAULT_LANGUAGE, getPath, isTranslated, LanguageType } from '@/configs/languages';
import { BlokLinkType } from '@/types/Blok';

const SAFE_URL = /^(https?:|mailto:|tel:|\/|#)/i;

// Such as `www.example.com/page`, as people type it. Without a scheme it would be a page on this site.
const DOMAIN = /^([a-z0-9-]+\.)+[a-z]{2,}([/?#]\S*)?$/i;

// No scheme, no second slash in front, and no backslash, which browsers read as a slash. Rich text adds one slash.
const STORY_SLUG = /^\/?[^/\\:?#\s][^\\:?#\s]*$/;

export const EMAIL = /^[^\s@/:]+@[^\s@/]+$/;

/** The slug of the story that a link leads to, or undefined when it leads elsewhere or is unsafe. */
export const getLinkedSlug = (link?: BlokLinkType): string | undefined => {
  const url = String(link?.cached_url || link?.url || '').trim();

  // A folder's start page ends with a slash
  return link?.linktype === 'story' && STORY_SLUG.test(url) ? url.replace(/^\/|\/+$/g, '') : undefined;
};

/**
 * The address of a Storyblok link, or undefined when it is empty or unsafe (e.g. `javascript:`). Links to a story have
 * its slug, such as `blog/my-post`, and get a slash in front. They lead to the page in
 * the given language when it exists.
 */
const getLinkUrl = (link?: BlokLinkType, language: LanguageType = DEFAULT_LANGUAGE): string | undefined => {
  const url = String(link?.cached_url || link?.url || '').trim();

  if (link?.linktype === 'story') {
    const slug = getLinkedSlug(link);
    if (slug === undefined) return undefined;

    return getPath(slug, isTranslated(slug) ? language : DEFAULT_LANGUAGE) + (link.anchor ? `#${link.anchor}` : '');
  }

  if (link?.linktype === 'email') {
    const email = String(link.email || url)
      .trim()
      .replace(/^mailto:/i, '');

    return EMAIL.test(email) ? `mailto:${email}` : undefined;
  }

  if (DOMAIN.test(url)) return `https://${url}`;

  return SAFE_URL.test(url) ? url : undefined;
};

export default getLinkUrl;
