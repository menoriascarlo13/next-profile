import { apiPlugin, storyblokInit } from '@storyblok/react';
import type { GetStaticProps } from 'next';

import components from '@/configs/components-config';
import Pages from '@/page/Pages';
import pageSettings from '@/page/pageSettings';
import isObject from '@/tools/isObject';

// Initialize Storyblok
storyblokInit({
  accessToken: process.env.NEXT_PUBLIC_STORYBLOK_TOKEN, // add your access token
  apiOptions: {
    // Only set by the e2e tests, to load saved content. Storyblok's own address is used otherwise.
    endpoint: process.env.STORYBLOK_API_URL,
    region: 'us'
  },
  components,
  use: [apiPlugin] // provide api client that the storyblok using
});

export const getStaticPaths = async () => ({
  fallback: 'blocking',
  paths: []
});

export const getStaticProps: GetStaticProps = async ({ params }) => {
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
  if (!isObject((story as any)?.content)) {
    throw new Error(`Unable to load Storyblok story (status: ${key})`);
  }

  return {
    props: {
      // header,
      params,
      story,
      storyKey: key,
      // Set here, not while rendering, so cached HTML and the browser always agree
      year: new Date().getFullYear()
    }
  };
};

export default Pages;
