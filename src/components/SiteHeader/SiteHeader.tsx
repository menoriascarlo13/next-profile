import { RefObject, useEffect, useRef, useState } from 'react';

import LanguagePicker from '@/components/LanguagePicker/LanguagePicker';
import ThemeToggle from '@/components/ThemeToggle/ThemeToggle';
import { BLOG_PAGE, HOME_PAGE } from '@/configs/const';
import { DEFAULT_LANGUAGE, getPath } from '@/configs/languages';
import { MenuItemType, PageSectionType, SITE_NAME, TOP_ANCHOR } from '@/configs/menu';
import useCurrentSection from '@/hooks/useCurrentSection';
import { DrawerStatusType } from '@/hooks/useDrawerDrag';
import useLanguage from '@/hooks/useLanguage';
import useTexts from '@/hooks/useTexts';
import getAriaCurrent from '@/tools/getAriaCurrent';
import { ContactLinkType, getContactLinks } from '@/tools/getContactLinks';
import markLinkedSection from '@/tools/markLinkedSection';
import type { HomeType } from '@/types/PagePropType';

import MenuDrawer from './MenuDrawer';

type SiteHeaderPropsType = {
  /** The page's own links. Without any, the header shows the homepage's. */
  contactLinks: ContactLinkType[];
  hasBlog: boolean;
  home: HomeType | null;
  /** Its children are the sections that the menu follows. */
  mainRef: RefObject<HTMLElement>;
  /** The page's own. Without any in the menu, the header shows the homepage's. */
  sections: PageSectionType[];
  slug: string;
};

const SiteHeader = ({ contactLinks, hasBlog, home, mainRef, sections, slug }: SiteHeaderPropsType) => {
  const [isSmall, setIsSmall] = useState(false);
  const [status, setStatus] = useState<DrawerStatusType>('closed');
  const language = useLanguage();
  const { menu } = useTexts();
  const markerRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const blogItem = {
    href: getPath(BLOG_PAGE),
    // Articles exist in English only
    hrefLang: language === DEFAULT_LANGUAGE ? undefined : DEFAULT_LANGUAGE,
    label: menu.blog
  };
  const items: MenuItemType[] = sections.flatMap(({ anchor, label }) =>
    label ? { anchor, href: `#${anchor}`, label } : []
  );
  const homeItems = (home?.sections ?? []).flatMap(({ anchor, label }) =>
    label ? { href: `${getPath(HOME_PAGE, language)}#${anchor}`, label } : []
  );
  const links: MenuItemType[] = [...(items.length > 0 ? items : homeItems), ...(hasBlog ? [blogItem] : [])];
  const homeContactLinks = home?.contact ? getContactLinks(home.contact) : [];
  const crossingAnchor = useCurrentSection(
    mainRef,
    items.flatMap(({ anchor }) => anchor ?? [])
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
            className='min-h-[44px] rounded-button border-2 border-lilac px-4 outline-offset-1 wide:hidden'
            onClick={() => setStatus('opening')}
            type='button'
          >
            {menu.open}
          </button>
          <div className='hidden items-center gap-x-6 wide:flex'>
            {links.length > 0 && (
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
