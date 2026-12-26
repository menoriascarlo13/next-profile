import { getPath } from '@/configs/languages';

type LinkType = {
  anchor?: string;
  currentAnchor?: string;
  href: string;
  slug: string;
};

/** Marks a menu link for the section on screen, or for the page itself. */
const getAriaCurrent = ({ anchor, currentAnchor, href, slug }: LinkType): 'location' | 'page' | undefined => {
  if (anchor) return anchor === currentAnchor ? 'location' : undefined;

  return href === getPath(slug) ? 'page' : undefined;
};

export default getAriaCurrent;
