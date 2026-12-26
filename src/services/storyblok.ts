import { apiPlugin, storyblokInit } from '@storyblok/react';

import components from '@/configs/components-config';

// Import this file in every route that uses Storyblok. They share one client, so it is set up only here.
storyblokInit({
  accessToken: process.env.NEXT_PUBLIC_STORYBLOK_TOKEN,
  apiOptions: {
    // Only set by the e2e tests, to load saved content. Storyblok's own address is used otherwise.
    endpoint: process.env.STORYBLOK_API_URL,
    region: 'us'
  },
  // Stops it from loading the bridge as a script from Storyblok. `useLiveStory` loads it from npm instead.
  bridge: false,
  components,
  use: [apiPlugin]
});
