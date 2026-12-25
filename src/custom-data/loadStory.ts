import type { LanguageType } from '@/configs/languages';
import getStoryblokClient from '@/services/storyblok';
import { fillEmpty, translate } from '@/tools/translateStory';
import tagalogTexts from '@/translations/tl.json';
import type { StoryType } from '@/types/Blok';

type LoadStoryType = {
  language: LanguageType;
  slug: string;
  version: 'draft' | 'published';
};

// Only set by the e2e tests, whose sample content has other text
const getTagalogTexts = (): Record<string, string> =>
  process.env.TAGALOG_TEXTS ? JSON.parse(process.env.TAGALOG_TEXTS) : tagalogTexts;

/**
 * A story in a language. Swedish is in Storyblok, whose free plan has no room for a third language, so Tagalog is in
 * src/translations/tl.json. Text without a translation is in English. Throws what Storyblok's client throws.
 */
const loadStory = async ({ language, slug, version }: LoadStoryType): Promise<StoryType> => {
  const load = async (params?: { language: string }): Promise<StoryType> =>
    (await getStoryblokClient().stories.get(slug, { query: { cv: Date.now(), version, ...params } })).data
      .story as StoryType;

  if (language === 'sv') {
    // Storyblok falls back to English by itself, except for a translation that was emptied
    const [story, english] = await Promise.all([load({ language }), load()]);

    return { ...story, content: fillEmpty(story.content, english.content) };
  }

  const story = await load();

  return language === 'tl' ? { ...story, content: translate(story.content, getTagalogTexts()) } : story;
};

export default loadStory;
