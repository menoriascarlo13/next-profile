import path from 'node:path';

import { defineConfig, devices } from '@playwright/test';

const SITE = 'http://localhost:3210';
const STORYBLOK = 'http://localhost:4010';

export default defineConfig({
  forbidOnly: !!process.env.CI,
  fullyParallel: true,
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { height: 900, width: 1440 } } },
    { name: 'mobile', use: devices['Pixel 7'] }
  ],
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  retries: process.env.CI ? 1 : 0,
  testDir: 'e2e',
  use: {
    baseURL: SITE,
    trace: 'on-first-retry'
  },
  // Servers left over from an earlier run are never reused, so tests can't run against an old build
  webServer: [
    {
      command: 'node e2e/support/storyblok-server.js',
      reuseExistingServer: false,
      stdout: 'pipe',
      url: `${STORYBLOK}/health`
    },
    {
      command: 'npm run build && npx next start -p 3210',
      env: {
        NEXT_FONT_GOOGLE_MOCKED_RESPONSES: path.join(__dirname, 'e2e/support/google-fonts.js'),
        NEXT_PUBLIC_SITE_URL: 'https://example.test',
        NEXT_PUBLIC_STORYBLOK_TOKEN: 'e2e',
        STORYBLOK_API_URL: `${STORYBLOK}/v2`
      },
      reuseExistingServer: false,
      stdout: 'pipe',
      timeout: 180_000,
      // A static file, so a broken page fails its test instead of the server check
      url: `${SITE}/favicon.ico`
    }
  ]
});
