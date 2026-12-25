import { registerStoryblokBridge } from '@storyblok/react';
import { useEffect, useState } from 'react';

import type { StoryType } from '@/types/Blok';

/**
 * The story, with each change made in the Storyblok editor while it is open there. Used instead of `useStoryblokState`,
 * which puts the original story back after every change.
 */
const useLiveStory = <Story extends StoryType | null | undefined>(story: Story): Story => {
  const [edit, setEdit] = useState<{ changed: Story; original: Story } | null>(null);

  useEffect(() => {
    // Does nothing outside the editor
    if (story) registerStoryblokBridge(story.id, (changed) => setEdit({ changed: changed as Story, original: story }));
  }, [story]);

  // An edit belongs to the story it was made in, not to the next page
  return edit?.original === story ? edit.changed : story;
};

export default useLiveStory;
