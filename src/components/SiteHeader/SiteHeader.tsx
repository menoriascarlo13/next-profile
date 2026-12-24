import clsx from 'clsx';
import { useEffect, useId, useRef, useState } from 'react';

import { MenuItemType, SITE_NAME, TOP_ANCHOR } from '@/configs/menu';

const SiteHeader = ({ items }: { items: MenuItemType[] }) => {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!isOpen) return undefined;

    const closeOnEscape = ({ key }: KeyboardEvent) => {
      if (key !== 'Escape') return;
      setIsOpen(false);
      // The links are hidden again, so focus goes back to where the visitor opened them
      buttonRef.current?.focus();
    };
    document.addEventListener('keydown', closeOnEscape);

    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [isOpen]);

  return (
    <header
      className='section-frame flex flex-wrap items-center justify-between bg-ube py-3 font-semibold text-lilac md:gap-x-8 md:py-5'
      id={TOP_ANCHOR}
    >
      <a
        className='inline-block py-2.5 text-xl font-bold leading-normal hover:underline md:text-lg md:leading-normal'
        href={`#${TOP_ANCHOR}`}
      >
        {SITE_NAME}
      </a>
      {items.length > 0 && (
        <>
          <button
            ref={buttonRef}
            aria-controls={menuId}
            aria-expanded={isOpen}
            className='min-h-[44px] rounded-button border-2 border-lilac px-4 md:hidden'
            onClick={() => setIsOpen(!isOpen)}
            type='button'
          >
            {isOpen ? 'Close' : 'Menu'}
          </button>
          <nav
            aria-label='Main'
            className={clsx('w-full md:block md:w-auto', isOpen ? 'open grid grid-rows-[1fr]' : 'hidden')}
            id={menuId}
          >
            <div className='min-h-0 overflow-hidden md:overflow-visible'>
              <ul className='mt-3 flex flex-col rounded-button bg-ube-dark px-5 py-2 text-[22px] md:mt-0 md:flex-row md:flex-wrap md:gap-x-7 md:bg-transparent md:p-0 md:text-lg'>
                {items.map(({ anchor, label }) => (
                  <li key={anchor}>
                    <a
                      className='block py-3 leading-normal hover:underline md:py-2.5'
                      href={`#${anchor}`}
                      onClick={() => setIsOpen(false)}
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </>
      )}
    </header>
  );
};

export default SiteHeader;
