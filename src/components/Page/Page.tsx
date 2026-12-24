import { StoryblokComponent, storyblokEditable } from '@storyblok/react';
import clsx from 'clsx';

import SiteHeader from '@/components/SiteHeader/SiteHeader';
import { getMenuItem } from '@/configs/menu';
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

// Each section with its menu link, if it has one. A page can repeat a block, but an anchor only once.
const getSections = (body?: any[]) => {
  const anchors = new Set<string>();

  return groupBloks(body).map((bloks) => {
    const item = getMenuItem(bloks[bloks.length - 1]);
    const menuItem = item && !anchors.has(item.anchor) ? item : undefined;
    if (menuItem) anchors.add(menuItem.anchor);

    return {
      // The section's heading carries the anchor, or the block itself when it has no heading
      anchorBlok: bloks.find(({ component, title }) => component === HEADING_BLOCK && title) ?? bloks[bloks.length - 1],
      bloks,
      menuItem
    };
  });
};

const Page = ({ blok }: { blok: any }) => {
  const sections = getSections(blok?.body || []);

  return (
    <>
      <SiteHeader items={sections.flatMap(({ menuItem }) => menuItem ?? [])} />
      <main {...storyblokEditable(blok)}>
        {sections.map(({ anchorBlok, bloks, menuItem }) => {
          const { className, headingClassName } = getSection(bloks[bloks.length - 1]);

          return (
            <div key={bloks[0]._uid} className={clsx('section-frame empty:hidden', className)}>
              {bloks.map((nestedBlok) => (
                <StoryblokComponent
                  key={nestedBlok._uid}
                  blok={nestedBlok}
                  headingClassName={headingClassName}
                  id={nestedBlok === anchorBlok ? menuItem?.anchor : undefined}
                />
              ))}
            </div>
          );
        })}
      </main>
    </>
  );
};

export default Page;
