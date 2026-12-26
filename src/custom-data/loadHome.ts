import { HOME_PAGE } from '@/configs/const';
import { getPath, LanguageType } from '@/configs/languages';
import { CONTACT_BLOCK } from '@/configs/sections';
import { TEXTS } from '@/configs/texts';
import getSections, { getBody } from '@/tools/getSections';
import isMissingStory from '@/tools/isMissingStory';
import type { HomeType } from '@/types/PagePropType';
import type { SourceType } from '@/types/Storyblok';
import type { ContactBlok } from '@/types/storyblok/components';

import loadStory from './loadStory';

type LoadHomeType = {
  hasAssistant: boolean;
  language: LanguageType;
  source: SourceType;
};

/**
 * What other pages show of the homepage: its menu and its contact block. Null when there is no homepage. Throws when
 * Storyblok can't be reached.
 */
const loadHome = async ({ hasAssistant, language, source }: LoadHomeType): Promise<HomeType | null> => {
  try {
    const { content } = await loadStory({ language, slug: HOME_PAGE, source });
    if (content.component !== 'page') return null;

    const body = getBody(content, hasAssistant);
    const items = getSections(body, TEXTS[language].menu.links).flatMap(({ menuItem }) =>
      menuItem ? { href: `${getPath(HOME_PAGE, language)}#${menuItem.anchor}`, label: menuItem.label } : []
    );

    return { contact: body.find((blok): blok is ContactBlok => blok.component === CONTACT_BLOCK) ?? null, items };
  } catch (error) {
    if (isMissingStory(error)) return null;
    throw error;
  }
};

export default loadHome;
