import { defineStoryblokBlocks } from '@storyblok/react';

import components from '@/configs/components-config';

type ExtraPropsType = {
  hasHeading?: boolean;
  headingClassName?: string;
};

/** Renders a section with the component that has its name in `components-config.ts`. */
const { StoryblokBlock } = defineStoryblokBlocks<ExtraPropsType>(() => ({ components }));

export default StoryblokBlock;
