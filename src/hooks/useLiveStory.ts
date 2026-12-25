import { registerStoryblokBridge } from '@storyblok/react';
import { useEffect, useState } from 'react';

import useLanguage from '@/hooks/useLanguage';
import addEditable from '@/tools/addEditable';
import isInEditor from '@/tools/isInEditor';
import pickLanguage from '@/tools/pickLanguage';
import type { StoryType } from '@/types/Blok';

/**
 * The story, with each change made in the Storyblok editor while it is open there. Used instead of `useStoryblokState`,
 * which puts the original story back after every change. In the editor its blocks can also be found from the start.
 */
const useLiveStory = <Story extends StoryType | null | undefined>(story: Story): Story => {
  const language = useLanguage();
  const [edit, setEdit] = useState<{ changed: Story; original: Story } | null>(null);

  useEffect(() => {
    // Does nothing outside the editor
    if (!story) return;

    const showInEditor = (changed: StoryType) => {
      const spaceId = new URLSearchParams(window.location.search).get('_storyblok_tk[space_id]') ?? '';
      const content = isInEditor() ? addEditable(changed.content, { spaceId, storyId: changed.id }) : changed.content;
      setEdit({ changed: { ...changed, content } as Story, original: story });
    };

    if (isInEditor()) showInEditor(story);
    registerStoryblokBridge(story.id, (changed) =>
      showInEditor({ ...changed, content: pickLanguage(changed.content, language) } as StoryType)
    );
  }, [language, story]);

  // An edit belongs to the story it was made in, not to the next page
  return edit?.original === story ? edit.changed : story;
};

export default useLiveStory;
