import { SectionBlokType, SectionNameType } from '@/types/Blok';

export type SectionType = {
  /** Colours of the bar shown by "Show the CMS blocks". */
  barClassName: string;
  /** Background, text colour and space above and below. */
  className: string;
  /** Size of the section's title, and the space under it. */
  headingClassName: string;
};

export const HERO_BLOCK = 'hero';

export const SPACER_BLOCK = 'spacer';

export const ASSISTANT_BLOCK = 'assistant';

export const CONTACT_BLOCK = 'contact';

/** An `experience` block without steps only introduces the block after it. */
export const isHeadingBlok = (blok: SectionBlokType): boolean => blok.component === 'experience' && !blok.steps?.length;

// Blocks with their own title. It replaces a heading block in front of them.
const TITLED_BLOCKS: SectionNameType[] = ['article_list', ASSISTANT_BLOCK, 'certificates', 'projects', 'services'];

export const hasOwnTitle = (blok: SectionBlokType): boolean =>
  TITLED_BLOCKS.includes(blok.component) && 'title' in blok && Boolean(blok.title);

const ON_GROUND = 'bg-ground text-lilac';
const WITH_INK = 'text-ink [--focus-color:var(--ink)]';
const ON_XP = 'bg-xp text-xp-ink [--focus-color:var(--xp-ink)]';
const SPACE = 'py-[60px] md:py-[88px]';
const HEADING =
  'text-[clamp(42px,5.2vw,68px)] leading-[1.05] tracking-[-0.01em] lining-nums mb-7 md:mb-10 md:tracking-normal';
// The bars of the CMS blocks look the same in both modes
const BAR = 'bg-mango text-ube-dark';
const BAR_ON_XP = 'bg-ube-dark text-mango';

const DEFAULT_SECTION: SectionType = {
  barClassName: BAR,
  className: `${ON_GROUND} ${SPACE}`,
  headingClassName: HEADING
};

const TINT_SECTION: SectionType = { ...DEFAULT_SECTION, className: `bg-tint ${WITH_INK} ${SPACE}` };

/** The text of an article. */
export const ARTICLE_SECTION = `bg-paper ${WITH_INK} ${SPACE}`;

const SECTIONS: Partial<Record<SectionNameType, SectionType>> = {
  article_list: TINT_SECTION,
  certificates: TINT_SECTION,
  // The footer below has the same background and brings its own space
  contact: {
    ...DEFAULT_SECTION,
    className: `${ON_GROUND} pt-[72px] md:pt-[104px]`,
    headingClassName: 'text-[min(60px,15.4vw)] leading-[0.95] tracking-[-0.01em] mb-8 md:text-[clamp(52px,10vw,136px)]'
  },
  experience: {
    ...DEFAULT_SECTION,
    barClassName: BAR_ON_XP,
    className: `${ON_XP} ${SPACE}`
  },
  // The menu above it brings part of the space
  hero: { ...DEFAULT_SECTION, className: `${ON_GROUND} pb-9 pt-5 md:py-16` },
  services: TINT_SECTION
};

const SHOWCASE_WITH_ICONS: SectionType = { ...DEFAULT_SECTION, className: `bg-paper ${WITH_INK} ${SPACE}` };

const SHOWCASE_WITHOUT_ICONS: SectionType = {
  barClassName: BAR_ON_XP,
  className: `${ON_XP} ${SPACE}`,
  headingClassName: 'text-[clamp(64px,15vw,208px)] leading-[0.9] tracking-[-0.015em] lining-nums mb-6 md:mb-10'
};

export const getSection = (blok: SectionBlokType): SectionType => {
  if (blok.component === 'showcase') {
    return blok.icons?.length ? SHOWCASE_WITH_ICONS : SHOWCASE_WITHOUT_ICONS;
  }
  // A heading with nothing after it
  if (isHeadingBlok(blok)) return DEFAULT_SECTION;

  return SECTIONS[blok.component] ?? DEFAULT_SECTION;
};
