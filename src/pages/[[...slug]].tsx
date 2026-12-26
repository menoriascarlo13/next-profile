import '@/services/storyblok';

import type { GetStaticProps } from 'next';

import { HOME_PAGE } from '@/configs/const';
import { DEFAULT_LANGUAGE, isLanguage, isTranslated } from '@/configs/languages';
import Pages from '@/page/Pages';
import pageSettings from '@/page/pageSettings';
import isObject from '@/tools/isObject';
import isSafeSlug from '@/tools/isSafeSlug';
import parseSlug from '@/tools/parseSlug';
import { PagePropType } from '@/types/PagePropType';

export const getStaticPaths = async () => ({
  fallback: 'blocking',
  paths: []
});

export const getStaticProps: GetStaticProps<PagePropType> = async ({ locale, params }) => {
  const language = isLanguage(locale) ? locale : DEFAULT_LANGUAGE;
  const slug = parseSlug(params?.slug, { defaultSlug: HOME_PAGE });
  if (!isSafeSlug(slug)) return { notFound: true, revalidate: 60 };

  const { key, story } = await pageSettings({ language, query: params });

  if (Number(key) === 404) {
    // Re-check after a minute so a page published later at this URL can appear
    return {
      notFound: true,
      revalidate: 60
    };
  }

  // On any other failure (e.g. Storyblok is down) `story` has no content.
  // Throwing keeps the last good page cached instead of replacing it with an empty one.
  if (!story || !isObject(story.content)) {
    throw new Error(`Unable to load Storyblok story (status: ${key})`);
  }

  // Checked after the story, so an outage stays an error
  if (language !== DEFAULT_LANGUAGE && !isTranslated(slug)) {
    return { notFound: true, revalidate: 60 };
  }

  return {
    props: {
      // Only whether there is a key. The key itself must never reach the browser.
      hasAssistant: Boolean(process.env.ANTHROPIC_API_KEY),
      params,
      story,
      storyKey: key,
      // Set here, not while rendering, so cached HTML and the browser always agree
      year: new Date().getFullYear()
    },
    // A backup, since Storyblok doesn't try again when refreshing a page after publishing fails
    revalidate: 3600
  };
};

export default Pages;
