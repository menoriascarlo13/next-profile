import Link from 'next/link';
import type { ComponentProps } from 'react';

import { HOME_PAGE } from '@/configs/const';
import { DEFAULT_LANGUAGE, isTranslated } from '@/configs/languages';
import useLanguage from '@/hooks/useLanguage';

type PageLinkPropsType = Omit<ComponentProps<typeof Link>, 'href' | 'hrefLang' | 'locale'> & {
  /** Without a language, such as `/blog`. */
  href: string;
};

/** A link to a page on this site, in the visitor's language if the page has it. `next/link` adds it to every address. */
const PageLink = ({ children, href, ...props }: PageLinkPropsType) => {
  const language = useLanguage();
  const slug = href.replace(/[?#].*$/, '').replace(/^\/|\/$/g, '') || HOME_PAGE;
  const pageLanguage = isTranslated(slug) ? language : DEFAULT_LANGUAGE;

  return (
    <Link href={href} hrefLang={pageLanguage === language ? undefined : pageLanguage} locale={pageLanguage} {...props}>
      {children}
    </Link>
  );
};

export default PageLink;
