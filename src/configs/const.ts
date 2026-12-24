/* eslint-disable import/prefer-default-export */
export const BRAND_NAME = 'John Carlo Menorias';

export const SITE_TITLE = `${BRAND_NAME} | Frontend Engineer / Developer`;

export const SITE_DESCRIPTION =
  'Frontend engineer with 9+ years of experience, from WordPress to React.js. Open to working with companies, teams and startups.';

// Public address of the site without a trailing slash, e.g. https://example.com
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '');

export const HOME_PAGE = 'home';

export const DEFAULT_SLUG = '/';

export const PRODUCT_LIST_PAGE_SLUG = 'products';

export const CATEGORY_SLUG = 'c';

export const PRODUCT_PAGE_SLUG = 'p';

export const API_KEY = process.env.NEXT_PUBLIC_CHECKOUT_API_KEY;

export const FORBIDDEN_PATH = [
  '/_',
  '/api'
  // Custom Pages
];
