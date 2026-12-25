import { ClientError, createApiClient } from '@storyblok/api-client';

const createClient = () => {
  const client = createApiClient({
    accessToken: process.env.NEXT_PUBLIC_STORYBLOK_TOKEN ?? '',
    // Only set by the e2e tests, to load saved content. Storyblok's own address is used otherwise.
    baseUrl: process.env.STORYBLOK_API_URL,
    // The site has its own page cache. A second one could rebuild a page with the old content after publishing.
    cache: false,
    region: 'us',
    // Fail within seconds, so a page or the chat never waits for minutes when Storyblok asks for a long pause
    retry: { limit: 2, maxRetryAfter: 2000 },
    throwOnError: true,
    timeout: 8000
  });

  // Errors without an answer hold the full address, with the token in it. They end up in the logs.
  client.interceptors.error.use((error) =>
    error instanceof ClientError ? error : new Error(String(error).replace(/token=[^&\s]+/g, 'token=hidden'))
  );

  return client;
};

let sharedClient: ReturnType<typeof createClient> | undefined;

/** The one Storyblok client. Made on first use, because it throws without a token, which a build doesn't need. */
const getStoryblokClient = () => {
  sharedClient ??= createClient();

  return sharedClient;
};

export default getStoryblokClient;
