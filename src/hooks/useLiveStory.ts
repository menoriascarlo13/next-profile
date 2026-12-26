import { useEffect, useState } from 'react';

import useLanguage from '@/hooks/useLanguage';
import Consoler from '@/services/consoler';
import addEditable from '@/tools/addEditable';
import isInEditor from '@/tools/isInEditor';
import pickLanguage from '@/tools/pickLanguage';
import type { StoryType } from '@/types/Blok';

// Storyblok's own default, set because the bridge otherwise copies the page's protocol, which is http on localhost
const EDITOR = 'https://app.storyblok.com';

/**
 * The story, with each change made in the Storyblok editor while it is open there. Used instead of `useStoryblokState`,
 * which puts the original story back after every change. In the editor its blocks can also be found from the start.
 * Saving the site settings, by the id of their story, loads the page again.
 */
const useLiveStory = <Story extends StoryType | null | undefined>(story: Story, settingsId?: number): Story => {
  const language = useLanguage();
  const [edit, setEdit] = useState<{ changed: Story; original: Story } | null>(null);

  useEffect(() => {
    // Visitors never download the bridge
    if (!story || !isInEditor()) return undefined;

    const showInEditor = (changed: StoryType) => {
      const spaceId = new URLSearchParams(window.location.search).get('_storyblok_tk[space_id]') ?? '';
      const content = addEditable(changed.content, { spaceId, storyId: changed.id });
      setEdit({ changed: { ...changed, content } as Story, original: story });
    };

    let isClosed = false;
    let stop: (() => void) | undefined;

    showInEditor(story);

    import('@storyblok/preview-bridge')
      .then(({ default: StoryblokBridge }) => {
        // The page can close while the file loads
        if (isClosed) return;

        const bridge = new StoryblokBridge({ customParent: EDITOR });
        stop = bridge.destroy;
        bridge.on('input', ({ story: changed }) => {
          if (changed.id !== story.id) return;

          // The package types only the id
          const { content, ...rest } = changed as StoryType;
          showInEditor({ ...rest, content: pickLanguage(content, language) } as StoryType);
        });
        bridge.on(['change', 'published'], ({ storyId }) => {
          // Storyblok sends the id as a number or as text
          if ([settingsId, story.id].includes(Number(storyId))) window.location.reload();
        });
      })
      .catch((err) => Consoler({ err, message: 'Unable to load the Storyblok bridge: ', type: 'error' }));

    return () => {
      isClosed = true;
      stop?.();
    };
  }, [language, settingsId, story]);

  // An edit belongs to the story it was made in, not to the next page
  return edit?.original === story ? edit.changed : story;
};

export default useLiveStory;
