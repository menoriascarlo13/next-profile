import { expect, test as base } from '@playwright/test';

type Options = {
  /** Set for pages that return 404 or 500, which the browser logs as a console error. */
  expectErrorPage: boolean;
};

// Every test also fails on a browser error, or on a request that leaves this machine.
export const test = base.extend<Options>({
  expectErrorPage: [false, { option: true }],
  page: async ({ expectErrorPage, page }, use) => {
    const problems: string[] = [];

    await page.route(
      (url) => url.hostname !== 'localhost',
      (route) => {
        problems.push(`External request: ${route.request().url()}`);
        return route.abort();
      }
    );
    page.on('pageerror', (error) => problems.push(`Page error: ${error.message}`));
    page.on('console', (message) => {
      if (message.type() === 'error' && !expectErrorPage) problems.push(`Console error: ${message.text()}`);
    });

    await use(page);

    expect(problems).toEqual([]);
  }
});

export { expect };
