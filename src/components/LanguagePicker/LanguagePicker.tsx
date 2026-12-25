import { useEffect, useId, useRef, useState } from 'react';

import { LANGUAGES } from '@/configs/languages';
import useLanguage from '@/hooks/useLanguage';
import useTexts from '@/hooks/useTexts';

import LanguageLink from './LanguageLink';

/** The current language as a button, with the list of languages below it. For the bar on wide screens. */
const LanguagePicker = ({ slug }: { slug: string }) => {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const language = useLanguage();
  const { menu } = useTexts();
  const currentName = LANGUAGES.find(({ code }) => code === language)?.name;

  useEffect(() => {
    const root = rootRef.current;
    if (!isOpen || !root) return undefined;

    const isOutside = (target: EventTarget | null) => !root.contains(target as Node | null);
    const closeOutside = ({ target }: PointerEvent) => {
      if (isOutside(target)) setIsOpen(false);
    };
    const closeOnLeave = ({ relatedTarget }: FocusEvent) => {
      // Without a next element the focus didn't leave by keyboard. In Safari that is also a click on a link in the list.
      if (relatedTarget && isOutside(relatedTarget)) setIsOpen(false);
    };
    const closeOnEscape = ({ key }: KeyboardEvent) => {
      if (key !== 'Escape') return;
      setIsOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    root.addEventListener('focusout', closeOnLeave);

    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
      root.removeEventListener('focusout', closeOnLeave);
    };
  }, [isOpen]);

  return (
    <div ref={rootRef} className='relative'>
      <button
        ref={buttonRef}
        aria-controls={listId}
        aria-expanded={isOpen}
        aria-label={`${menu.language}: ${currentName}`}
        className='flex min-h-[44px] items-center gap-2 rounded-button border-2 border-lilac pl-3.5 pr-3 outline-offset-1'
        onClick={() => setIsOpen(!isOpen)}
        type='button'
      >
        {currentName}
        <svg
          aria-hidden='true'
          className={`language-arrow h-3.5 w-3.5 text-mango ${isOpen ? 'rotate-180' : ''}`}
          fill='none'
          stroke='currentColor'
          strokeLinecap='round'
          strokeLinejoin='round'
          strokeWidth='2.4'
          viewBox='0 0 14 14'
        >
          <path d='M2 4.5 L7 9.5 L12 4.5' />
        </svg>
      </button>
      {/* Always in the page, so search engines find the links */}
      <nav
        aria-label={menu.language}
        className='language-list absolute right-0 top-full mt-2 w-[196px] rounded-[10px] border-2 border-lilac bg-ube-dark p-1.5'
        hidden={!isOpen}
        id={listId}
      >
        <ul>
          {LANGUAGES.map(({ code, name }) => (
            <li key={code}>
              <LanguageLink
                className='flex min-h-[48px] items-center justify-between rounded-button px-4 outline-offset-0 hover:bg-ube aria-[current]:text-mango'
                code={code}
                onFollow={() => setIsOpen(false)}
                slug={slug}
              >
                {name}
                {code === language && (
                  <svg
                    aria-hidden='true'
                    className='h-[18px] w-[18px]'
                    fill='none'
                    stroke='currentColor'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth='2.6'
                    viewBox='0 0 20 20'
                  >
                    <path d='M4 10.5 L8.5 15 L16 6' />
                  </svg>
                )}
              </LanguageLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};

export default LanguagePicker;
