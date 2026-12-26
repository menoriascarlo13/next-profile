import type { TextsType } from '@/configs/texts';
import { BlokImageType, BlokLinkType, SectionBlokType, SectionByNameType, SectionNameType } from '@/types/Blok';

type LabelsType = TextsType['menu']['links'];

type MenuBlockType<Blok extends SectionBlokType> = {
  anchor: string;
  /** Whether the block has something to show, so the menu never links to an empty section. */
  hasContent: (blok: Blok) => boolean;
};

export type MenuItemType = {
  /** Only for a section on the page itself. */
  anchor?: string;
  href: string;
  /** Only when the link leads to another language. */
  hrefLang?: string;
  label: string;
};

export const SITE_NAME = 'Carlo Menorias';

export const TOP_ANCHOR = 'top';

/** From here the links are in the bar and there is no drawer. The same as `wide` in Tailwind. */
export const WIDE_SCREEN = '(min-width: 1200px)';

const hasTitleOrImage = ({ image, title }: { image?: BlokImageType; title?: string }) =>
  Boolean(title || image?.filename);

const hasQuestions = ({ suggestions, title }: SectionByNameType<'assistant'>) => Boolean(title || suggestions?.trim());

const hasUrl = ({ url }: { url?: BlokLinkType }) => Boolean(url?.cached_url || url?.email);

// Keyed by block name. The menu follows the order of the blocks on the page. The names are in src/configs/texts.
const MENU: { [Name in keyof LabelsType & SectionNameType]: MenuBlockType<SectionByNameType<Name>> } = {
  assistant: {
    anchor: 'ask',
    hasContent: hasQuestions
  },
  certificates: {
    anchor: 'certificates',
    hasContent: ({ certificate }) => Boolean(certificate?.length)
  },
  contact: {
    anchor: 'contact',
    hasContent: ({ button, description, socials, title }) =>
      Boolean(title || description || button?.some(hasUrl) || socials?.some(hasUrl))
  },
  projects: {
    anchor: 'work',
    hasContent: ({ items }) => Boolean(items?.some(hasTitleOrImage))
  },
  services: {
    anchor: 'services',
    hasContent: ({ items }) => Boolean(items?.some(hasTitleOrImage))
  },
  // Only the showcase with icons lists skills
  showcase: {
    anchor: 'skills',
    hasContent: ({ icons }) => Boolean(icons?.some(({ filename }) => filename))
  }
};

const hasLabel = (name: string, labels: LabelsType): name is keyof LabelsType => name in labels;

export const getMenuItem = (
  blok: SectionBlokType,
  labels: LabelsType
): (MenuItemType & { anchor: string }) | undefined => {
  const { component } = blok;
  if (!hasLabel(component, labels)) return undefined;
  // Found by the block's own name, so it always takes this block
  const { anchor, hasContent } = MENU[component] as MenuBlockType<SectionBlokType>;

  return hasContent(blok) ? { anchor, href: `#${anchor}`, label: labels[component] } : undefined;
};
