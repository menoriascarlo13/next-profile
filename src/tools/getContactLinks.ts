import { ContactBlok } from '@/types/storyblok/components';

import getButtons from './getButtons';
import getLinkUrl from './getLinkUrl';

export type ContactLinkType = {
  _uid: string;
  href: string;
  label: string;
  variant: 'primary' | 'secondary';
};

/** The social links that have a safe address and something to show. */
export const getSocials = (bloks: ContactBlok['socials']) =>
  (bloks ?? []).flatMap(({ _uid, icon, label, url }) => {
    const href = getLinkUrl(url);

    return href && (icon?.filename || label) ? { _uid, href, icon, label } : [];
  });

/** Every link of the contact block as a button. A social link with the same address as a button is left out. */
export const getContactLinks = ({ button, socials }: ContactBlok): ContactLinkType[] => {
  const buttons = getButtons(button);
  const urls = buttons.map(({ href }) => href);

  return [
    ...buttons.map((item) => ({ ...item, variant: 'primary' as const })),
    ...getSocials(socials)
      .filter(({ href }) => !urls.includes(href))
      .map(({ _uid, href, label }) => ({ _uid, href, label: label || href, variant: 'secondary' as const }))
  ];
};
