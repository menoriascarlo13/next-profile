import clsx from 'clsx';
import { MouseEvent, RefObject, useEffect, useRef, useState } from 'react';

import LanguageRow from '@/components/LanguagePicker/LanguageRow';
import LinkButton from '@/components/LinkButton/LinkButton';
import ThemeToggle from '@/components/ThemeToggle/ThemeToggle';
import { MenuItemType, WIDE_SCREEN } from '@/configs/menu';
import useBrowserLayoutEffect from '@/hooks/useBrowserLayoutEffect';
import useDrawerDrag, { DrawerStatusType } from '@/hooks/useDrawerDrag';
import useMediaQuery from '@/hooks/useMediaQuery';
import useTexts from '@/hooks/useTexts';
import getAriaCurrent from '@/tools/getAriaCurrent';
import { ContactLinkType } from '@/tools/getContactLinks';
import getTiming from '@/tools/getTiming';
import markLinkedSection from '@/tools/markLinkedSection';

type MenuDrawerPropsType = {
  barRef: RefObject<HTMLElement>;
  /** Whether it also opens on wide screens, because the links don't fit in the bar. */
  canBeWide: boolean;
  contactLinks: ContactLinkType[];
  currentAnchor?: string;
  items: MenuItemType[];
  menuButtonRef: RefObject<HTMLButtonElement>;
  setStatus: (status: DrawerStatusType) => void;
  slug: string;
  status: DrawerStatusType;
};

const FIRST_DELAY = 0.06;
const STAGGER = 0.04;

const getItemTiming = (index: number) => getTiming({ delay: FIRST_DELAY + index * STAGGER });

/** The menu on phones. The gestures are in `useDrawerDrag`, the movement in `animations.css`. */
const MenuDrawer = ({
  barRef,
  canBeWide,
  contactLinks,
  currentAnchor,
  items,
  menuButtonRef,
  setStatus,
  slug,
  status
}: MenuDrawerPropsType) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  // Where the focus goes when the drawer has closed. Empty while it hasn't been open.
  const nextFocusRef = useRef<HTMLElement | null>(null);
  // After a drag the links are already in view, so they don't enter once more
  const [hasDragged, setHasDragged] = useState(false);
  const { menu } = useTexts();
  const isWide = useMediaQuery(WIDE_SCREEN);

  // Before the effect below, which needs the drawer without the position of the drag
  useDrawerDrag({ barRef, dialogRef, drawerRef, scrimRef, setStatus, status });

  useBrowserLayoutEffect(() => {
    const dialog = dialogRef.current;
    const drawer = drawerRef.current;
    if (!dialog || !drawer) return undefined;

    if (status === 'closed') {
      if (dialog.open) dialog.close();
      nextFocusRef.current?.focus({ preventScroll: true });
      nextFocusRef.current = null;
      setHasDragged(false);
      return undefined;
    }

    if (!dialog.open) {
      dialog.showModal();
      closeButtonRef.current?.focus({ preventScroll: true });
    }

    if (status === 'dragging') setHasDragged(true);

    if (status === 'opening') {
      // Without a reflow the browser would not see the drawer off screen, and it would appear without sliding
      drawer.getBoundingClientRect();
      setStatus('open');
    }

    if (status === 'open') nextFocusRef.current = menuButtonRef.current;

    if (status === 'closing') {
      let isStillClosing = true;
      // With reduced motion there is nothing to wait for
      Promise.allSettled(drawer.getAnimations().map(({ finished }) => finished)).then(() => {
        if (isStillClosing) setStatus('closed');
      });

      return () => {
        isStillClosing = false;
      };
    }

    return undefined;
  }, [menuButtonRef, setStatus, status]);

  useEffect(() => {
    if (isWide && !canBeWide) setStatus('closed');
  }, [canBeWide, isWide, setStatus]);

  const close = () => setStatus('closing');

  const followLink = (anchor: string, event: MouseEvent) => {
    nextFocusRef.current = markLinkedSection(anchor, event);
    close();
  };

  // A link to a place on the page that is already open, which doesn't load anything that would close the drawer
  const followHash = (event: MouseEvent<HTMLAnchorElement>) => {
    const { hash, origin, pathname, search } = event.currentTarget;
    const isHere =
      origin === window.location.origin && pathname === window.location.pathname && search === window.location.search;
    if (hash && isHere) followLink(hash.slice(1), event);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label={menu.open}
      className='menu-layer text-lilac'
      data-state={status}
      onCancel={(event) => {
        // Escape and the back button on Android: slide out first
        event.preventDefault();
        close();
      }}
      onClose={() => {
        // Browsers can also close it at once, for example when Escape is pressed twice
        if (!dialogRef.current?.open) setStatus('closed');
      }}
    >
      <div ref={scrimRef} aria-hidden='true' className='menu-scrim absolute inset-0 bg-black/60' onClick={close} />
      <div
        ref={drawerRef}
        className='menu-drawer absolute inset-y-0 right-0 w-[84%] max-w-[340px] overflow-clip rounded-l-[20px] bg-deep'
      >
        <span
          aria-hidden='true'
          className='absolute left-3 top-1/2 h-[52px] w-[5px] -translate-y-1/2 rounded-full bg-lilac opacity-50'
        />
        <div className='menu-scroll flex h-full flex-col overflow-y-auto pb-[calc(28px+env(safe-area-inset-bottom,0px))] pl-9 pr-5 pt-[calc(4px+var(--safe-top))]'>
          <button
            ref={closeButtonRef}
            className='min-h-[44px] shrink-0 self-end rounded-button border-2 border-lilac px-4 outline-offset-1'
            onClick={close}
            type='button'
          >
            {menu.close}
          </button>
          {items.length > 0 && (
            <nav aria-label={menu.main} className='mt-5'>
              <ul>
                {items.map(({ anchor, href, hrefLang, label }, index) => (
                  <li key={href} className={clsx(!hasDragged && 'menu-item')} style={getItemTiming(index)}>
                    <a
                      aria-current={getAriaCurrent({ anchor, currentAnchor, href, slug })}
                      className="flex min-h-[58px] items-center font-heading text-[40px] font-extrabold leading-[1.1] [font-variation-settings:'opsz'_72] aria-[current]:text-mango"
                      href={href}
                      hrefLang={hrefLang}
                      onClick={anchor ? (event) => followLink(anchor, event) : followHash}
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <div className={clsx('mt-auto pt-5', !hasDragged && 'menu-item')} style={getItemTiming(items.length)}>
            <LanguageRow slug={slug} />
          </div>
          <div className={clsx('mt-2.5', !hasDragged && 'menu-item')} style={getItemTiming(items.length + 0.5)}>
            <ThemeToggle device='phone' isWide />
          </div>
          {contactLinks.length > 0 && (
            <div
              className={clsx('mt-5 flex flex-col gap-2.5', !hasDragged && 'menu-item')}
              style={getItemTiming(items.length + 1)}
            >
              {contactLinks.map(({ _uid, href, label, variant }) => (
                <LinkButton key={_uid} href={href} label={label} variant={variant} />
              ))}
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
};

export default MenuDrawer;
