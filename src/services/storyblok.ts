import { createApiClient } from '@storyblok/api-client';

const createClient = () =>
  createApiClient({
    accessToken: process.env.NEXT_PUBLIC_STORYBLOK_TOKEN ?? '',
    // Only set by the e2e tests, to load saved content. Storyblok's own address is used otherwise.
    baseUrl: process.env.STORYBLOK_API_URL,
    // The site has its own page cache. A second one could rebuild a page with the old content after publishing.
    cache: false,
    region: 'us',
    throwOnError: true
  });

let client: ReturnType<typeof createClient> | undefined;

/** The one Storyblok client. Made on first use, because it throws without a token, which a build doesn't need. */
const getStoryblokClient = () => {
  client ??= createClient();

  return client;
};

export default getStoryblokClient;
