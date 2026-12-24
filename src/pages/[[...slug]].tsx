import '@/services/storyblok';

import type { GetStaticProps } from 'next';

import Pages from '@/page/Pages';
import pageSettings from '@/page/pageSettings';
import isObject from '@/tools/isObject';
import { PagePropType } from '@/types/PagePropType';

export const getStaticPaths = async () => ({
  fallback: 'blocking',
  paths: []
});

export const getStaticProps: GetStaticProps<PagePropType> = async ({ params }) => {
  const { key, story } = await pageSettings({
    query: params
  });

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

  return {
    props: {
      // Only whether there is a key. The key itself must never reach the browser.
      hasAssistant: Boolean(process.env.ANTHROPIC_API_KEY),
      params,
      story,
      storyKey: key,
      // Set here, not while rendering, so cached HTML and the browser always agree
      year: new Date().getFullYear()
    }
  };
};

export default Pages;
