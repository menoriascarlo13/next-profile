import { HOME_PAGE } from '@/configs/const';

export type LanguageType = 'en' | 'sv' | 'tl';

/** Its pages have no language in their address. The codes are also in next.config.js. */
export const DEFAULT_LANGUAGE: LanguageType = 'en';

export const LANGUAGES: { code: LanguageType; name: string; ogLocale: string }[] = [
  { code: 'en', name: 'English', ogLocale: 'en_US' },
  { code: 'sv', name: 'Svenska', ogLocale: 'sv_SE' },
  { code: 'tl', name: 'Tagalog', ogLocale: 'tl_PH' }
];

// Every other page exists in English only
const TRANSLATED_PAGES = [HOME_PAGE];

export const isLanguage = (value: unknown): value is LanguageType => LANGUAGES.some(({ code }) => code === value);

export const isTranslated = (slug: string): boolean => TRANSLATED_PAGES.includes(slug);

/** The address of a page on this site, by its Storyblok slug. */
export const getPath = (slug: string, language: LanguageType = DEFAULT_LANGUAGE): string => {
  const parts = [language === DEFAULT_LANGUAGE ? '' : language, slug === HOME_PAGE ? '' : slug];

  return `/${parts.filter(Boolean).join('/')}`;
};

/** The versions of a page for search engines. Empty when it exists in English only. */
export const getAlternates = (slug: string): { language: string; path: string }[] =>
  isTranslated(slug)
    ? [
        ...LANGUAGES.map(({ code }) => ({ language: code, path: getPath(slug, code) })),
        // For everyone else
        { language: 'x-default', path: getPath(slug) }
      ]
    : [];
