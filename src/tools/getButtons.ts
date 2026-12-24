import { ButtonBlok } from '@/types/storyblok/components';

import getButtonUrl from './getButtonUrl';

type ButtonType = {
  _uid: string;
  href: string;
  label: string;
};

/** The buttons that have both a label and a safe address. */
const getButtons = (bloks: ButtonBlok[] | undefined): ButtonType[] =>
  (bloks ?? []).flatMap(({ _uid, label, url }) => {
    const href = getButtonUrl(url);

    return label && href ? { _uid, href, label } : [];
  });

export default getButtons;
