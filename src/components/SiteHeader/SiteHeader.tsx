import clsx from 'clsx';
import { RefObject, useEffect, useRef, useState } from 'react';

import LanguagePicker from '@/components/LanguagePicker/LanguagePicker';
import ThemeToggle from '@/components/ThemeToggle/ThemeToggle';
import { HOME_PAGE } from '@/configs/const';
import { getPath } from '@/configs/languages';
import { isTooWide, PageSectionType, SITE_NAME, TOP_ANCHOR } from '@/configs/menu';
import useCurrentSection from '@/hooks/useCurrentSection';
import { DrawerStatusType } from '@/hooks/useDrawerDrag';
import useLanguage from '@/hooks/useLanguage';
import useTexts from '@/hooks/useTexts';
import getAriaCurrent from '@/tools/getAriaCurrent';
import { ContactLinkType, getContactLinks } from '@/tools/getContactLinks';
import getMenuLinks from '@/tools/getMenuLinks';
import markLinkedSection from '@/tools/markLinkedSection';
import type { HomeType, SettingsType } from '@/types/PagePropType';

import MenuDrawer from './MenuDrawer';

type SiteHeaderPropsType = {
  /** The page's own links. Without any, the header shows the homepage's. */
  contactLinks: ContactLinkType[];
  hasBlog: boolean;
  home: HomeType | null;
  /** Its children are the sections that the menu follows. */
  mainRef: RefObject<HTMLElement>;
  /** The page's own. */
  sections: PageSectionType[];
  settings: SettingsType | null;
  slug: string;
};

const SiteHeader = ({ contactLinks, hasBlog, home, mainRef, sections, settings, slug }: SiteHeaderPropsType) => {
  const [isSmall, setIsSmall] = useState(false);
  const [status, setStatus] = useState<DrawerStatusType>('closed');
  const language = useLanguage();
  const { menu } = useTexts();
  const markerRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const links = getMenuLinks({ blogLabel: menu.blog, hasBlog, home, language, sections, settings, slug });
  // Known on the server, so the bar doesn't change while the page loads
  const hasLinksInBar = !isTooWide(links.map(({ label }) => label));
  const homeContactLinks = home?.contact ? getContactLinks(home.contact) : [];
  const crossingAnchor = useCurrentSection(
    mainRef,
    // In the order of the page, since the last one is current at the bottom
    sections.flatMap(({ anchor }) => (links.some((link) => link.anchor === anchor) ? anchor : []))
  );
  // On a page without scrolling the bottom is on screen from the start, and nothing is current yet
  const currentAnchor = isSmall ? crossingAnchor : undefined;

  useEffect(() => {
    const marker = markerRef.current;
    if (!marker || !('IntersectionObserver' in window)) return undefined;

    const observer = new IntersectionObserver((entries) => setIsSmall(!entries[entries.length - 1].isIntersecting));
    observer.observe(marker);

    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* The first 24px of the page. Once they are out of view, the bar shrinks. */}
      <div ref={markerRef} className='pointer-events-none absolute left-0 top-0 h-6 w-px' id={TOP_ANCHOR} />
      <header className='menu-header font-semibold text-lilac'>
        <div
          ref={barRef}
          className='menu-bar section-frame flex items-center justify-between gap-x-8 max-wide:select-none'
          data-small={isSmall ? '' : undefined}
        >
          <a
            className={`menu-name flex min-h-[44px] items-center whitespace-nowrap font-bold hover:underline ${
              isSmall ? 'text-lg' : 'text-xl md:text-[22px]'
            }`}
            href={slug === HOME_PAGE ? `#${TOP_ANCHOR}` : getPath(HOME_PAGE, language)}
          >
            {SITE_NAME}
          </a>
          <button
            ref={menuButtonRef}
            aria-expanded={status === 'open' || status === 'dragging'}
            aria-haspopup='dialog'
            className={clsx(
              'min-h-[44px] rounded-button border-2 border-lilac px-4 outline-offset-1',
              hasLinksInBar && 'wide:hidden'
            )}
            onClick={() => setStatus('opening')}
            type='button'
          >
            {menu.open}
          </button>
          <div className={clsx('hidden items-center gap-x-6', hasLinksInBar && 'wide:flex')}>
            {hasLinksInBar && links.length > 0 && (
              <nav aria-label={menu.main}>
                <ul className='flex gap-x-5 xl:gap-x-7'>
                  {links.map(({ anchor, href, hrefLang, label }) => (
                    <li key={href}>
                      <a
                        aria-current={getAriaCurrent({ anchor, currentAnchor, href, slug })}
                        className='relative flex min-h-[44px] items-center whitespace-nowrap'
                        href={href}
                        hrefLang={hrefLang}
                        onClick={anchor ? (event) => markLinkedSection(anchor, event) : undefined}
                      >
                        {label}
                        <span aria-hidden='true' className='menu-line absolute inset-x-0 bottom-1 h-[3px] bg-mango' />
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
            <div className='flex items-center gap-x-3'>
              <LanguagePicker slug={slug} />
              <ThemeToggle device='computer' />
            </div>
          </div>
        </div>
        <MenuDrawer
          barRef={barRef}
          canBeWide={!hasLinksInBar}
          contactLinks={contactLinks.length > 0 ? contactLinks : homeContactLinks}
          currentAnchor={currentAnchor}
          items={links}
          menuButtonRef={menuButtonRef}
          setStatus={setStatus}
          slug={slug}
          status={status}
        />
      </header>
    </>
  );
};

export default SiteHeader;
