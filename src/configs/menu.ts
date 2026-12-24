type MenuBlockType = {
  anchor: string;
  /** Whether the block has something to show, so the menu never links to an empty section. */
  hasContent: (blok: any) => boolean;
  label: string;
};

export type MenuItemType = Pick<MenuBlockType, 'anchor' | 'label'>;

export const SITE_NAME = 'Carlo Menorias';

export const TOP_ANCHOR = 'top';

const hasUrl = ({ url }: any) => Boolean(url?.cached_url);

// Keyed by block name. The menu follows the order of the blocks on the page.
const MENU: Record<string, MenuBlockType> = {
  certificates: {
    anchor: 'certificates',
    hasContent: ({ certificate }) => certificate?.length > 0,
    label: 'Certificates'
  },
  contact: {
    anchor: 'contact',
    hasContent: ({ button, description, socials, title }) =>
      Boolean(title || description || button?.some(hasUrl) || socials?.some(hasUrl)),
    label: 'Contact'
  },
  // Only the showcase with icons lists skills
  showcase: {
    anchor: 'skills',
    hasContent: ({ icons }) => Boolean(icons?.some(({ filename }: any) => filename)),
    label: 'Skills'
  }
};

export const getMenuItem = (blok?: any): MenuItemType | undefined => {
  const item = MENU[blok?.component];

  return item?.hasContent(blok) ? { anchor: item.anchor, label: item.label } : undefined;
};
