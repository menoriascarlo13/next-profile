import storyblokData from '@/custom-data/storyblokData';
import { StoryblokDataProps } from '@/types/Storyblok';

const pageSettings = async ({ language, query }: StoryblokDataProps) => {
  const { key, story } = await storyblokData({ language, query });

  return {
    key,
    query,
    story
  };
};

export default pageSettings;
