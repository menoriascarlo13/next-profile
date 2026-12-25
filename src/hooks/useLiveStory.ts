import { registerStoryblokBridge } from '@storyblok/react';
import { useEffect, useState } from 'react';

import useLanguage from '@/hooks/useLanguage';
import pickLanguage from '@/tools/pickLanguage';
import type { StoryType } from '@/types/Blok';

/**
 * The story, with each change made in the Storyblok editor while it is open there. Used instead of `useStoryblokState`,
 * which puts the original story back after every change.
 */
const useLiveStory = <Story extends StoryType | null | undefined>(story: Story): Story => {
  const language = useLanguage();
  const [edit, setEdit] = useState<{ changed: Story; original: Story } | null>(null);

  useEffect(() => {
    // Does nothing outside the editor
    if (!story) return;

    registerStoryblokBridge(story.id, (changed) => {
      const content = pickLanguage(changed.content, language);
      setEdit({ changed: { ...changed, content } as Story, original: story });
    });
  }, [language, story]);

  // An edit belongs to the story it was made in, not to the next page
  return edit?.original === story ? edit.changed : story;
};

export default useLiveStory;
