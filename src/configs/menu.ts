import type { TextsType } from '@/configs/texts';
import { BlokImageType, BlokLinkType, SectionBlokType, SectionByNameType } from '@/types/Blok';
import type { MenuItemBlok } from '@/types/storyblok/components';

type LabelsType = TextsType['menu']['links'];

/** The sections that a menu link can lead to, by block name. The same as in Storyblok. */
export type LinkedSectionType = Exclude<MenuItemBlok['section'], '' | undefined>;

type LinkedBlockType<Blok extends SectionBlokType> = {
  anchor: string;
  /** Whether the block has something to show, so the menu never links to an empty section. */
  hasContent: (blok: Blok) => boolean;
};

/** A section on a page that can be linked to. */
export type PageSectionType = {
  anchor: string;
  /** Its link in the automatic menu. Null when it isn't in there. */
  label: string | null;
  name: LinkedSectionType;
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

// In pixels, at 1200px
const BAR_SPACE = 640;
const LINK_GAP = 20;

// About as wide as in the font of the menu, which the server can't measure
const getLetterWidth = (letter: string): number => {
  if (' ijlI.,'.includes(letter)) return 5;
  if ('frt-'.includes(letter)) return 7;
  if ('mwMW'.includes(letter)) return 17;

  return letter === letter.toLowerCase() ? 11 : 13;
};

/** Whether the bar has no room for these links. Estimated from the labels, so the server knows it too. */
export const isTooWide = (labels: string[]): boolean => {
  const letters = labels.join('').split('');
  const gaps = Math.max(0, labels.length - 1) * LINK_GAP;

  return letters.reduce((width, letter) => width + getLetterWidth(letter), gaps) > BAR_SPACE;
};

const hasTitleOrImage = ({ image, title }: { image?: BlokImageType; title?: string }) =>
  Boolean(title || image?.filename);

const hasQuestions = ({ suggestions, title }: SectionByNameType<'assistant'>) => Boolean(title || suggestions?.trim());

const hasUrl = ({ url }: { url?: BlokLinkType }) => Boolean(url?.cached_url || url?.email);

// Keyed by block name. The labels in src/configs/texts decide which are in the automatic menu.
const SECTIONS: { [Name in LinkedSectionType]: LinkedBlockType<SectionByNameType<Name>> } = {
  article_list: {
    anchor: 'articles',
    // Whether there are articles isn't in the block
    hasContent: () => true
  },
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
  // Without steps it only is a heading
  experience: {
    anchor: 'experience',
    hasContent: ({ steps }) => Boolean(steps?.some(({ note, title }) => title || note))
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

const isLinked = (name: string): name is LinkedSectionType => name in SECTIONS;

const isLabelled = (name: string, labels: LabelsType): name is keyof LabelsType => name in labels;

/** The anchor of a section, when it has one and something to show. */
export const getPageSection = (blok: SectionBlokType, labels: LabelsType): PageSectionType | undefined => {
  const { component } = blok;
  if (!isLinked(component)) return undefined;
  // Found by the block's own name, so it always takes this block
  const { anchor, hasContent } = SECTIONS[component] as LinkedBlockType<SectionBlokType>;

  return hasContent(blok)
    ? { anchor, label: isLabelled(component, labels) ? labels[component] : null, name: component }
    : undefined;
};
