import { getPageSection } from '@/configs/menu';
import { ASSISTANT_BLOCK, hasOwnTitle, isHeadingBlok, SPACER_BLOCK } from '@/configs/sections';
import type { TextsType } from '@/configs/texts';
import type { SectionBlokType } from '@/types/Blok';
import type { PageBlok } from '@/types/storyblok/components';

/** The blocks of a page, without the chat when the server has no key for it. */
export const getBody = (blok: PageBlok | undefined, hasAssistant: boolean): SectionBlokType[] =>
  (blok?.body || []).filter(({ component }) => hasAssistant || component !== ASSISTANT_BLOCK);

// A heading block shares one section with the block after it, even with spacers in between
const groupBloks = (body: SectionBlokType[]): SectionBlokType[][] => {
  const groups: SectionBlokType[][] = [];
  let isOpen = false;

  body.forEach((blok) => {
    if (isOpen) {
      groups[groups.length - 1].push(blok);
    } else {
      groups.push([blok]);
    }
    isOpen = isHeadingBlok(blok) || blok.component === SPACER_BLOCK;
  });

  // Only the last block of a group can have content of its own
  return groups.map((bloks) =>
    hasOwnTitle(bloks[bloks.length - 1]) ? bloks.filter((blok) => !isHeadingBlok(blok)) : bloks
  );
};

/** Each section with its anchor, if it has one. A page can repeat a block, but an anchor only once. */
const getSections = (body: SectionBlokType[], labels: TextsType['menu']['links']) => {
  const anchors = new Set<string>();

  return groupBloks(body).map((bloks) => {
    const mainBlok = bloks[bloks.length - 1];
    const pageSection = getPageSection(mainBlok, labels);
    const linked = pageSection && !anchors.has(pageSection.anchor) ? pageSection : undefined;
    if (linked) anchors.add(linked.anchor);

    return {
      bloks,
      hasHeading: bloks.some((blok) => isHeadingBlok(blok) && 'title' in blok && blok.title),
      linked,
      mainBlok
    };
  });
};

export default getSections;
