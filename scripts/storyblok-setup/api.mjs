import { setTimeout as wait } from 'node:timers/promises';

const MAX_TRIES = 5;

/** A small client for Storyblok's Management API. Errors never contain the token. */
const createApi = ({ baseUrl, spaceId, token }) => {
  const request = async (method, path, body, tries = 1) => {
    const response = await fetch(`${baseUrl}/spaces/${spaceId}${path}`, {
      body: body && JSON.stringify(body),
      headers: { Authorization: token, 'Content-Type': 'application/json' },
      method
    });

    // Storyblok allows only a few requests per second
    if (response.status === 429 && tries < MAX_TRIES) {
      await wait(1000 * tries);
      return request(method, path, body, tries + 1);
    }
    if (!response.ok) {
      const reason = (await response.text()).slice(0, 300);
      const hint = response.status === 401 ? ' Check STORYBLOK_PERSONAL_ACCESS_TOKEN in .env.local.' : '';
      throw new Error(`Storyblok answered ${response.status} to ${method} ${path}.${hint} ${reason}`);
    }

    return response.json();
  };

  return {
    createComponent: (component) => request('POST', '/components/', { component }),
    /** Without `publish`, Storyblok saves a draft. */
    createStory: async (story) => (await request('POST', '/stories/', { story })).story,
    findAssets: async (name) => (await request('GET', `/assets/?search=${encodeURIComponent(name)}`)).assets,
    /** The stories and folders whose address starts with this. */
    findStories: async (slug) =>
      (await request('GET', `/stories/?per_page=100&starts_with=${encodeURIComponent(slug)}`)).stories,
    /** The blocks and the groups they are in. */
    getBlocks: () => request('GET', '/components/'),
    getComponents: async () => (await request('GET', '/components/')).components,
    getStory: async (slug) => {
      const { stories } = await request('GET', `/stories/?with_slug=${encodeURIComponent(slug)}`);
      const match = stories.find(({ full_slug: fullSlug }) => fullSlug === slug);
      if (!match) throw new Error(`There is no story "${slug}"`);

      return (await request('GET', `/stories/${match.id}`)).story;
    },
    // Without `publish`, Storyblok saves a draft and leaves the published version as it is
    saveDraft: (id, story) => request('PUT', `/stories/${id}`, { story }),
    updateComponent: (component) => request('PUT', `/components/${component.id}`, { component }),
    upload: async ({ data, name, size, type }) => {
      const signed = await request('POST', '/assets/', { filename: name, size });
      const form = new FormData();
      Object.entries(signed.fields).forEach(([key, value]) => form.append(key, value));
      form.append('file', new Blob([data], { type }), name);

      const response = await fetch(signed.post_url, { body: form, method: 'POST' });
      if (!response.ok) throw new Error(`Uploading ${name} failed with status ${response.status}`);
    }
  };
};

export default createApi;
