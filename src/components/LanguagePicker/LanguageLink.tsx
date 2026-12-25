import type { MouseEvent, ReactNode } from 'react';

import { HOME_PAGE } from '@/configs/const';
import { DEFAULT_LANGUAGE, getPath, isTranslated, LanguageType } from '@/configs/languages';
import useLanguage from '@/hooks/useLanguage';

type LanguageLinkPropsType = {
  children: ReactNode;
  className: string;
  code: LanguageType;
  onFollow?: () => void;
  slug: string;
};

/** A plain link, so the page loads again: its animations, chat and filters then start fresh in the new language. */
const LanguageLink = ({ children, className, code, onFollow, slug }: LanguageLinkPropsType) => {
  const language = useLanguage();
  const hasSamePage = code === DEFAULT_LANGUAGE || isTranslated(slug);

  const follow = (event: MouseEvent<HTMLAnchorElement>) => {
    const link = event.currentTarget;
    // Anchors are the same in every language, so the visitor stays at the same section
    if (hasSamePage) link.hash = window.location.hash;
    onFollow?.();
  };

  return (
    <a
      aria-current={code === language ? 'true' : undefined}
      className={className}
      href={getPath(hasSamePage ? slug : HOME_PAGE, code)}
      hrefLang={code}
      lang={code}
      onClick={follow}
    >
      {children}
    </a>
  );
};

export default LanguageLink;
