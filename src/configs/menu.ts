import { BlokImageType, BlokLinkType, SectionBlokType, SectionByNameType, SectionNameType } from '@/types/Blok';

type MenuBlockType<Blok extends SectionBlokType> = {
  anchor: string;
  /** Whether the block has something to show, so the menu never links to an empty section. */
  hasContent: (blok: Blok) => boolean;
  label: string;
};

export type MenuItemType = Pick<MenuBlockType<SectionBlokType>, 'anchor' | 'label'>;

export const SITE_NAME = 'Carlo Menorias';

export const TOP_ANCHOR = 'top';

/** From here the links are in the bar and there is no drawer. The same as `md` in Tailwind. */
export const WIDE_SCREEN = '(min-width: 768px)';

const hasTitleOrImage = ({ image, title }: { image?: BlokImageType; title?: string }) =>
  Boolean(title || image?.filename);

const hasQuestions = ({ suggestions, title }: SectionByNameType<'assistant'>) => Boolean(title || suggestions?.trim());

const hasUrl = ({ url }: { url?: BlokLinkType }) => Boolean(url?.cached_url || url?.email);

// Keyed by block name. The menu follows the order of the blocks on the page.
const MENU: { [Name in SectionNameType]?: MenuBlockType<SectionByNameType<Name>> } = {
  assistant: {
    anchor: 'ask',
    hasContent: hasQuestions,
    label: 'Ask'
  },
  certificates: {
    anchor: 'certificates',
    hasContent: ({ certificate }) => Boolean(certificate?.length),
    label: 'Certificates'
  },
  contact: {
    anchor: 'contact',
    hasContent: ({ button, description, socials, title }) =>
      Boolean(title || description || button?.some(hasUrl) || socials?.some(hasUrl)),
    label: 'Contact'
  },
  projects: {
    anchor: 'work',
    hasContent: ({ items }) => Boolean(items?.some(hasTitleOrImage)),
    label: 'Work'
  },
  services: {
    anchor: 'services',
    hasContent: ({ items }) => Boolean(items?.some(hasTitleOrImage)),
    label: 'Services'
  },
  // Only the showcase with icons lists skills
  showcase: {
    anchor: 'skills',
    hasContent: ({ icons }) => Boolean(icons?.some(({ filename }) => filename)),
    label: 'Skills'
  }
};

export const getMenuItem = (blok: SectionBlokType): MenuItemType | undefined => {
  // Found by the block's own name, so it always takes this block
  const item = MENU[blok.component] as MenuBlockType<SectionBlokType> | undefined;

  return item?.hasContent(blok) ? { anchor: item.anchor, label: item.label } : undefined;
};
