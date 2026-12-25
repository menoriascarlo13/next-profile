import { RefObject, useEffect, useRef, useState } from 'react';

import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher';
import { MenuItemType, SITE_NAME, TOP_ANCHOR } from '@/configs/menu';
import useCurrentSection from '@/hooks/useCurrentSection';
import { DrawerStatusType } from '@/hooks/useDrawerDrag';
import useTexts from '@/hooks/useTexts';
import { ContactLinkType } from '@/tools/getContactLinks';
import markLinkedSection from '@/tools/markLinkedSection';

import MenuDrawer from './MenuDrawer';

type SiteHeaderPropsType = {
  contactLinks: ContactLinkType[];
  items: MenuItemType[];
  /** Its children are the sections that the menu follows. */
  mainRef: RefObject<HTMLElement>;
  slug: string;
};

const SiteHeader = ({ contactLinks, items, mainRef, slug }: SiteHeaderPropsType) => {
  const [isSmall, setIsSmall] = useState(false);
  const [status, setStatus] = useState<DrawerStatusType>('closed');
  const { menu } = useTexts();
  const markerRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const crossingAnchor = useCurrentSection(
    mainRef,
    items.map(({ anchor }) => anchor)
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
          className='menu-bar section-frame flex items-center justify-between gap-x-8 max-lg:select-none'
          data-small={isSmall ? '' : undefined}
        >
          <a
            className={`menu-name flex min-h-[44px] items-center whitespace-nowrap font-bold hover:underline ${
              isSmall ? 'text-lg' : 'text-xl md:text-[22px]'
            }`}
            href={`#${TOP_ANCHOR}`}
          >
            {SITE_NAME}
          </a>
          <button
            ref={menuButtonRef}
            aria-expanded={status === 'open' || status === 'dragging'}
            aria-haspopup='dialog'
            className='min-h-[44px] rounded-button border-2 border-lilac px-4 outline-offset-1 lg:hidden'
            onClick={() => setStatus('opening')}
            type='button'
          >
            {menu.open}
          </button>
          <div className='hidden items-center gap-x-6 lg:flex'>
            {items.length > 0 && (
              <nav aria-label={menu.main}>
                <ul className='flex gap-x-5 xl:gap-x-7'>
                  {items.map(({ anchor, label }) => (
                    <li key={anchor}>
                      <a
                        aria-current={anchor === currentAnchor ? 'location' : undefined}
                        className='relative flex min-h-[44px] items-center whitespace-nowrap'
                        href={`#${anchor}`}
                        onClick={(event) => markLinkedSection(anchor, event)}
                      >
                        {label}
                        <span aria-hidden='true' className='menu-line absolute inset-x-0 bottom-1 h-[3px] bg-mango' />
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
            <LanguageSwitcher isShort slug={slug} />
          </div>
        </div>
        <MenuDrawer
          barRef={barRef}
          contactLinks={contactLinks}
          currentAnchor={currentAnchor}
          items={items}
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
