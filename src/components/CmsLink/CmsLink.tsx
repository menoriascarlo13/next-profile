import type { ReactNode } from 'react';

import PageLink from '@/components/PageLink/PageLink';

type CmsLinkPropsType = {
  children: ReactNode;
  className?: string;
  /** From `getLinkUrl`. */
  href: string;
};

/** A link from Storyblok: to a page on this site, to another website in a new tab, or to an email address. */
const CmsLink = ({ children, className, href }: CmsLinkPropsType) => {
  if (href.startsWith('/')) {
    return (
      <PageLink className={className} href={href}>
        {children}
      </PageLink>
    );
  }

  const newTab = /^https?:/i.test(href) ? { rel: 'noopener noreferrer', target: '_blank' } : {};

  return (
    <a className={className} href={href} {...newTab}>
      {children}
    </a>
  );
};

export default CmsLink;
