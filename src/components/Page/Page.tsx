import { SbBlokData, StoryblokComponent } from '@storyblok/react';
import clsx from 'clsx';
import { Fragment, useRef, useState } from 'react';

import CmsBar from '@/components/CmsBar/CmsBar';
import CmsToggle from '@/components/CmsToggle/CmsToggle';
import ContactSection from '@/components/ContactSection/ContactSection';
import SiteHeader from '@/components/SiteHeader/SiteHeader';
import { HOME_PAGE } from '@/configs/const';
import type { PageSectionType } from '@/configs/menu';
import { CONTACT_BLOCK, getSection, HERO_BLOCK, SPACER_BLOCK } from '@/configs/sections';
import usePlayOnView from '@/hooks/usePlayOnView';
import useTexts from '@/hooks/useTexts';
import type { ArticleCardType } from '@/tools/getArticleCard';
import { getContactLinks } from '@/tools/getContactLinks';
import getEditable from '@/tools/getEditable';
import getSections, { getBody } from '@/tools/getSections';
import type { HomeType, SettingsType } from '@/types/PagePropType';
import { PageBlok } from '@/types/storyblok/components';

type PagePropsType = {
  articles?: ArticleCardType[];
  blok: PageBlok;
  hasAssistant?: boolean;
  hasBlog?: boolean;
  home?: HomeType | null;
  settings?: SettingsType | null;
  slug: string;
};

const Page = ({
  articles,
  blok,
  hasAssistant = false,
  hasBlog = false,
  home = null,
  settings = null,
  slug
}: PagePropsType) => {
  const [hasBars, setHasBars] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const texts = useTexts();
  const body = getBody(blok, hasAssistant);
  const sections = getSections(body, texts.menu.links);
  const heroSection = sections.find(({ mainBlok }) => mainBlok.component === HERO_BLOCK);

  const contactLinks = body.flatMap((item) => (item.component === CONTACT_BLOCK ? getContactLinks(item) : []));

  // The blog ends with the homepage's contact section, like its articles
  const isBlog = slug !== HOME_PAGE && body.some(({ component }) => component === 'article_list');
  const homeContact =
    isBlog && !body.some(({ component }) => component === CONTACT_BLOCK) ? home?.contact ?? null : null;

  const getSectionName = ({ label, name }: PageSectionType) =>
    label ?? texts.menu.sections[name as keyof typeof texts.menu.sections];

  usePlayOnView(mainRef);

  return (
    <>
      <SiteHeader
        contactLinks={contactLinks}
        hasBlog={hasBlog}
        home={home}
        mainRef={mainRef}
        sections={sections.flatMap(({ linked }) => linked ?? [])}
        settings={settings}
        slug={slug}
      />
      <main ref={mainRef} {...getEditable(blok)}>
        {sections.map((section) => {
          const { bloks, hasHeading, linked, mainBlok } = section;
          const { barClassName, className, headingClassName } = getSection(mainBlok);

          return (
            <Fragment key={bloks[0]._uid}>
              {/* The anchor is around the bars too, so a menu link shows them. Focus moves here after a link. */}
              <section aria-label={linked && getSectionName(linked)} id={linked?.anchor} tabIndex={linked && -1}>
                {hasBars &&
                  bloks
                    .filter(({ component }) => component !== SPACER_BLOCK)
                    .map((nestedBlok) => <CmsBar key={nestedBlok._uid} blok={nestedBlok} className={barClassName} />)}
                <div className={clsx('section-frame empty:hidden', className)}>
                  {bloks.map((nestedBlok) => (
                    <StoryblokComponent
                      key={nestedBlok._uid}
                      articles={articles}
                      blok={nestedBlok as SbBlokData}
                      hasHeading={hasHeading}
                      headingClassName={headingClassName}
                      slug={slug}
                    />
                  ))}
                </div>
              </section>
              {section === heroSection && <CmsToggle isOn={hasBars} onToggle={() => setHasBars(!hasBars)} />}
            </Fragment>
          );
        })}
        {homeContact && <ContactSection blok={homeContact} />}
      </main>
    </>
  );
};

export default Page;
