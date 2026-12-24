import storyblokData from '@/custom-data/storyblokData';
import { StoryblokDataProps } from '@/types/Storyblok';

const pageSettings = async ({ query }: StoryblokDataProps) => {
  const { key, story } = await storyblokData({ query });

  return {
    key,
    query,
    story
  };
};

export default pageSettings;
