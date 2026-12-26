export const BRAND_NAME = 'John Carlo Menorias';

// Public address of the site without a trailing slash, e.g. https://example.com
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '');

export const HOME_PAGE = 'home';

export const BLOG_PAGE = 'blog';

/** The story with the settings of the whole site. It has no page of its own. */
export const SETTINGS_STORY = 'settings';

/** Shows drafts, for Storyblok's editor. */
export const PREVIEW_ROUTE = '/preview';
