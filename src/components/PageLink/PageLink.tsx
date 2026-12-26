import Link from 'next/link';
import { useRouter } from 'next/router';
import type { ComponentProps } from 'react';

import { HOME_PAGE, PREVIEW_ROUTE } from '@/configs/const';
import { DEFAULT_LANGUAGE, isTranslated } from '@/configs/languages';
import useLanguage from '@/hooks/useLanguage';

type PageLinkPropsType = Omit<ComponentProps<'a'>, 'href' | 'hrefLang' | 'ref'> & {
  /** Without a language, such as `/blog`. */
  href: string;
};

/** A link to a page on this site, in the visitor's language if the page has it. `next/link` adds it to every address. */
const PageLink = ({ children, href, ...props }: PageLinkPropsType) => {
  const language = useLanguage();
  const { pathname } = useRouter();
  const slug = href.replace(/[?#].*$/, '').replace(/^\/|\/$/g, '') || HOME_PAGE;
  const pageLanguage = isTranslated(slug) ? language : DEFAULT_LANGUAGE;

  // `next/link` loads the page early, but a draft has none. Previews are in English, so the address needs no language.
  if (pathname === PREVIEW_ROUTE) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} hrefLang={pageLanguage === language ? undefined : pageLanguage} locale={pageLanguage} {...props}>
      {children}
    </Link>
  );
};

export default PageLink;
