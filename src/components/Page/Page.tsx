import { StoryblokComponent, storyblokEditable } from '@storyblok/react';
import clsx from 'clsx';

import { getSection, HEADING_BLOCK, SPACER_BLOCK } from '@/configs/sections';

// A heading block shares one section with the block after it, even with spacers in between
const groupBloks = (body: any[] = []): any[][] => {
  const groups: any[][] = [];
  let isOpen = false;

  body.forEach((blok) => {
    if (isOpen) {
      groups[groups.length - 1].push(blok);
    } else {
      groups.push([blok]);
    }
    isOpen = [HEADING_BLOCK, SPACER_BLOCK].includes(blok.component);
  });

  return groups;
};

const Page = ({ blok }: { blok: any }) => (
  <main {...storyblokEditable(blok)}>
    {groupBloks(blok?.body || []).map((bloks) => {
      const { className, headingClassName } = getSection(bloks[bloks.length - 1]);

      return (
        <div key={bloks[0]._uid} className={clsx('section-frame empty:hidden', className)}>
          {bloks.map((nestedBlok) => (
            <StoryblokComponent key={nestedBlok._uid} blok={nestedBlok} headingClassName={headingClassName} />
          ))}
        </div>
      );
    })}
  </main>
);

export default Page;
