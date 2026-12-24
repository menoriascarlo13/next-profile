export type SectionType = {
  /** Background, text colour and space above and below. */
  className: string;
  /** Size of an `experience` title at the top of the section, and the space under it. */
  headingClassName: string;
};

/** Blocks that only introduce the block after them. */
export const HEADING_BLOCK = 'experience';

export const SPACER_BLOCK = 'spacer';

const ON_UBE = 'bg-ube text-lilac';
const ON_LIGHT = 'text-ube [--focus-color:theme(colors.ube.DEFAULT)]';
const SPACE = 'py-16 md:py-24';
const HEADING = 'text-[52px] leading-none mb-7 md:mb-11 md:text-[clamp(48px,7vw,92px)]';

const DEFAULT_SECTION: SectionType = { className: `${ON_UBE} ${SPACE}`, headingClassName: HEADING };

const SECTIONS: Record<string, SectionType> = {
  certificates: { className: `bg-lilac ${ON_LIGHT} ${SPACE}`, headingClassName: HEADING },
  // The footer below has the same background and brings its own space
  contact: {
    className: `${ON_UBE} pt-[72px] md:pt-[104px]`,
    headingClassName: 'text-[min(84px,21.5vw)] leading-[0.9] mb-6 md:mb-9 md:text-[clamp(64px,12vw,168px)]'
  },
  // The menu above it brings part of the space
  hero: { className: `${ON_UBE} pb-9 pt-6 md:pb-16 md:pt-10`, headingClassName: HEADING }
};

const SHOWCASE_WITH_ICONS: SectionType = { className: `bg-white ${ON_LIGHT} ${SPACE}`, headingClassName: HEADING };

const SHOWCASE_WITHOUT_ICONS: SectionType = {
  className: `bg-mango text-ube-dark [--focus-color:theme(colors.ube.dark)] ${SPACE}`,
  headingClassName: 'text-[clamp(64px,15vw,208px)] leading-[0.9] tracking-[-0.015em] lining-nums mb-6 md:mb-10'
};

export const getSection = (blok?: any): SectionType => {
  if (blok?.component === 'showcase') {
    return blok.icons?.length > 0 ? SHOWCASE_WITH_ICONS : SHOWCASE_WITHOUT_ICONS;
  }

  return SECTIONS[blok?.component] ?? DEFAULT_SECTION;
};
