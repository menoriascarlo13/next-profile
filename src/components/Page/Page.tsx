import type { StoryblokBlockData } from '@storyblok/react';
import clsx from 'clsx';
import { Fragment, useRef, useState } from 'react';

import CmsBar from '@/components/CmsBar/CmsBar';
import CmsToggle from '@/components/CmsToggle/CmsToggle';
import SiteHeader from '@/components/SiteHeader/SiteHeader';
import { getMenuItem } from '@/configs/menu';
import {
  ASSISTANT_BLOCK,
  CONTACT_BLOCK,
  getSection,
  hasOwnTitle,
  HERO_BLOCK,
  isHeadingBlok,
  SPACER_BLOCK
} from '@/configs/sections';
import type { TextsType } from '@/configs/texts';
import usePlayOnView from '@/hooks/usePlayOnView';
import useTexts from '@/hooks/useTexts';
import StoryblokBlock from '@/services/storyblokBlock';
import { getContactLinks } from '@/tools/getContactLinks';
import getEditable from '@/tools/getEditable';
import { SectionBlokType } from '@/types/Blok';
import { PageBlok } from '@/types/storyblok/components';

type PagePropsType = {
  block: PageBlok;
  hasAssistant?: boolean;
  slug: string;
};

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

// Each section with its menu link, if it has one. A page can repeat a block, but an anchor only once.
const getSections = (body: SectionBlokType[], labels: TextsType['menu']['links']) => {
  const anchors = new Set<string>();

  return groupBloks(body).map((bloks) => {
    const mainBlok = bloks[bloks.length - 1];
    const item = getMenuItem(mainBlok, labels);
    const menuItem = item && !anchors.has(item.anchor) ? item : undefined;
    if (menuItem) anchors.add(menuItem.anchor);

    return {
      bloks,
      hasHeading: bloks.some((blok) => isHeadingBlok(blok) && 'title' in blok && blok.title),
      mainBlok,
      menuItem
    };
  });
};

const Page = ({ block: blok, hasAssistant = false, slug }: PagePropsType) => {
  const [hasBars, setHasBars] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const texts = useTexts();
  const body = (blok?.body || []).filter(({ component }) => hasAssistant || component !== ASSISTANT_BLOCK);
  const sections = getSections(body, texts.menu.links);
  const heroSection = sections.find(({ mainBlok }) => mainBlok.component === HERO_BLOCK);

  const contactLinks = body.flatMap((item) => (item.component === CONTACT_BLOCK ? getContactLinks(item) : []));

  usePlayOnView(mainRef);

  return (
    <>
      <SiteHeader
        contactLinks={contactLinks}
        items={sections.flatMap(({ menuItem }) => menuItem ?? [])}
        mainRef={mainRef}
        slug={slug}
      />
      <main ref={mainRef} {...getEditable(blok)}>
        {sections.map((section) => {
          const { bloks, hasHeading, mainBlok, menuItem } = section;
          const { barClassName, className, headingClassName } = getSection(mainBlok);

          return (
            <Fragment key={bloks[0]._uid}>
              {/* The anchor is around the bars too, so a menu link shows them. Focus moves here after a link. */}
              <section aria-label={menuItem?.label} id={menuItem?.anchor} tabIndex={menuItem && -1}>
                {hasBars &&
                  bloks
                    .filter(({ component }) => component !== SPACER_BLOCK)
                    .map((nestedBlok) => <CmsBar key={nestedBlok._uid} blok={nestedBlok} className={barClassName} />)}
                <div className={clsx('section-frame empty:hidden', className)}>
                  {bloks.map((nestedBlok) => (
                    <StoryblokBlock
                      key={nestedBlok._uid}
                      block={nestedBlok as StoryblokBlockData}
                      hasHeading={hasHeading}
                      headingClassName={headingClassName}
                    />
                  ))}
                </div>
              </section>
              {section === heroSection && <CmsToggle isOn={hasBars} onToggle={() => setHasBars(!hasBars)} />}
            </Fragment>
          );
        })}
      </main>
    </>
  );
};

export default Page;
