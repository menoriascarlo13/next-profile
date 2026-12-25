import { useStoryblokEditorEvent } from '@storyblok/react';
import { useState } from 'react';

import useLanguage from '@/hooks/useLanguage';
import pickLanguage from '@/tools/pickLanguage';
import type { StoryType } from '@/types/Blok';

/**
 * The story, with each change made in the Storyblok editor while it is open there. Used instead of `useStoryblokState`,
 * which has no place to pick the text of one language.
 */
const useLiveStory = <Story extends StoryType | null | undefined>(story: Story): Story => {
  const language = useLanguage();
  const [edit, setEdit] = useState<{ changed: Story; original: Story } | null>(null);

  // Does nothing outside the editor
  useStoryblokEditorEvent((changed) => {
    // The editor sends no content while it shows an older version
    if (!story || changed.id !== story.id || !changed.content) return;

    const content = pickLanguage(changed.content, language);
    setEdit({ changed: { ...story, ...changed, content } as Story, original: story });
  });

  // An edit belongs to the story it was made in, not to the next page
  return edit?.original === story ? edit.changed : story;
};

export default useLiveStory;
