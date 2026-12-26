/**
 * Whether a slug from an address can be part of an address at Storyblok. Anything else could lead to another place there
 * or replace the site's own token. No story has such a slug.
 */
const isSafeSlug = (slug: string): boolean =>
  !/[?#%\\\s]/.test(slug) && !slug.split('/').some((part) => /^\.+$/.test(part));

export default isSafeSlug;
